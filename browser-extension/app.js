'use strict';
const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, '0');
const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const parseDay = (s) => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
const short = (n) => (n < 1000 ? String(n) : new Intl.NumberFormat('en', { notation: 'compact', maximumSignificantDigits: 3 }).format(n));
const whole = (n) => n.toLocaleString('en');
const niceDate = (d, o = { month: 'short', day: 'numeric' }) => d.toLocaleDateString('en', o);
const tokens = (r) => r.in + r.out;
const sum = (rows, f = tokens) => rows.reduce((a, r) => a + f(r), 0);

// Everything is placed as text, never as HTML.
function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  Object.assign(e, props);
  e.append(...kids.filter((k) => k != null));
  return e;
}
const NS = 'http://www.w3.org/2000/svg';
function svg(tag, attrs, text) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  return e;
}
const NAMES = { claude: 'Claude', gemini: 'Gemini' };
let data = null, rows = [];
let saved = {};
try { saved = JSON.parse(localStorage.getItem('view')) || {}; } catch { /* first visit */ }
const view = { range: [1, 7, 30, 0].includes(saved.range) ? saved.range : 7, who: ['all', 'claude', 'gemini'].includes(saved.who) ? saved.who : 'all' };

function slots(list) {
  const today = addDays(new Date(), 0);
  if (view.range === 1) {
    return { title: 'Today, hour by hour', bins: Array.from({ length: 24 }, (_, h) => ({ key: `${dayKey(today)}T${pad(h)}`, label: new Date(2020, 0, 1, h).toLocaleTimeString('en', { hour: 'numeric' }) })), of: (r) => r.h };
  }
  const first = view.range ? addDays(today, 1 - view.range) : (list.length ? parseDay(list[0].h) : today);
  const days = Math.round((today - first) / 864e5) + 1;
  const step = days > 730 ? 'month' : days > 92 ? 'week' : 'day';
  const start = (d) => (step === 'month' ? new Date(d.getFullYear(), d.getMonth(), 1) : step === 'week' ? addDays(d, -((d.getDay() + 6) % 7)) : d);
  const bins = [];
  for (let d = start(first); d <= today; d = step === 'month' ? new Date(d.getFullYear(), d.getMonth() + 1, 1) : addDays(d, step === 'week' ? 7 : 1)) {
    bins.push({ key: dayKey(d), label: step === 'month' ? niceDate(d, { month: 'short', year: 'numeric' }) : days <= 7 ? niceDate(d, { weekday: 'short' }) : niceDate(d), full: step === 'month' ? undefined : `${step === 'week' ? 'Week of ' : ''}${niceDate(d, { weekday: step === 'week' ? undefined : 'long', month: 'long', day: 'numeric' })}` });
  }
  return { title: { day: 'Day by day', week: 'Week by week', month: 'Month by month' }[step], bins, of: (r) => dayKey(start(parseDay(r.h))) };
}

