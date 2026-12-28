#!/usr/bin/env node
'use strict';
const { spawn } = require('node:child_process');
const http = require('node:http');
const { createServer } = require('./lib/server');
const { Store } = require('./lib/store');
const { Scanner } = require('./lib/scan');
const { fillDemo } = require('./lib/demo');
const { version } = require('./package.json');

const args = process.argv.slice(2);
const has = (f) => args.includes(f);
if (has('--help') || has('-h')) {
  console.log(`Token Almanac

  token-almanac             start and open the dashboard
  token-almanac --demo      show made-up data, touch nothing of yours
  token-almanac --no-open   start without opening the browser

Stop it with Ctrl+C. Your history stays in ~/.token-almanac`);
  process.exit(0);
}

// The port is fixed because the browser extension needs to know where to send its counts.
const demo = has('--demo');
const PORT = demo ? 4781 : 4780;
const url = `http://127.0.0.1:${PORT}`;

function openBrowser() {
  if (has('--no-open')) return;
  const [cmd, a] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]]
    : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  spawn(cmd, a, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
}

const store = new Store({ memoryOnly: demo });
let scanner = null;
if (demo) fillDemo(store);
else {
  scanner = new Scanner(store);
  console.log('Looking for Claude and Gemini usage on this computer...');
  scanner.scan();
}

const server = createServer({ store, scanner, demo, port: PORT });
server.on('error', (e) => {
  if (e.code !== 'EADDRINUSE') throw e;
  // Already running? Then just show it.
  http.get(`${url}/api/ping`, (r) => {
    const running = r.headers['x-token-almanac'];
    if (running && running !== version) {
      console.error('A different copy of Token Almanac is still running, so you would see that one instead.\nClose its window, then start this one again.');
      process.exitCode = 1;
    } else if (running) { console.log(`Already running: ${url}`); openBrowser(); }
    else { console.error(`Another program is using port ${PORT}. Close it and try again.`); process.exitCode = 1; }
    r.resume();
  }).on('error', () => { console.error(`Port ${PORT} is busy.`); process.exitCode = 1; });
});
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Token Almanac is running: ${url}\nLeave this window open while you use it. Press Ctrl+C to stop.\n\nMade by Fyzur Rahman\nhttps://fyzurrahman.com\nhttps://github.com/Fyzur`);
  openBrowser();
  if (scanner) setInterval(() => scanner.scan(), 5000).unref();
});
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { store.save(); process.exit(0); });
