'use strict';
// Keeps the counts, and hands them to the Token Almanac app whenever it is running.
const APP = 'http://127.0.0.1:4780/api/chat';
const KEEP_DAYS = 35;
let queue = Promise.resolve();
const oneAtATime = (f) => (queue = queue.then(f, f).catch(() => {}));
const pad = (n) => String(n).padStart(2, '0');
const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

async function record(turn) {
  const { days = {}, pending = [] } = await chrome.storage.local.get(['days', 'pending']);
  const k = dayKey(new Date(turn.ts));
  days[k] ??= {};
  const d = (days[k][turn.provider] ??= { tokens: 0, replies: 0 });
  d.tokens += turn.in + turn.out;
  d.replies++;
  for (const old of Object.keys(days).sort().slice(0, -KEEP_DAYS)) delete days[old];
  pending.push(turn);
  await chrome.storage.local.set({ days, pending: pending.slice(-20000) });
}
async function deliver() {
  const { pending = [] } = await chrome.storage.local.get('pending');
  if (!pending.length) return;
  const batch = pending.slice(0, 500);
  const r = await fetch(APP, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ turns: batch }) });
  if (r.ok) {
    await chrome.storage.local.set({ pending: pending.slice(batch.length), delivered: Date.now() });
    if (pending.length > batch.length) await deliver();
  }
}
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m?.type === 'turn') oneAtATime(() => record(m.turn)).then(() => oneAtATime(deliver)).then(() => reply(true));
  else if (m?.type === 'deliver') oneAtATime(deliver).then(() => reply(true));
  else return false;
  return true;
});
chrome.runtime.onInstalled.addListener(() => chrome.alarms.create('deliver', { periodInMinutes: 1 }));
chrome.runtime.onStartup.addListener(() => chrome.alarms.create('deliver', { periodInMinutes: 1 }));
chrome.alarms.onAlarm.addListener(() => oneAtATime(deliver));
