'use strict';
// US dollars per million tokens, standard API rates, checked on 27 December 2026.
// To add a model, copy a line. Leave a model out rather than guess: the dashboard says when a price is missing.
//   in = new input, w5 / w1 = saved to cache for 5 minutes / 1 hour, cr = read from cache, out = output
// Claude: https://platform.claude.com/docs/en/about-claude/pricing
// Gemini: https://ai.google.dev/gemini-api/docs/pricing
const CHECKED = '2026-12-27';

const claude = (inp, out, cr) => ({ in: inp, w5: inp * 1.25, w1: inp * 2, cr, out });
const gemini = (inp, out, cr) => ({ in: inp, w5: 0, w1: 0, cr, out });

const PRICES = {
  'claude-fable-5-2': claude(8, 40, 0.2),
  'claude-fable-5-1': claude(10, 50, 0.25),
  'claude-fable-5': claude(10, 50, 1),
  'claude-opus-5-6': claude(4, 20, 0.2),
  'claude-opus-5-5': claude(4, 20, 0.2),
  'claude-opus-5': claude(5, 25, 0.5),
  'claude-opus-4-8': claude(5, 25, 0.5),
  'claude-opus-4-7': claude(5, 25, 0.5),
  'claude-opus-4-6': claude(5, 25, 0.5),
  'claude-opus-4-5': claude(5, 25, 0.5),
  'claude-sonnet-5-6': claude(2, 10, 0.1),
  'claude-sonnet-5-5': claude(2, 10, 0.1),
  'claude-sonnet-5': claude(2, 10, 0.2),
  'claude-sonnet-4-6': claude(3, 15, 0.3),
  'claude-sonnet-4-5': claude(3, 15, 0.3),
  'claude-haiku-5-5': { ...claude(0.1, 0.5, 0.01), over: 100000, long: claude(0.5, 2.5, 0.05) },
  'claude-haiku-4-5': claude(1, 5, 0.1),

  'gemini-4-carbon': { ...gemini(2, 10, 0.1), from: '2026-12-01', then: gemini(4, 20, 0.2) },
  'gemini-4-argon': { ...gemini(2, 10, 0.1), from: '2026-12-01', then: gemini(4, 20, 0.2) },
  'gemini-4-neon': gemini(3, 15, 0.15),
  'gemini-4-hydrogen': gemini(1.5, 7.5, 0.075),
  'gemini-3.8-flash': { ...gemini(0.75, 3.75, 0.075), from: '2027-01-01', then: gemini(1.5, 7.5, 0.15) },
  'gemini-3.6-flash': { ...gemini(0.75, 3.75, 0.075), from: '2027-01-01', then: gemini(1.5, 7.5, 0.15) },
  'gemini-3.5-flash': gemini(1.5, 9, 0.15),
  'gemini-3.5-flash-lite': gemini(0.3, 2.5, 0.03),
  'gemini-3.1-pro-preview': { ...gemini(2, 12, 0.2), over: 200000, long: gemini(4, 18, 0.4) },
  'gemini-3.1-pro-preview-customtools': { ...gemini(2, 12, 0.2), over: 200000, long: gemini(4, 18, 0.4) },
  'gemini-3.1-flash-lite': gemini(0.25, 1.5, 0.025),
  'gemini-3-flash-preview': gemini(0.5, 3, 0.05),
  'gemini-2.5-pro': { ...gemini(1.25, 10, 0.125), over: 200000, long: gemini(2.5, 15, 0.25) },
  'gemini-2.5-flash': gemini(0.3, 2.5, 0.03),
  'gemini-2.5-flash-lite': gemini(0.1, 0.4, 0.01),
};

// "claude-opus-5-6[1m]", "claude-haiku-4-5-20251001" and "models/gemini-2.5-pro" are all known models.
function cleanModel(id) {
  return String(id || 'unknown').replace(/^(models\/|(us|eu|apac|global)\.)/, '').replace(/^anthropic[./]/, '')
    .replace(/\[.*?\]$/, '').replace(/-v\d+(:\d+)?$/, '').replace(/[-@]\d{8}$/, '');
}

// Returns dollars, or null when the price isn't known.
function cost(e) {
  let p = Object.hasOwn(PRICES, e.model) ? PRICES[e.model] : null;
  if (!p) return null;
  if (p.from && new Date(e.ts).toISOString().slice(0, 10) >= p.from) p = p.then;
  if (p.over && e.in + e.w5 + e.w1 + e.cr > p.over) p = p.long;
  return (e.in * p.in + e.w5 * p.w5 + e.w1 * p.w1 + e.cr * p.cr + e.out * p.out) / 1e6;
}
module.exports = { cost, cleanModel, CHECKED, PRICES };
