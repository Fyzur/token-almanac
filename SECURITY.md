# Security

If you find a security problem, please don't post it publicly. Send it through the form at [fyzurrahman.com](https://fyzurrahman.com) and include the steps to see it happen.

How Token Almanac is kept safe:

- No outside code, no dependencies and no internet connections
- The browser extension can only read claude.ai and gemini.google.com
- The extension's own pages carry a rule that makes the browser block them from connecting to the internet
- The desktop app only listens on your own computer, refuses other host names, and accepts counts only from browser extensions
- Everything on the dashboards is shown as plain text, never as web page code
