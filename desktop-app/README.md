# Token Almanac for your desktop

This version also counts Claude Code and Gemini CLI. If you only use the Claude and Gemini websites, the [browser version](../browser-extension) is easier.

See how many tokens you use in Claude and Gemini. Start it and it finds everything by itself.

No sign-in, no API key, no exporting. Nothing leaves your computer.

![The dashboard, with made-up numbers](docs/dashboard.png)

## Start it

You need [Node.js](https://nodejs.org) 18 or newer.

1. On the [main page](https://github.com/Fyzur/token-almanac), press **Code**, then **Download ZIP**. Unzip it and open the `desktop-app` folder.
2. Windows: double-click `start-windows.bat`. Mac or Linux: open Terminal in the folder and run `node index.js`. On a Mac, `start-mac.command` also works with a double-click if the system allows it.

The dashboard opens in your browser and updates while you work. To look around first with made-up numbers, run `node index.js --demo`.

If Windows or macOS warns about a file downloaded from the internet, you can run `node index.js` in this folder instead.

## Count website chats too

The browser extension covers claude.ai and gemini.google.com. It works in Chrome, Edge and Brave, with or without the app.

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Press **Load unpacked** and choose the `extension` folder inside `desktop-app`.
3. Reload any Claude or Gemini tabs you have open.

![The extension, with test numbers](docs/extension.png)

## What gets counted

| Where you use it | How it's counted |
|---|---|
| Claude Code | Token counts it records in `~/.claude/projects` |
| Gemini CLI | Token counts it records in `~/.gemini/tmp` |
| claude.ai and gemini.google.com | An estimate from the message you send and the reply you see |

Good to know:

- **Website counts are low.** The page doesn't show attached files, earlier messages sent again, hidden thinking or system instructions, so they can't be counted. Counting starts when you install the extension, and pressing Retry isn't counted.
- **Claude Code can under-record** new input and output in its own files ([reported here](https://github.com/anthropics/claude-code/issues/28197)).
- **Not covered yet:** phone and desktop apps, Google's Antigravity, and API calls from your own code. Google moved free, Pro and Ultra users from Gemini CLI to Antigravity in June 2026, and Antigravity doesn't keep readable token counts in its files.
- **Worth at API prices** is what the coding tools' tokens would cost through the API. If you pay for a plan, it isn't a bill. Prices are in `lib/prices.js` with the date they were checked.
- Claude Code deletes old sessions, after 30 days by default. Token Almanac keeps the counts, so open it at least once a month.

## Privacy and security

- It saves only the time, tool, model, project folder name and token counts, in `~/.token-almanac/history.json`. Never your messages.
- It makes no connections to the internet and has no dependencies to trust.
- The dashboard listens on `127.0.0.1` only, refuses other host names, and accepts counts only from browser extensions, not web pages.
- The extension reads message text in the page to measure its length, then passes on two numbers. It can't read other sites.

To remove everything, delete this folder, the extension and `~/.token-almanac`.

## Help out

Run the tests with `npm test`. If a website changes and its chats stop being counted, the lines to fix are at the top of `extension/content.js`. To add another tool, start in `lib/scan.js`.

Made by [Fyzur Rahman](https://fyzurrahman.com). [MIT license](../LICENSE). Not affiliated with Anthropic or Google.
