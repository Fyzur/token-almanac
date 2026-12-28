'use strict';
// Watches for a message you send and the reply that follows, estimates the tokens in both,
// and passes on two numbers. The text itself never leaves this page.
(() => {
  // If a site changes its layout and counting stops, these are the lines to fix.
  const SITE = location.hostname === 'claude.ai'
    ? { provider: 'claude', reply: '.font-claude-response', busy: '[data-is-streaming="true"]', chat: /\/chat\/[\w-]+/ }
    : { provider: 'gemini', reply: 'model-response', busy: null, chat: /\/(app|gem\/[\w-]+)\/[\w-]{8,}/ };
  const EDITOR = '[contenteditable="true"], textarea';
  const STOP = 'button[aria-label*="stop" i]';
  const SEND = 'button[aria-label*="send" i]';
  const QUIET = 4000;           // a reply is finished when it hasn't changed for this long
  const GIVE_UP = 20 * 60000;

  // About 4 characters a token for Latin letters, about 1.5 for other scripts.
  const estimate = (t) => { const other = (t.match(/[^\u0000-\u024f\s]/g) || []).length; return Math.ceil((t.length - other) / 4 + other / 1.5); };
  const lastReply = () => {
    const all = [...document.querySelectorAll(SITE.reply)].filter((e) => !e.parentElement.closest(SITE.reply));
    return { count: all.length, text: all.length ? all[all.length - 1].innerText.trim() : '' };
  };
  const chatId = () => (SITE.chat.exec(location.pathname) || [''])[0];

  let turn = null;
  function finish() {
    const t = turn;
    turn = null;
    if (!t || !t.reply) return;
    try {
      chrome.runtime.sendMessage({ type: 'turn', turn: { id: crypto.randomUUID(), ts: Date.now(), provider: SITE.provider, in: estimate(t.draft), out: estimate(t.reply) } }).catch(() => {});
    } catch { /* the extension was updated: reload the page to carry on */ }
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
    const { count, text } = lastReply();
    const fresh = text !== turn.before.text || count > turn.before.count; // the same words can come twice
    if (text && fresh && text !== turn.reply) { turn.reply = text; turn.changed = now; }
    const busy = document.querySelector(STOP) || (SITE.busy && document.querySelector(SITE.busy));
    if ((turn.reply && !busy && now - turn.changed > QUIET) || now - turn.start > GIVE_UP) finish();
  }, 700);
})();
