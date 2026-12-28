'use strict';
// Keeps one small record per reply: when, which model, how many tokens. Never any text.
// Claude Code deletes old sessions, so this history outlives the files it was read from.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { cost } = require('./prices');

const FIELDS = ['ts', 'provider', 'source', 'model', 'project', 'in', 'w5', 'w1', 'cr', 'out'];
const pad = (n) => String(n).padStart(2, '0');
const hourOf = (ts) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}`;
};
const size = (e) => e.in + e.w5 + e.w1 + e.cr + e.out;

class Store {
  constructor({ dir = process.env.TOKEN_ALMANAC_DIR || path.join(os.homedir(), '.token-almanac'), memoryOnly = false } = {}) {
    this.dir = dir;
    this.file = path.join(dir, 'history.json');
    this.memoryOnly = memoryOnly;
    this.events = new Map();
    this.version = 1;
    this.dirty = false;
    this.lastChat = 0;
    if (!memoryOnly) this.load();
  }
  load() {
    let raw;
    try { raw = fs.readFileSync(this.file, 'utf8'); } catch { return; }
    try {
      for (const [k, ...v] of JSON.parse(raw).events) {
        const e = Object.fromEntries(FIELDS.map((f, i) => [f, v[i]]));
        this.events.set(k, e);
        if (e.source === 'chat') this.lastChat = Math.max(this.lastChat, e.ts);
      }
    } catch {
      // Damaged file: set it aside instead of overwriting it.
      fs.renameSync(this.file, `${this.file}.damaged-${Date.now()}`);
      this.events.clear();
    }
  }
  // The same reply can appear several times while it is being written. Keep the fullest count.
  add(id, e) {
    const k = crypto.createHash('sha256').update(id).digest('base64url').slice(0, 14);
    const old = this.events.get(k);
    if (old && size(old) >= size(e)) return false;
    this.events.set(k, old ? { ...e, ts: old.ts } : e);
    if (e.source === 'chat') this.lastChat = Math.max(this.lastChat, e.ts);
    this.version++;
    this.dirty = true;
    return true;
  }
  save() {
    if (this.memoryOnly || !this.dirty) return;
    fs.mkdirSync(this.dir, { recursive: true, mode: 0o700 });
    const events = [...this.events].map(([k, e]) => [k, ...FIELDS.map((f) => e[f])]);
    const tmp = `${this.file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify({ format: 1, events }), { mode: 0o600 });
    fs.renameSync(tmp, this.file);
    this.dirty = false;
  }
  // Adds records up by hour, model and project, which is all the dashboard needs.
  rows() {
    if (this.cached?.version === this.version) return this.cached.rows;
    const m = new Map();
    for (const e of this.events.values()) {
      const h = hourOf(e.ts);
      const k = [h, e.provider, e.source, e.model, e.project].join('\n');
      let r = m.get(k);
      if (!r) m.set(k, r = { h, provider: e.provider, source: e.source, model: e.model, project: e.project, in: 0, cw: 0, cr: 0, out: 0, n: 0, cost: 0, unpriced: 0 });
      r.in += e.in; r.cw += e.w5 + e.w1; r.cr += e.cr; r.out += e.out; r.n++;
      const c = e.source === 'chat' ? 0 : cost(e);
      if (c === null) r.unpriced += size(e); else r.cost += c;
    }
    const rows = [...m.values()].sort((a, b) => (a.h < b.h ? -1 : 1));
    this.cached = { version: this.version, rows };
    return rows;
  }
}
module.exports = { Store, hourOf };
