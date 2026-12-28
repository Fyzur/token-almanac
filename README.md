# Token Almanac

**See how much you really use AI.** Token Almanac counts your Claude and Gemini use and shows it on a retro desktop: how much, what time of day, and which AI you lean on.

It's free, it needs no account, and everything stays on your computer.

![The browser version with made-up numbers](store/screenshot-1.png)

**Jump to:** [How it works](#how-it-works) · [Pick your version](#pick-your-version) · [Install](#install) · [Screenshots](#screenshots) · [Questions people ask](#questions-people-ask) · [Privacy](#privacy-security-and-license)

## How it works

![You chat, it measures the length, and your dashboard shows your habits. All on your own computer.](docs/how-it-works.png)

**What's a token?** AI reads and writes in small pieces called tokens. A short word is usually one token, and a long word can be a few. As a rough guide, 100 tokens is about 75 English words. The more tokens you use, the more you're asking the AI to do.

## Pick your version

**Not sure? Choose the browser version.**

| | [Browser version](browser-extension) | [Desktop version](desktop-app) |
|---|---|---|
| **Best for** | Anyone who chats on the Claude or Gemini websites | People who use Claude Code or Gemini CLI, which are coding tools |
| **What it is** | A small add-on for your browser | A small app that opens in your browser |
| **Counts** | claude.ai and gemini.google.com | Claude Code and Gemini CLI, plus the websites if you add its extension |
| **Starts counting** | From the moment you add it | Includes past coding sessions still on your computer |
| **You need** | Chrome, Edge or Brave on a computer | Windows, Mac or Linux, and the free Node.js |

You only need one of them.

## Install

### Browser version

Takes about two minutes.

1. [**Download the browser version**](https://github.com/Fyzur/token-almanac/releases/latest/download/token-almanac-browser.zip), and unzip it somewhere it can stay, such as Documents.
2. Type `chrome://extensions` in the address bar and turn on **Developer mode**, at the top right. This is Chrome's normal way to add an extension that isn't from its store.
3. Press **Load unpacked** and choose the `browser-extension` folder.
4. Refresh any Claude or Gemini tab you already have open.
5. Send a message. About 5 seconds after the reply ends, your numbers appear.

[Full instructions, updating and fixes](browser-extension)

### Desktop version

One command installs it, adds an icon and opens the dashboard.

**Windows:** press Start, type `PowerShell`, open it, paste this and press Enter:

```powershell
irm https://raw.githubusercontent.com/Fyzur/token-almanac/main/install.ps1 | iex
```

**Mac or Linux:** open Terminal, paste this and press Enter:

```sh
curl -fsSL https://raw.githubusercontent.com/Fyzur/token-almanac/main/install.sh | sh
```

If Node.js is missing, it helps you get it. Run the same command again to update.

**On a Mac, use the command.** It avoids the "Apple could not verify" warning that Macs show for files downloaded in a browser.

On Windows or Linux and rather not use a command? Download `token-almanac-desktop.zip` from the [latest release](https://github.com/Fyzur/token-almanac/releases/latest) and follow the [steps by hand](desktop-app#or-set-it-up-by-hand).

[Full instructions, website chats and fixes](desktop-app)

## Screenshots

All of these use made-up numbers.

### Browser version

The full dashboard: when you use AI, day by day, who wrote what, and your busiest days of the week.

![The full browser dashboard](docs/browser-dashboard.png)

<table>
<tr><th>Click the icon for today's numbers</th><th>The welcome page after you add it</th></tr>
<tr><td valign="top"><img src="docs/browser-popup.png" width="270" alt="The popup, showing today's tokens for Claude and Gemini"></td><td valign="top"><img src="docs/browser-welcome.png" alt="The welcome page, connected to Claude and Gemini"></td></tr>
</table>

### Desktop version

The same look, plus models, projects, kinds of tokens and what they'd cost at API prices.

![The full desktop dashboard](desktop-app/docs/dashboard-full.png)

## Questions people ask

**Can anyone see my chats?**
No. The extension looks at a message only to measure how long it is, then forgets the words. It saves numbers, never text. There's no server, so even I can't see your numbers.

**Then why does Chrome say it can read my data on those sites?**
It has to look at a reply to measure it, so Chrome shows that message. It can only do this on claude.ai and gemini.google.com. All the code is here, so anyone can check.

**Are the numbers exact?**
Website numbers are estimates and run low. They come from the text you can see, so attached files, hidden thinking and earlier messages the AI reads again aren't included. The desktop version uses the counts that Claude Code and Gemini CLI record themselves, though Claude Code can under-record some of them.

**Does it show how much of my plan I have left?**
No. For that, look in the settings of Claude or Gemini.

**Is the dollar amount a bill?**
No. The desktop version shows what the coding tools' tokens would cost at API prices, out of interest. If you pay for a plan, you aren't charged this.

**Why don't my old chats show up?**
The browser version can only count chats that happen after you add it.

**Does it work on my phone?**
No, only on a computer. It also doesn't count the Claude and Gemini phone or desktop apps, or Google's Antigravity.

**Does it cost anything?**
No. It's free, with no ads.

**My Mac says "Apple could not verify" it. What do I do?**
Close the warning and use the [one command for Mac](#desktop-version) instead. Macs say this about any downloaded file whose maker isn't registered with Apple, which costs money every year. It doesn't mean something bad was found. [More help](desktop-app#if-your-mac-says-apple-could-not-verify-it)

**Windows shows a warning. What do I do?**
This can happen if you download the ZIP instead of using the command. Press **More info**, then **Run anyway**, or just **Run**.

**It isn't counting. What do I do?**
Refresh the Claude or Gemini tab and send a new message. If that doesn't help, see the fixes for the [browser version](browser-extension#if-something-isnt-right) or the [desktop version](desktop-app#if-something-isnt-right).

## Questions, problems and ideas

[Open a ticket](https://github.com/Fyzur/token-almanac/issues/new/choose). I'm the only one who changes the code here, so pull requests are turned off. [How to report](CONTRIBUTING.md)

## Privacy, security and license

- [Privacy policy](PRIVACY.md)
- [Reporting a security problem](SECURITY.md)
- [MIT license](LICENSE): free to use, change and share, as long as the copyright notice stays with it
- [Fonts and trademarks](THIRD_PARTY_NOTICES.md)

## Made by

**Fyzur Rahman**: [fyzurrahman.com](https://fyzurrahman.com) and [GitHub](https://github.com/Fyzur). More tools, guides and cheat sheets on my website.

Not affiliated with Anthropic or Google.
