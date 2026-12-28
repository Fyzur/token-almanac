'use strict';
const pad = (n) => String(n).padStart(2, '0');
const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const short = (n) => (n < 1000 ? String(n) : new Intl.NumberFormat('en', { notation: 'compact', maximumSignificantDigits: 3 }).format(n));
const $ = (id) => document.getElementById(id);
(async () => {
  const { days = {} } = await chrome.storage.local.get('days');
  const now = new Date(), today = days[dayKey(now)] || {};
  let total = 0, week = 0;
  for (const p of ['claude', 'gemini']) {
    const n = today[p]?.tokens || 0;
    total += n;
    $(p).lastElementChild.textContent = short(n);
  }
  for (let i = 0; i < 7; i++) {
    const d = days[dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i))] || {};
    week += (d.claude?.tokens || 0) + (d.gemini?.tokens || 0);
  }
  $('total').textContent = short(total);
  if (total) {
    const c = ((today.claude?.tokens || 0) / total) * 100, gap = c > 2 && c < 98 ? 1.5 : 0;
    $('arcc').setAttribute('stroke-dasharray', `${Math.max(0, c - gap)} 100`);
    $('arcg').setAttribute('stroke-dasharray', `${Math.max(0, 100 - c - gap)} 100`);
    $('arcg').setAttribute('stroke-dashoffset', -c);
  }
  $('week').lastElementChild.textContent = short(week);
  await chrome.runtime.sendMessage({ type: 'deliver' }).catch(() => {});
  let running = false;
  try { running = (await fetch('http://127.0.0.1:4780/api/ping')).headers.has('x-token-almanac'); } catch { /* not running */ }
  $('open').hidden = !running;
  $('state').textContent = running ? 'Connected to the Token Almanac app.' : 'Start the Token Almanac app to see everything together. Counts are kept here until then.';
})();
