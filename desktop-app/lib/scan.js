'use strict';
// Finds the session files that Claude Code and Gemini CLI already keep, and reads only the token counts.
// These files are never changed.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { cleanModel } = require('./prices');

const num = (v) => (Number.isFinite(v) && v > 0 ? Math.round(v) : 0);
const baseName = (p) => String(p).split(/[\\/]/).filter(Boolean).pop() || 'Unknown';

function walk(dir, ok, out = []) {
  let list;
  try { list = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const d of list) {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) walk(p, ok, out);
    else if (d.isFile() && ok(p)) out.push(p);
  }
  return out;
}

function claudeDirs() {
  const home = os.homedir();
  const set = process.env.CLAUDE_CONFIG_DIR;
  const roots = set ? set.split(',').map((s) => s.trim()) : [path.join(home, '.claude'), path.join(home, '.config', 'claude')];
  return roots.map((r) => path.join(r, 'projects'));
}
const geminiDir = () => path.join(process.env.GEMINI_CLI_HOME || os.homedir(), '.gemini', 'tmp');

// One line of a Claude Code session -> [id, record] or null
function parseClaude(o) {
  const u = o?.message?.usage;
  const ts = Date.parse(o?.timestamp);
  if (o?.type !== 'assistant' || !u || !ts || o.message.model === '<synthetic>') return null;
  const total = num(u.cache_creation_input_tokens);
  const w1 = Math.min(num(u.cache_creation?.ephemeral_1h_input_tokens), total);
  const e = {
    ts, provider: 'claude', source: 'code', model: cleanModel(o.message.model),
    project: o.cwd ? baseName(o.cwd) : 'Unknown',
    in: num(u.input_tokens), w5: total - w1, w1, cr: num(u.cache_read_input_tokens), out: num(u.output_tokens),
  };
  if (!(e.in + total + e.cr + e.out)) return null;
  return [`claude:${o.message.id ? `${o.message.id}:${o.requestId || ''}` : o.uuid}`, e];
}

// One Gemini CLI message -> [id, record] or null. Gemini counts cached tokens inside its input
// and reports thinking apart from its output, so both are moved to match how Claude reports them.
function parseGemini(m, project) {
  const t = m?.tokens;
  const ts = Date.parse(m?.timestamp);
  if (m?.type !== 'gemini' || !t || !ts || !m.id) return null;
  const cr = Math.min(num(t.cached), num(t.input));
  const e = {
    ts, provider: 'gemini', source: 'code', model: cleanModel(m.model), project,
    in: num(t.input) - cr + num(t.tool), w5: 0, w1: 0, cr, out: num(t.output) + num(t.thoughts),
  };
  if (!(e.in + e.cr + e.out)) return null;
  return [`gemini:${m.id}`, e];
}

class Scanner {
  constructor(store) {
    this.store = store;
    this.seen = new Map(); // file -> { size, mtime, offset }
    this.found = { claude: 0, gemini: 0 };
  }
  // Returns the whole lines added since last time.
  *newLines(file, stat) {
    const old = this.seen.get(file);
    if (old && old.size === stat.size && old.mtime === stat.mtimeMs) return;
    let offset = old && stat.size >= old.size ? old.offset : 0;
    const fd = fs.openSync(file, 'r');
    try {
      let rest = Buffer.alloc(0);
      const buf = Buffer.alloc(1 << 20);
      let pos = offset;
      for (let n; (n = fs.readSync(fd, buf, 0, buf.length, pos)) > 0;) {
        pos += n;
        rest = Buffer.concat([rest, buf.subarray(0, n)]);
        let start = 0;
        for (let nl; (nl = rest.indexOf(10, start)) !== -1; start = nl + 1) yield rest.toString('utf8', start, nl);
        offset += start;
        rest = rest.subarray(start);
      }
      // A last line without a line break may still be being written: read it now and again next time.
      if (rest.length) yield rest.toString('utf8');
    } finally {
      fs.closeSync(fd);
      this.seen.set(file, { size: stat.size, mtime: stat.mtimeMs, offset });
    }
  }
  each(file, fn) {
    try {
      for (const line of this.newLines(file, fs.statSync(file))) {
        if (!line.includes('okens')) continue;
        let o;
        try { o = JSON.parse(line); } catch { continue; }
        fn(o);
      }
    } catch { /* file vanished or can't be read: skip it, try again next time */ this.seen.delete(file); }
  }
  put(r) { if (r) this.store.add(r[0], r[1]); }

  scan() {
    const claude = claudeDirs().flatMap((d) => walk(d, (p) => p.endsWith('.jsonl')));
    for (const f of claude) this.each(f, (o) => this.put(parseClaude(o)));

    const root = geminiDir();
    const gemini = walk(root, (p) => /[\\/]chats[\\/]/.test(p) && /\.jsonl?$/.test(p));
    for (const f of gemini) {
      const project = this.geminiProject(path.join(root, path.relative(root, f).split(path.sep)[0]));
      if (f.endsWith('.jsonl')) {
        this.each(f, (o) => {
          this.put(parseGemini(o, project));
          if (Array.isArray(o?.$set?.messages)) for (const m of o.$set.messages) this.put(parseGemini(m, project));
        });
      } else this.whole(f, project);
    }
    this.found = { claude: claude.length, gemini: gemini.length };
    this.store.save();
  }
  whole(file, project) { // older Gemini CLI versions: one JSON document per session
    try {
      const s = fs.statSync(file);
      const old = this.seen.get(file);
      if (old && old.size === s.size && old.mtime === s.mtimeMs) return;
      for (const m of JSON.parse(fs.readFileSync(file, 'utf8')).messages || []) this.put(parseGemini(m, project));
      this.seen.set(file, { size: s.size, mtime: s.mtimeMs, offset: 0 });
    } catch { /* half-written: next time */ }
  }
  geminiProject(dir) {
    try { return baseName(fs.readFileSync(path.join(dir, '.project_root'), 'utf8').trim()); } catch { /* older version */ }
    const n = path.basename(dir);
    return /^[0-9a-f]{64}$/.test(n) ? `Project ${n.slice(0, 6)}` : n;
  }
}
module.exports = { Scanner, parseClaude, parseGemini };
