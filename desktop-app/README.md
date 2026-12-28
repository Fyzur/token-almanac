# Token Almanac for your desktop

Finds the token counts that Claude Code and Gemini CLI already keep on your computer, and shows them on a retro dashboard. It can count website chats too.

Only use the Claude and Gemini websites? The [browser version](../browser-extension) is easier.

![The dashboard with made-up numbers](docs/dashboard.png)

## Install it with one command

**Windows:** press Start, type `PowerShell`, open it, paste this and press Enter:

```powershell
irm https://raw.githubusercontent.com/Fyzur/token-almanac/main/install.ps1 | iex
```

**Mac or Linux:** open Terminal, paste this and press Enter:

```sh
curl -fsSL https://raw.githubusercontent.com/Fyzur/token-almanac/main/install.sh | sh
```

That puts Token Almanac in a `TokenAlmanac` folder in your home folder, adds an icon and opens the dashboard. On Windows and Mac, the icon is on your desktop. On Linux, it's in your apps menu. Next time, just open the icon.

It doesn't need administrator rights. If you don't have Node.js 18 or newer, it helps you get it. You can read exactly what it does first: [install.ps1](../install.ps1) for Windows, [install.sh](../install.sh) for Mac and Linux.

Your browser doesn't let a command add an extension, so to count website chats too, follow [these short steps](#count-website-chats-too).

## Or set it up by hand

On a Mac, the one command above is easier.

You need Node.js 18 or newer, which is free. Get it from [nodejs.org](https://nodejs.org) and install it with the normal settings.

First, [**download the desktop version**](https://github.com/Fyzur/token-almanac/releases/latest/download/token-almanac-desktop.zip) and unzip it.

**Windows**

1. Open the unzipped folder, then `desktop-app`.
2. Double-click `start-windows.bat`.
3. If Windows shows a warning because the file came from the internet, press **More info**, then **Run anyway**, or just **Run**.

**Mac**

1. Open Terminal.
2. Type `cd ` with a space after it, drag the `desktop-app` folder into the window, and press Return.
3. Type `node index.js` and press Return.

Start it from Terminal like this, not by double-clicking a file. Got a warning? See [below](#if-your-mac-says-apple-could-not-verify-it).

**Linux**

1. Open a terminal in the `desktop-app` folder.
2. Run `node index.js`.

The dashboard opens in your browser. If it doesn't, go to http://127.0.0.1:4780.

Leave the black window open while you look at the dashboard. To stop, close it or press Ctrl+C. You don't need to keep it running all day: next time you start it, it catches up.

## Count website chats too

This version comes with its own small extension that sends website counts to the dashboard.

1. Open `chrome://extensions` in Chrome (`edge://extensions` in Edge, `brave://extensions` in Brave).
2. Turn on **Developer mode**.
3. Press **Load unpacked** and choose the `extension` folder **inside `desktop-app`**. If you used the one command, it's in `TokenAlmanac`, then `desktop-app`, in your home folder.
4. Refresh any Claude or Gemini tabs you have open.

If the app isn't running, the extension keeps the counts and hands them over next time.

![The extension with test numbers](docs/extension.png)

## Other ways to start it

| Command | What it does |
|---|---|
| `node index.js` | Start and open the dashboard |
| `node index.js --demo` | Look around with made-up numbers |
| `node index.js --no-open` | Start without opening the browser |
| `node index.js --help` | Show these options |

## Update it

If you used the one command, stop the app and run the same command again. If you set it up by hand:

1. Stop the app, download the ZIP again and unzip it.
2. Copy the new `desktop-app` folder over the old one. Your history is stored somewhere else, so it's safe.
3. If you use the extension, press its round arrow on the extensions page, then refresh your Claude and Gemini tabs.

## Remove it

Delete the `TokenAlmanac` folder (or the folder you unzipped) and the icon, remove the extension, and delete the `.token-almanac` folder in your home folder. That last one holds your history.

## If something isn't right

| Problem | Try this |
|---|---|
| "Apple could not verify" on a Mac | [Use the one command instead](#if-your-mac-says-apple-could-not-verify-it) |
| A blue or gray warning on Windows | Press **More info**, then **Run anyway**, or just **Run** |
| "Token Almanac needs Node.js" | Install it from [nodejs.org](https://nodejs.org), then start again |
| "Another program is using port 4780" | Close the other program, or restart your computer |
| "Nothing to count yet" | Use Claude Code, Gemini CLI or the websites first. The page fills in by itself |
| "A different copy is still running", or you still see the old look | Close every black Token Almanac window, then start it again |
| The dashboard says it has stopped | The black window was closed. Start it again |
| Claude Code numbers look low | Claude Code can under-record new input and output in its own files ([details](https://github.com/anthropics/claude-code/issues/28197)) |
| Something else | [Open a ticket](https://github.com/Fyzur/token-almanac/issues/new/choose) |

## If your Mac says Apple could not verify it

You'll see this if you download version 1.0.3 and double-click `start-mac.command`. Macs say it about any downloaded file whose maker isn't registered with Apple. It doesn't mean something bad was found.

**The fix:** close the warning, open Terminal, paste this and press Return.

```sh
curl -fsSL https://raw.githubusercontent.com/Fyzur/token-almanac/main/install.sh | sh
```

From then on, open the **Token Almanac** icon on your desktop. You can delete the folder you downloaded. Your history is kept somewhere else.

**On a work or school Mac,** the people who manage it may block this too. Ask them, or use your own computer.

## Good to know

- **Website counts are estimates and run low.** Attached files, hidden thinking and earlier messages sent again aren't included.
- **Not covered:** phone and desktop chat apps, Google's Antigravity, and API calls from your own code.
- **Worth at API prices** is what the coding tools' tokens would cost through the API. If you pay for a plan, it isn't a bill. Prices and the date they were checked are in `lib/prices.js`.
- Claude Code deletes old sessions, after 30 days by default. Token Almanac keeps the counts, so open it at least once a month.
- It saves only the time, tool, model, project folder name and token counts. Never your messages. It makes no connections to the internet.

Made by [Fyzur Rahman](https://fyzurrahman.com). [Privacy policy](../PRIVACY.md). [MIT license](../LICENSE). Not affiliated with Anthropic or Google.
