'use strict';
// Made-up usage for screenshots and for trying the app. The same every time for a given day.
function fillDemo(store) {
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const now = Date.now();
  for (let d = 74; d >= 0; d--) {
    const day = new Date(now); day.setDate(day.getDate() - d);
    const busy = [0, 6].includes(day.getDay()) ? 0.3 : 0.7 + rnd() * 0.8;
    for (let i = 0; i < Math.round(46 * busy); i++) {
      day.setHours(8 + Math.floor(rnd() * 14), Math.floor(rnd() * 60), i % 60, 0);
      if (+day > now) continue;
      const r = rnd();
      const base = { ts: +day, w5: 0, w1: 0, cr: 0 };
      if (r < 0.55) store.add(`d${d}c${i}`, { ...base, provider: 'claude', source: 'code', model: pick(['claude-opus-5-6', 'claude-sonnet-5-6', 'claude-sonnet-5-6', 'claude-haiku-5-5']), project: pick(['website', 'home-lab', 'website', 'notes-app']), in: 200 + Math.floor(rnd() * 3000), w5: Math.floor(rnd() * 14000), cr: Math.floor(rnd() * 90000), out: 200 + Math.floor(rnd() * 3500) });
      else if (r < 0.8) store.add(`d${d}g${i}`, { ...base, provider: 'gemini', source: 'code', model: pick(['gemini-4-carbon', 'gemini-3.8-flash', 'gemini-3.8-flash']), project: pick(['home-lab', 'scripts']), in: 2000 + Math.floor(rnd() * 16000), cr: Math.floor(rnd() * 60000), out: 200 + Math.floor(rnd() * 3000) });
      else store.add(`d${d}w${i}`, { ...base, provider: r < 0.92 ? 'claude' : 'gemini', source: 'chat', model: 'Website chats', project: 'Website chats', in: 20 + Math.floor(rnd() * 600), out: 150 + Math.floor(rnd() * 1400) });
    }
  }
}
module.exports = { fillDemo };