function draw() {
  for (const [id, k] of [['range', 'range'], ['who', 'who']]) for (const b of $(id).children) b.setAttribute('aria-pressed', b.dataset.v === String(view[k]));
  $('empty').hidden = rows.length > 0;
  for (const w of document.querySelectorAll('.data')) w.hidden = !rows.length;
  if (!rows.length) return;

  const mine = rows.filter((r) => view.who === 'all' || r.provider === view.who);
  const today = addDays(new Date(), 0);
  const from = view.range ? dayKey(addDays(today, 1 - view.range)) : '';
  const list = mine.filter((r) => r.h >= from);
  const before = view.range ? mine.filter((r) => r.h < from && r.h >= dayKey(addDays(today, 1 - 2 * view.range))) : [];
  const total = sum(list), prev = sum(before);

  const hours = Array.from({ length: 24 }, () => ({ claude: 0, gemini: 0 }));
  for (const r of list) hours[+r.h.slice(11, 13)][r.provider] += tokens(r);
  const load = hours.map((h) => h.claude + h.gemini), peak = load.indexOf(Math.max(...load));
  const name = view.who === 'all' ? 'AI' : NAMES[view.who];
  $('finding').replaceChildren(...(!total ? [`No ${name === 'AI' ? '' : `${name} `}tokens ${view.range === 1 ? 'yet today' : 'in this period'}.`]
    : [view.range === 1 ? 'Your busiest hour today was ' : `You use ${name} most around `, el('span', { textContent: `${hourName(peak)}.` })]));
  const p = prev ? Math.round((total / prev - 1) * 100) : null;
  const against = view.range === 1 ? 'all of yesterday' : `the ${view.range} days before`;
  $('delta').textContent = p === null ? '' : p === 0 ? `About the same as ${against}` : p >= 200 ? `${(total / prev).toFixed(1)} times ${against}` : `${Math.abs(p)}% ${p > 0 ? 'more' : 'fewer'} tokens than ${against}`;
  dial(hours, total, { 1: 'today', 7: 'last 7 days', 30: 'last 30 days', 0: 'all time' }[view.range]);

  const by = ['claude', 'gemini'].filter((q) => view.who === 'all' || view.who === q).map((q) => ({ q, n: sum(list.filter((r) => r.provider === q)) }));
  $('split').replaceChildren(
    el('div', { className: 'names' }, ...by.map((x, i) => el('div', {}, el('b', { textContent: short(x.n) }), el('span', { textContent: `${NAMES[x.q]}${total && by.length > 1 ? `, ${i ? 100 - Math.round((by[0].n / total) * 100) : Math.round((x.n / total) * 100)}%` : ''}` })))),
    el('div', { className: 'bars' }, ...by.filter((x) => x.n).map((x) => { const i = el('i', { className: x.q }); i.style.flex = `${x.n} 0 6px`; return i; })));

  const perDay = new Map();
  for (const r of mine) perDay.set(r.h.slice(0, 10), (perDay.get(r.h.slice(0, 10)) || 0) + tokens(r));
  const best = [...perDay].filter(([d]) => d >= from).sort((x, y) => y[1] - x[1])[0];
  let streak = 0; // today counts once you've used something, but doesn't break the run before that
  for (let d = perDay.has(dayKey(today)) ? today : addDays(today, -1); perDay.has(dayKey(d)); d = addDays(d, -1)) streak++;
  const fig = (label, value, small) => el('div', {}, el('dt', { textContent: label }), el('dd', {}, value, small && el('small', { textContent: small })));
  $('figures').replaceChildren(...[
    fig('Replies', whole(sum(list, (r) => r.n))),
    fig('That is about', short(Math.round(total * 0.75)), 'words, if it were all English'),
    view.range !== 1 && best && fig('Busiest day', niceDate(parseDay(best[0])), `${short(best[1])} tokens`),
    fig('Days in a row', whole(streak), streak ? 'and counting' : 'starts with your next chat'),
  ].filter(Boolean));

  chart(list);
  const sides = [];
  for (const { q } of by) {
    const own = list.filter((r) => r.provider === q);
    if (own.length) sides.push({ name: `You, to ${NAMES[q]}`, n: sum(own, (r) => r.in), by: new Set([q]) }, { name: `${NAMES[q]}, to you`, n: sum(own, (r) => r.out), by: new Set([q]) });
  }
  bars('written', sides);
  const week = Array.from({ length: 7 }, (_, i) => ({ name: niceDate(new Date(2024, 0, 1 + i), { weekday: 'long' }), n: 0 })); // 1 January 2024 was a Monday
  for (const r of list) week[(parseDay(r.h).getDay() + 6) % 7].n += tokens(r);
  bars('week', total ? week : []);
}

