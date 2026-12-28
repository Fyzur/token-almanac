# Chrome Web Store listing

Copy these into the Developer Dashboard. Upload `token-almanac-chrome.zip` as the package.

## Store listing tab

**Name:** Token Almanac

**Summary:** See how much you use Claude and Gemini, by hour and by day. Everything stays in your browser.

**Category:** Tools

**Description:**

Curious how much you really use AI? Token Almanac keeps count while you chat with Claude and Gemini, and shows it on a retro desktop.

- A 24-hour dial shows the time of day you use AI most
- Compare Claude and Gemini side by side
- Look at today, the last 7 days, the last 30 days or all time
- See your busiest day and how many days in a row you've used AI
- See how much you wrote and how much the AI wrote back

There's nothing to set up. Add it, chat like you always do, and it fills in by itself.

Private by design: your messages are never saved or sent anywhere. Only the numbers are kept, in your own browser, and you can erase them any time.

Good to know: the numbers are estimates from the text you can see, so real usage is higher. It counts chats in this browser only, and it doesn't show your plan's usage limit.

Made by Fyzur Rahman, fyzurrahman.com. Not affiliated with Anthropic or Google.

**Images:** `screenshot-1.png`, `screenshot-2.png` and `promo-tile.png` in this folder. The store icon is `browser-extension/icon128.png`.

**Website:** https://fyzurrahman.com

## Privacy tab

**Single purpose:** Estimate and show how many tokens a person uses in their own Claude and Gemini website chats.

**Why it needs `storage`:** To keep the hourly counts in the person's own browser so the dashboard can show them.

**Why it needs claude.ai and gemini.google.com:** To measure the length of each message and reply. The text is used only to work out a number and is never saved or sent.

**Remote code:** No.

**Data usage:** Tick **Website content**, because the extension reads chat text on the page to measure it. Then tick all three certifications.

**Privacy policy:** https://github.com/Fyzur/token-almanac/blob/main/PRIVACY.md
