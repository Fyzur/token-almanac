'use strict';
// Watches for a message you send and the reply that follows, estimates the tokens in both,
// and passes on two numbers. The text itself never leaves this page.
(() => {
  // If a site changes its layout and counting stops, these are the lines to fix. Checked on 27 December 2026.
  //   reply = one whole reply, words = the reply's own text inside it (leaves out labels and buttons)
  const SITE = location.hostname === 'claude.ai'
    ? { provider: 'claude', reply: '[data-testid="assistant-message"], .font-claude-response', words: '[data-reply-words]', busy: '[data-is-streaming="true"]', chat: /\/chat\/[\w-]+/ }
    : { provider: 'gemini', reply: 'model-response', words: 'message-content', busy: null, chat: /\/(app|gem\/[\w-]+)\/[\w-]{8,}/ };
  const EDITOR = '[contenteditable="true"], textarea';
  const STOP = 'button[aria-label*="stop" i]';
  const SEND = 'button[aria-label*="send" i]';
  const QUIET = 4000;           // a reply is finished when it hasn't changed for this long
  const GIVE_UP = 20 * 60000;
  const NOTHING = 60000;        // sent something, nothing is running, and still no reply: the site may have changed

  // About 4 characters a token for Latin letters, about 1.5 for other scripts.
  const estimate = (t) => { const other = (t.match(/[^\u0000-\u024f\s]/g) || []).length; return Math.ceil((t.length - other) / 4 + other / 1.5); };
  const outermost = (list, selector, root) => [...list].filter((e) => { const up = e.parentElement.closest(selector); return !up || (root && !root.contains(up)); });
  const lastReply = () => {
    const all = outermost(document.querySelectorAll(SITE.reply), SITE.reply);
    const e = all[all.length - 1];
    if (!e) return { count: 0, key: '', text: '' };
    const words = outermost(e.querySelectorAll(SITE.words), SITE.words, e);
    const text = words.length || e.dataset.testid ? words.map((w) => w.innerText).join('\n') : e.innerText;
    return { count: all.length, key: e.dataset.turnKey || '', text: text.trim() };
  };
  // Is this a new reply, or still the one that was there before you pressed send?
  const isNew = (now, before) => (now.key ? now.key !== before.key : now.text !== before.text || now.count > before.count);
  const chatId = () => (SITE.chat.exec(location.pathname) || [''])[0];

  const tell = (m) => { try { chrome.runtime.sendMessage(m).catch(() => {}); } catch { /* the extension was updated: refresh the page to carry on */ } };

  let turn = null;
  function finish() {
    const t = turn;
    turn = null;
    if (!t || !t.reply) return;
    tell({ type: 'turn', turn: { id: crypto.randomUUID(), ts: Date.now(), provider: SITE.provider, in: estimate(t.draft), out: estimate(t.reply) } });
  }
  function sent(editor) {
    const draft = (editor?.value ?? editor?.innerText ?? '').trim();
    if (!draft) return;
    if (turn && turn.draft === draft && Date.now() - turn.start < 1500) return; // Enter and the button both fired
    finish();
    turn = { draft, before: lastReply(), chat: chatId(), reply: '', start: Date.now(), changed: Date.now() };
  }
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing || !e.isTrusted) return;
    const editor = e.target.closest?.(EDITOR);
    if (editor) sent(editor);
  }, true);
  document.addEventListener('click', (e) => {
    if (!e.isTrusted || !e.target.closest?.(SEND)) return;
    sent([...document.querySelectorAll(EDITOR)].find((x) => (x.value ?? x.innerText ?? '').trim()));
  }, true);

  setInterval(() => {
    if (!turn) return;
    const now = Date.now(), here = chatId();
    // A new chat gets its address after the first message. Any other change means you moved to another chat.
    if (here !== turn.chat) { if (turn.chat) return finish(); turn.chat = here; }
    const latest = lastReply(), text = latest.text;
    if (text && isNew(latest, turn.before) && text !== turn.reply) { turn.reply = text; turn.changed = now; }
    const busy = document.querySelector(STOP) || (SITE.busy && document.querySelector(SITE.busy));
    if (!turn.reply && !busy && now - turn.start > NOTHING) { turn = null; return tell({ type: 'missed', provider: SITE.provider }); }
    if ((turn.reply && !busy && now - turn.changed > QUIET) || now - turn.start > GIVE_UP) finish();
  }, 700);
  tell({ type: 'here', provider: SITE.provider });
})();
