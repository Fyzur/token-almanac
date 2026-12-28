'use strict';
// Adds each reply to a small table kept in this browser: hour, which AI, tokens in, tokens out, replies.
let queue = Promise.resolve();
const pad = (n) => String(n).padStart(2, '0');
const hourKey = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}`; };
const okay = (t) => ['claude', 'gemini'].includes(t?.provider) && [t.in, t.out, t.ts].every((v) => Number.isInteger(v) && v >= 0);

const short = (n) => (n < 1000 ? String(n) : n < 99500 ? `${(n / 1000).toFixed(n < 9950 ? 1 : 0)}K` : n < 999500 ? `${Math.round(n / 1000)}K` : `${(n / 1e6).toFixed(n < 9.95e6 ? 1 : 0)}M`);

// Today's total, on the toolbar icon.
async function badge() {
  const { hours = {} } = await chrome.storage.local.get('hours');
  const today = hourKey(Date.now()).slice(0, 10);
  const n = Object.entries(hours).reduce((a, [k, [i, o]]) => a + (k.startsWith(today) ? i + o : 0), 0);
  await chrome.action.setBadgeBackgroundColor({ color: '#f5b82e' });
  await chrome.action.setBadgeText({ text: n ? short(n) : '' });
}
async function record(t) {
  const { hours = {}, missed = {} } = await chrome.storage.local.get(['hours', 'missed']);
  const k = `${hourKey(t.ts)}|${t.provider}`, [i, o, n] = hours[k] || [0, 0, 0];
  hours[k] = [i + t.in, o + t.out, n + 1];
  delete missed[t.provider];
  await chrome.storage.local.set({ hours, missed });
  await badge();
}
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  const known = ['claude', 'gemini'].includes(m?.provider);
  let job;
  if (m?.type === 'turn' && okay(m.turn)) job = () => record(m.turn);
  else if (m?.type === 'here' && known) {
    job = async () => {
      const { seen = {} } = await chrome.storage.local.get('seen');
      await chrome.storage.local.set({ seen: { ...seen, [m.provider]: true } });
      await badge();
    };
  } else if (m?.type === 'missed' && known) {
    job = async () => {
      const { missed = {} } = await chrome.storage.local.get('missed');
      await chrome.storage.local.set({ missed: { ...missed, [m.provider]: (missed[m.provider] || 0) + 1 } });
    };
  } else return false;
  queue = queue.then(job).catch(() => {});
  queue.then(() => reply(true));
  return true;
});
chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install') chrome.tabs.create({ url: 'dashboard.html' });
});
chrome.storage.onChanged.addListener((c) => { if (c.hours && !c.hours.newValue) chrome.action.setBadgeText({ text: '' }); });