const hourName = (h) => (h === 0 ? 'midnight' : h === 12 ? 'noon' : `${h % 12} ${h < 12 ? 'AM' : 'PM'}`);
let dialView = '', shown = 0, ticking = 0;
function countTo(n) {
  cancelAnimationFrame(ticking);
  const start = shown, t0 = performance.now(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  shown = n;
  const step = (t) => {
    const k = still ? 1 : Math.min(1, (t - t0) / 600);
    $('total').textContent = short(Math.round(start + (n - start) * (1 - (1 - k) ** 3)));
    if (k < 1) ticking = requestAnimationFrame(step);
  };
  step(t0);
}
// A day as a circle: noon at the top, midnight at the bottom, one ray for each hour.
function dial(hours, total, label) {
  const S = $('dial').clientWidth, C = S / 2, r0 = S * 0.235, r1 = Math.min(S * 0.425, C - 32), max = Math.max(...hours.map((h) => h.claude + h.gemini), 1);
  if (!S) return;
  const at = (r, deg) => { const a = ((deg - 90) * Math.PI) / 180; return `${(C + r * Math.cos(a)).toFixed(2)} ${(C + r * Math.sin(a)).toFixed(2)}`; };
  const wedge = (a, b, x, y) => { const big = b - a > 180 ? 1 : 0; return `M${at(x, a)}L${at(y, a)}A${y} ${y} 0 ${big} 1 ${at(y, b)}L${at(x, b)}A${x} ${x} 0 ${big} 0 ${at(x, a)}Z`; };
  const s = svg('svg', { role: 'group', 'aria-label': 'Tokens by hour of the day' });
  s.append(svg('path', { d: wedge(-90, 90, r0, r1), fill: '#22307f' }), svg('path', { d: wedge(90, 270, r0, r1), fill: '#0c133b' }));
  const rest = () => { $('midlabel').textContent = 'Tokens'; $('midsub').textContent = label; };
  const hits = [];
  hours.forEach((h, i) => {
    const a = (i - 12) * 15 + 1.4, b = (i - 11) * 15 - 1.4, len = (v) => (v / max) * (r1 - r0), n = h.claude + h.gemini;
    const ray = svg('g', { class: 'ray', style: `animation-delay:${i * 14}ms` });
    const c = len(h.claude), g = len(h.gemini), gap = c > 3 && g > 3 ? 2 : 0;
    if (c) ray.append(svg('path', { class: 'c', d: wedge(a, b, r0, r0 + Math.max(c, 1)) }));
    if (g) ray.append(svg('path', { class: 'g', d: wedge(a, b, r0 + c + gap, r0 + c + Math.max(g, gap + 1)) }));
    s.append(ray);
    const hit = svg('path', { class: 'hit', d: wedge((i - 12) * 15, (i - 11) * 15, r0, r1), tabindex: 0, role: 'img', 'aria-label': `${hourName(i)}: Claude ${whole(h.claude)}, Gemini ${whole(h.gemini)}` });
    const show = () => { cancelAnimationFrame(ticking); $('midlabel').textContent = `${hourName(i)} to ${hourName((i + 1) % 24)}`; $('total').textContent = short(n); $('midsub').textContent = view.who === 'all' && n ? `${Math.round((h.claude / n) * 100)}% Claude` : 'tokens'; };
    const back = () => { rest(); $('total').textContent = short(total); };
    for (const e of ['pointerenter', 'focus']) hit.addEventListener(e, show);
    for (const e of ['pointerleave', 'blur']) hit.addEventListener(e, back);
    hits.push(hit);
  });
  s.append(...hits);
  const mark = (deg, text, anchor, dy) => { const [x, y] = at(r1 + 12, deg).split(' '); s.append(svg('text', { x, y: +y + dy, 'text-anchor': anchor }, text)); };
  mark(0, 'Noon', 'middle', 0); mark(180, 'Midnight', 'middle', 11);
  mark(45, '3 PM', 'start', 0); mark(135, '9 PM', 'start', 8); mark(225, '3 AM', 'end', 8); mark(315, '9 AM', 'end', 0);
  if (view.range === 1) { // where the day has got to
    const now = new Date(), deg = (now.getHours() + now.getMinutes() / 60 - 12) * 15;
    const [x1, y1] = at(r0 - 6, deg).split(' '), [x2, y2] = at(r1 + 5, deg).split(' ');
    s.append(svg('line', { x1, y1, x2, y2, stroke: '#f5b82e', 'stroke-width': 4, 'pointer-events': 'none' }));
  }
  const key = `${view.range}${view.who}`;
  if (key !== dialView) { s.classList.add('grow'); dialView = key; }
  $('dial').querySelector('svg')?.remove();
  $('dial').prepend(s);
  $('mid').title = `${whole(total)} tokens`;
  rest();
  countTo(total);
}

function bars(id, items, none = 'Nothing in this period.') {
  const max = Math.max(...items.map((x) => x.n), 1);
  $(id).replaceChildren(...(items.length ? items.map((x) => {
    const i = el('i', { className: x.by?.size === 1 ? [...x.by][0] : '' });
    i.style.width = `${(x.n / max) * 100}%`;
    i.style.visibility = x.n ? '' : 'hidden';
    return el('div', { className: 'row', title: `${x.name}: ${whole(x.n)} tokens` }, el('p', {}, el('span', { textContent: x.name }), el('span', { textContent: short(x.n) })), i);
  }) : [el('div', { className: 'row' }, el('small', { textContent: none }))]));
}

function chart(list) {
  const { title, bins, of } = slots(list);
  $('charttitle').textContent = title;
  const at = new Map(bins.map((b) => [b.key, Object.assign(b, { claude: 0, gemini: 0 })]));
  for (const r of list) { const b = at.get(of(r)); if (b) b[r.provider] += tokens(r); }

  $('table').replaceChildren(
    el('tr', {}, ...['When', 'Claude', 'Gemini', 'Total'].map((t) => el('th', { textContent: t, scope: 'col' }))),
    ...bins.map((b) => el('tr', {}, ...[b.full || b.label, whole(b.claude), whole(b.gemini), whole(b.claude + b.gemini)].map((t) => el('td', { textContent: t })))));

  const box = $('chart'), W = box.clientWidth, H = box.clientHeight, L = 48, B = 26, T = 8;
  if (!W) return;
  const top = Math.max(...bins.map((b) => b.claude + b.gemini), 1);
  const raw = top / 3, mag = 10 ** Math.floor(Math.log10(raw)), tick = Math.max(1, [1, 2, 2.5, 5, 10].find((m) => m * mag >= raw) * mag);
  const max = Math.ceil(top / tick) * tick, y = (v) => T + (H - T - B) * (1 - v / max);
  const s = svg('svg', { role: 'group', 'aria-label': `Tokens ${title.toLowerCase()}` });
  for (let v = 0; v <= max; v += tick) s.append(svg('line', { class: 'grid', x1: L, x2: W, y1: y(v), y2: y(v) }), svg('text', { x: L - 10, y: y(v) + 4, 'text-anchor': 'end' }, short(v)));
  const bw = (W - L) / bins.length, w = Math.min(40, bw * 0.68), every = Math.ceil(64 / bw);
  const block = (x, y0, h, cls) => svg('rect', { class: cls, x, y: y0, width: w, height: h });
  bins.forEach((b, i) => {
    const cx = L + bw * (i + 0.5), x = cx - w / 2, hc = y(0) - y(b.claude), hg = y(0) - y(b.gemini);
    if (hc) s.append(block(x, y(0) - hc, hc, 'c'));
    if (hg) s.append(block(x, y(0) - hc - hg, Math.max(1, hg - (hc ? 2 : 0)), 'g'));
    if (i % every === 0 && cx + 22 < W + 8) s.append(svg('text', { x: cx, y: H - 6, 'text-anchor': 'middle' }, b.label));
    const hit = svg('rect', { class: 'hit', x: L + bw * i, y: T, width: bw, height: H - T - B, rx: 4, tabindex: 0, role: 'img', 'aria-label': `${b.full || b.label}: Claude ${whole(b.claude)}, Gemini ${whole(b.gemini)}` });
    const show = () => {
      const t = $('tip'), line = (n, v) => el('div', {}, el('span', { textContent: n }), el('span', { textContent: short(v) }));
      t.replaceChildren(el('b', { textContent: b.full || b.label }), ...(view.who !== 'gemini' ? [line('Claude', b.claude)] : []), ...(view.who !== 'claude' ? [line('Gemini', b.gemini)] : []));
      t.hidden = false;
      const r = hit.getBoundingClientRect();
      t.style.left = `${Math.max(8, Math.min(innerWidth - t.offsetWidth - 8, r.left + r.width / 2 - t.offsetWidth / 2))}px`;
      t.style.top = `${Math.max(8, r.top + y(b.claude + b.gemini) - T - t.offsetHeight - 10)}px`;
    };
    for (const e of ['pointerenter', 'focus']) hit.addEventListener(e, show);
    for (const e of ['pointerleave', 'blur']) hit.addEventListener(e, () => { $('tip').hidden = true; });
    s.prepend(hit);
  });
  $('tip').hidden = true;
  box.replaceChildren(s);
}

for (const b of document.querySelectorAll('.fold')) {
  const win = b.closest('.win'), title = win.querySelector('h1, h2');
  const label = () => { b.setAttribute('aria-expanded', String(!win.classList.contains('shut'))); b.setAttribute('aria-label', `Fold ${title.textContent || 'this window'}`); };
  b.addEventListener('click', () => { win.classList.toggle('shut'); label(); if (rows.length) draw(); });
  label();
}
const tick = () => { $('clock').textContent = new Date().toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' }); };
tick();
setInterval(tick, 5000);

// Made-up numbers for "See an example". The same ones each day.
function example() {
  let k = 11;
  const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647, out = [], now = new Date();
  for (let d = 74; d >= 0; d--) {
    const day = addDays(now, -d), weekend = [0, 6].includes(day.getDay());
    for (let h = 7; h < 24; h++) {
      if (!d && h > now.getHours()) break;
      const pull = Math.exp(-((h - (weekend ? 20 : 14)) ** 2) / 22) * (weekend ? 0.5 : 1);
      for (const [provider, share] of [['claude', 1], ['gemini', 0.55]]) {
        if (rnd() > pull * share + 0.08) continue;
        const n = 1 + Math.floor(rnd() * 6 * share);
        out.push({ h: `${dayKey(day)}T${pad(h)}`, provider, in: Math.round(n * (30 + rnd() * 260)), out: Math.round(n * (180 + rnd() * 620)), n });
      }
    }
  }
  return out;
}
let lastDay = '', lastData = '';
$('version').textContent = chrome.runtime.getManifest().version;
const isExample = () => location.hash === '#example';
async function refresh() {
  const { hours = {}, seen = {}, missed = {} } = isExample() ? {} : await chrome.storage.local.get(['hours', 'seen', 'missed']);
  for (const p in NAMES) {
    $(`see-${p}`).className = seen[p] ? 'on' : '';
    $(`see-${p}`).textContent = seen[p] ? `Connected to ${NAMES[p]}` : `${NAMES[p]}: open it, or refresh its tab`;
  }
  const now = JSON.stringify([hours, missed]) + location.hash;
  if (now === lastData && lastDay === dayKey(new Date())) return;
  lastData = now;
  lastDay = dayKey(new Date());
  data = true;
  rows = isExample() ? example() : Object.entries(hours).map(([k, [i, o, n]]) => ({ h: k.slice(0, 13), provider: k.slice(14), in: i, out: o, n })).sort((a, b) => (a.h < b.h ? -1 : 1));
  const lost = Object.keys(NAMES).filter((p) => missed[p] >= 3).map((p) => NAMES[p]);
  $('note').hidden = !isExample() && !lost.length;
  if (isExample()) $('note').replaceChildren('This is an example with made-up numbers.', el('a', { href: '#mine', textContent: 'Show mine' }));
  else $('note').replaceChildren(`Your last few ${lost.join(' and ')} messages weren't counted. Refresh that tab. If it keeps happening, the website may have changed.`, el('a', { href: 'https://github.com/Fyzur/token-almanac/issues/new/choose', target: '_blank', rel: 'noopener', textContent: 'Tell me about it' }));
  $('erase').parentElement.hidden = isExample() || !rows.length;
  draw();
}
addEventListener('hashchange', () => { scrollTo(0, 0); refresh(); });
chrome.storage.onChanged.addListener(refresh);

let sure = 0;
$('erase').addEventListener('click', async () => {
  if (!sure) {
    $('erase').textContent = 'Yes, erase everything';
    $('erased').textContent = "This can't be undone.";
    sure = setTimeout(() => { sure = 0; $('erase').textContent = 'Erase my numbers'; $('erased').textContent = ''; }, 6000);
    return;
  }
  clearTimeout(sure);
  sure = 0;
  $('erase').textContent = 'Erase my numbers';
  $('erased').textContent = '';
  await chrome.storage.local.remove(['hours', 'missed']);
});
for (const id of ['range', 'who']) {
  $(id).addEventListener('click', (e) => {
    const v = e.target.dataset.v;
    if (v === undefined || !data) return;
    view[id] = id === 'range' ? +v : v;
    try { localStorage.setItem('view', JSON.stringify(view)); } catch { /* private window */ }
    draw();
  });
}
let width = 0;
const resized = new ResizeObserver(() => { const w = $('chart').clientWidth; if (w && w !== width) { width = w; if (data && rows.length) draw(); } });
resized.observe($('chart'));
refresh();
setInterval(refresh, 60000); // so a new day starts on time
