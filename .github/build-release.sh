#!/usr/bin/env bash
# Builds the files people download from a release, into out/. Stops if anything doesn't match.
set -euo pipefail
cd "$(dirname "$0")/.."
version() { sed -n 's/^ *"version": *"\([0-9]*\.[0-9]*\.[0-9]*\)".*/\1/p' "$1"; }
v=$(version browser-extension/manifest.json)
[ -n "$v" ] || { echo "No version in browser-extension/manifest.json"; exit 1; }
for f in desktop-app/package.json desktop-app/extension/manifest.json; do
  [ "$(version "$f")" = "$v" ] || { echo "$f is not version $v"; exit 1; }
done
notes=$(awk -v h="## $v" '$0==h||index($0,h" ")==1{on=1;next} /^## /{on=0} on' CHANGELOG.md)
[ -n "${notes//[[:space:]]/}" ] || { echo "CHANGELOG.md has no section for $v"; exit 1; }

rm -rf out && mkdir out
extra=(LICENSE PRIVACY.md THIRD_PARTY_NOTICES.md)
git archive --format=zip --prefix=token-almanac/ -o out/token-almanac-browser.zip HEAD browser-extension "${extra[@]}"
git archive --format=zip --prefix=token-almanac/ -o out/token-almanac-desktop.zip HEAD desktop-app "${extra[@]}"
(cd out && sha256sum ./*.zip | sed 's# \./# #' > SHA256SUMS.txt)
{
  cat <<EOF
Not sure which one? Choose the browser version.

| Download | For |
| --- | --- |
| **token-almanac-browser.zip** | Chatting on the Claude and Gemini websites, in Chrome, Edge or Brave |
| **token-almanac-desktop.zip** | Claude Code and Gemini CLI, on Windows, Mac or Linux. Needs the free Node.js |

**Want the desktop version on a Mac?** Skip its download and use the [one command](https://github.com/Fyzur/token-almanac/tree/main/desktop-app#install-it-with-one-command). It avoids the "Apple could not verify" warning.

Unzip it, then follow the [browser steps](https://github.com/Fyzur/token-almanac/tree/main/browser-extension#readme) or the [desktop steps](https://github.com/Fyzur/token-almanac/tree/main/desktop-app#readme). The two "Source code" files are the whole project, and most people don't need them.

## What's new
$notes

## Check your download
\`SHA256SUMS.txt\` lists a fingerprint for each ZIP, so you can make sure yours wasn't changed.

Free under the MIT license. Made by [Fyzur Rahman](https://fyzurrahman.com). Not affiliated with Anthropic or Google.
EOF
} > out/notes.md
[ -z "${GITHUB_OUTPUT:-}" ] || echo "version=$v" >> "$GITHUB_OUTPUT"
echo "Built version $v"; ls -l out
