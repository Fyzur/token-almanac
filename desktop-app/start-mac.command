#!/bin/sh
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null; then echo "Token Almanac needs Node.js. Get it from https://nodejs.org and run this again."; exit 1; fi
exec node index.js
