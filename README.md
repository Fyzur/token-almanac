# Token Almanac

See how much you use Claude and Gemini, by hour and by day, on a retro desktop.

Your messages never leave the page, and your numbers never leave your computer.

![The browser version with made-up numbers](store/screenshot-1.png)

## Pick your version

| | [Browser version](browser-extension) | [Desktop version](desktop-app) |
|---|---|---|
| **Best for** | Anyone who chats on the websites | People who use Claude Code or Gemini CLI |
| **Counts** | claude.ai and gemini.google.com | Those, plus Claude Code and Gemini CLI |
| **You need** | Chrome, Edge or Brave on a computer | Node.js 18 or newer |

### Quick start: browser version

1. Press the green **Code** button, then **Download ZIP**, and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Press **Load unpacked** and choose the `browser-extension` folder.
4. Refresh any Claude or Gemini tab you already have open.

[Full instructions, updating and fixes](browser-extension)

### Quick start: desktop version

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

## Good to know

- Website counts are estimates and run low. They come from the text you can see, so attached files, hidden thinking and earlier messages the AI reads again aren't included.
- It doesn't show your plan's usage limit.
- It doesn't count phone or desktop apps, or Google's Antigravity.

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
