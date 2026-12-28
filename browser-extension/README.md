# Token Almanac for your browser

Counts your chats on claude.ai and gemini.google.com and shows them on a retro dashboard inside your browser. Nothing else to install.

Works in Chrome, Edge and Brave on Windows, Mac, Linux and Chromebook. It doesn't work on phones, or in Safari or Firefox.

## Add it to your browser

1. [**Download the browser version**](https://github.com/Fyzur/token-almanac/releases/latest/download/token-almanac-browser.zip).
2. Unzip the file. On Windows, right-click it and choose **Extract All**. On a Mac, double-click it.
3. Move the unzipped folder somewhere it can stay, such as Documents. If you delete it later, the extension stops working.
4. Open your browser's extensions page by typing this in the address bar:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
   - Brave: `brave://extensions`
5. Turn on **Developer mode**.
6. Press **Load unpacked** and choose the `browser-extension` folder inside the folder you unzipped.
7. A welcome page opens. That means it worked.

![The welcome page](../docs/browser-welcome.png)

8. If Claude or Gemini is already open in a tab, refresh that tab once.

## Use it

- **Chat like you always do.** Each reply is counted a few seconds after it finishes.
- **See today's count:** click the puzzle piece at the top of your browser, then **Token Almanac**. Press the pin next to it to keep it in view.
- **The number on the icon** is your total for today.
- **See everything:** press **Open my almanac**.
- **Change what you see:** use the bar at the bottom to pick Today, 7 days, 30 days or All time, and Claude, Gemini or both.
- **See one hour or day:** point at the dial or a bar.

<img src="../docs/browser-popup.png" width="310" alt="The popup with made-up numbers">

Everything on the dashboard, with made-up numbers:

![The full dashboard](../docs/browser-dashboard.png)

## Update it

1. [Download it again](https://github.com/Fyzur/token-almanac/releases/latest/download/token-almanac-browser.zip) and unzip it.
2. Copy the new `browser-extension` folder over the old one, in the same place. That keeps your numbers.
3. On the extensions page, press the round arrow on Token Almanac.
4. Refresh your Claude and Gemini tabs.

## Remove it

Open the extensions page and press **Remove** on Token Almanac. This also deletes your numbers. To delete only the numbers, press **Erase my numbers** at the bottom of the dashboard.

## If something isn't right

| Problem | Try this |
|---|---|
| Nothing is being counted | Refresh the Claude or Gemini tab, send a new message, and wait a few seconds after the reply ends |
| It worked before and stopped | Update to the newest version first (steps above), because the website may have changed. If that doesn't fix it, [open a ticket](https://github.com/Fyzur/token-almanac/issues/new/choose) and say which site |
| "Manifest file is missing" | You picked the wrong folder. Choose `browser-extension` itself, not the folder around it |
| The extension disappeared | The unzipped folder was moved or deleted. Put it back, or load it again |
| The number looks low | It's an estimate from the text you can see. Attached files, hidden thinking and earlier messages aren't included |
| Old chats are missing | Counting starts when you add the extension. It can't look back |

Made by [Fyzur Rahman](https://fyzurrahman.com). [Privacy policy](../PRIVACY.md). [MIT license](../LICENSE). Not affiliated with Anthropic or Google.
