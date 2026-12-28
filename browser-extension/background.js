'use strict';
// Adds each reply to a small table kept in this browser: hour, which AI, tokens in, tokens out, replies.
let queue = Promise.resolve();
const pad = (n) => String(n).padStart(2, '0');
const hourKey = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}`; };
const okay = (t) => ['claude', 'gemini'].includes(t?.provider) && [t.in, t.out, t.ts].every((v) => Number.isInteger(v) && v >= 0);

async function record(t) {
  const { hours = {} } = await chrome.storage.local.get('hours');
  const k = `${hourKey(t.ts)}|${t.provider}`, [i, o, n] = hours[k] || [0, 0, 0];
  hours[k] = [i + t.in, o + t.out, n + 1];
  await chrome.storage.local.set({ hours, last: t.ts });
}
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  if (m?.type !== 'turn' || !okay(m.turn)) return false;
  queue = queue.then(() => record(m.turn)).catch(() => {});
  queue.then(() => reply(true));
  return true;
});
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install') chrome.tabs.create({ url: 'dashboard.html' });
});
