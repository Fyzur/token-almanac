'use strict';
const pad = (n) => String(n).padStart(2, '0');
const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const short = (n) => (n < 1000 ? String(n) : new Intl.NumberFormat('en', { notation: 'compact', maximumSignificantDigits: 3 }).format(n));
const $ = (id) => document.getElementById(id);
(async () => {
  const { hours = {} } = await chrome.storage.local.get('hours');
  const days = {};
  for (const [k, [i, o]] of Object.entries(hours)) {
    const d = (days[k.slice(0, 10)] ??= {}), p = k.slice(14);
    d[p] = { tokens: (d[p]?.tokens || 0) + i + o };
  }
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
})();
