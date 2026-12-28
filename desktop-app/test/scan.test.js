'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');

const home = fs.mkdtempSync(path.join(os.tmpdir(), 'almanac-'));
process.env.HOME = process.env.USERPROFILE = home;
delete process.env.CLAUDE_CONFIG_DIR; delete process.env.GEMINI_CLI_HOME;
process.env.TOKEN_ALMANAC_DIR = path.join(home, 'store');
const { Store } = require('../lib/store');
const { Scanner } = require('../lib/scan');
const { cost, cleanModel } = require('../lib/prices');
const { createServer } = require('../lib/server');

const write = (p, s) => { const f = path.join(home, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); return f; };
const claude = (id, out, extra = {}) => JSON.stringify({ type: 'assistant', timestamp: '2026-12-20T15:00:00Z', cwd: 'C:\\Users\\me\\my-site', requestId: 'r1', message: { id, model: 'claude-opus-5-6', content: [{ type: 'text', text: 'SECRET' }], usage: { input_tokens: 100, cache_creation_input_tokens: 1000, cache_read_input_tokens: 5000, output_tokens: out, cache_creation: { ephemeral_1h_input_tokens: 400, ephemeral_5m_input_tokens: 600 }, ...extra } } });
const gem = (id, model = 'gemini-3.8-flash') => ({ id, type: 'gemini', timestamp: '2026-12-20T16:00:00Z', content: 'SECRET', model, tokens: { input: 1000, cached: 300, output: 50, thoughts: 20, tool: 10, total: 1080 } });
const total = (s) => s.rows().reduce((a, r) => a + r.in + r.cw + r.cr + r.out, 0);

test('reads Claude Code and Gemini CLI, counts each reply once, keeps no text', () => {
  const f = write('.claude/projects/p/a.jsonl', `${claude('m1', 1)}\n${claude('m1', 200)}\nbroken {tokens\n${claude('m2', 10)}`);
  write('.claude/projects/p/sub/agents/b.jsonl', `${claude('m1', 200)}\n`); // the same reply copied by a resumed session
  write('.gemini/tmp/lab/.project_root', '/home/me/lab');
  write('.gemini/tmp/lab/chats/session-1.jsonl', [{ sessionId: 's', projectHash: 'h' }, { ...gem('g1'), tokens: null }, gem('g1'), { $set: { messages: [gem('g1'), gem('g2')] } }].map((x) => JSON.stringify(x)).join('\n') + '\n');
  write(`.gemini/tmp/${'a'.repeat(64)}/chats/session-0.json`, JSON.stringify({ messages: [{ id: 'u', type: 'user' }, gem('g3')] }));
  const s = new Store(), scan = new Scanner(s);
  scan.scan();
  assert.equal(s.events.size, 5);
  assert.equal(total(s), 6300 + 6110 + 3 * 1080);
  const g = s.rows().find((r) => r.project === 'lab');
  assert.deepEqual([g.in, g.cr, g.out, g.n], [2 * 710, 600, 140, 2]);
  assert.ok(s.rows().some((r) => r.project === 'my-site') && s.rows().some((r) => r.project === 'Project aaaaaa'));
  // later additions, including a finished last line
  fs.appendFileSync(f, `\n${claude('m3', 5)}\n`);
  scan.scan();
  assert.equal(s.events.size, 6);
  // history survives deleted files and a restart
  fs.rmSync(path.join(home, '.claude'), { recursive: true });
  const again = new Store();
  new Scanner(again).scan();
  assert.equal(total(again), total(s));
  assert.ok(!fs.readFileSync(s.file, 'utf8').includes('SECRET'));
});

test('prices', () => {
  const e = (model, o) => ({ ts: Date.parse('2026-12-20'), model, in: 0, w5: 0, w1: 0, cr: 0, out: 0, ...o });
  assert.equal(cost(e('claude-opus-5-6', { in: 1e6, w5: 1e6, w1: 1e6, cr: 1e6, out: 1e6 })), 4 + 5 + 8 + 0.2 + 20);
  assert.equal(cost(e('claude-haiku-5-5', { in: 100000 })), 0.01);
  assert.equal(cost(e('claude-haiku-5-5', { in: 200000 })), 0.1);
  assert.equal(cost(e('gemini-3.8-flash', { out: 1e6 })), 3.75);
  assert.equal(cost(e('gemini-3.8-flash', { out: 1e6, ts: Date.parse('2027-01-02') })), 7.5);
  assert.equal(cost(e('claude-opus-9', { in: 1 })), null);
  assert.equal(cost(e('constructor', { in: 1 })), null);
  for (const [a, b] of [['claude-opus-5-6[1m]', 'claude-opus-5-6'], ['claude-haiku-4-5-20251001', 'claude-haiku-4-5'], ['us.anthropic.claude-sonnet-4-5-20250929-v1:0', 'claude-sonnet-4-5'], ['models/gemini-2.5-pro', 'gemini-2.5-pro']]) assert.equal(cleanModel(a), b);
});

test('the server only listens to itself and to extensions', async () => {
  const store = new Store({ memoryOnly: true });
  const srv = createServer({ store, port: 4799 });
  await new Promise((r) => srv.listen(4799, '127.0.0.1', r));
  const call = (method, p, headers = {}, body) => new Promise((ok, no) => { const q = http.request({ host: '127.0.0.1', port: 4799, method, path: p, headers }, (r) => { r.resume(); r.on('end', () => ok(r)); }); q.on('error', no); q.end(body); });
  const turn = { id: 'abcdefgh-1', ts: Date.now(), provider: 'claude', in: 10, out: 20 };
  const post = (t, origin, type = 'application/json') => call('POST', '/api/chat', { origin, 'content-type': type }, JSON.stringify({ turns: [t] })).then((r) => r.statusCode);
  try {
    assert.equal((await call('GET', '/')).statusCode, 200);
    assert.equal((await call('GET', '/', { host: 'evil.example:4799' })).statusCode, 403);
    assert.equal((await call('GET', '/../package.json')).statusCode, 404);
    assert.equal((await call('GET', '/api/usage')).headers['access-control-allow-origin'], undefined);
    assert.equal(await post(turn, 'https://evil.example'), 403);
    assert.equal(await post(turn, 'chrome-extension://abc', 'text/plain'), 415);
    assert.equal(await post({ ...turn, provider: '<b>' }, 'chrome-extension://abc'), 400);
    assert.equal(await post({ ...turn, in: -5 }, 'chrome-extension://abc'), 400);
    assert.equal(store.events.size, 0);
    assert.equal(await post(turn, 'chrome-extension://abc'), 200);
    assert.equal(await post(turn, 'chrome-extension://abc'), 200); // sent twice, counted once
    assert.equal(total(store), 30);
  } finally { srv.close(); }
});
