#!/bin/sh
# Token Almanac installer for Mac and Linux. Made by Fyzur Rahman, https://fyzurrahman.com
# Downloads the desktop version into your home folder, adds an icon, and opens it.
# It doesn't use sudo. Run it again any time to update. Your history is kept.
set -eu

have_node() {
  command -v node >/dev/null 2>&1 || return 1
  major=$(node -v | sed 's/^v//; s/\..*//')
  [ "$major" -ge 18 ] 2>/dev/null
}

main() {
  target="$HOME/TokenAlmanac"
  app="$target/desktop-app"
  source="${TOKEN_ALMANAC_ARCHIVE:-https://codeload.github.com/Fyzur/token-almanac/tar.gz/refs/heads/main}" # a local file, used by the tests
  system=$(uname -s)

  printf '\nToken Almanac\n'
  if ! have_node; then
    echo "It needs Node.js 18 or newer, a free program that runs it."
    if [ "$system" = Darwin ] && command -v brew >/dev/null 2>&1; then
      printf 'Install Node.js now with Homebrew? (y/n) '
      read -r answer </dev/tty || answer=n
      case "$answer" in [yY]*) brew install node ;; *) echo "Nothing was installed."; return 1 ;; esac
    fi
    if ! have_node; then
      echo "Get Node.js from https://nodejs.org, install it, open a new window and run this again."
      return 1
    fi
  fi

  temp=$(mktemp -d)
  trap 'rm -rf "$temp"' EXIT
  echo "Downloading..."
  if [ -f "$source" ]; then cp "$source" "$temp/download.tgz"; else curl -fsSL "$source" -o "$temp/download.tgz"; fi
  mkdir "$temp/files"
  tar -xzf "$temp/download.tgz" -C "$temp/files" --strip-components=1
  [ -f "$temp/files/desktop-app/index.js" ] || { echo "The download is not complete. Please try again."; return 1; }
  mkdir -p "$app"
  cp -R "$temp/files/desktop-app/." "$app/"
  rm -f "$app/start-mac.command" # came with 1.0.3, and Macs block it
  cp "$temp/files/LICENSE" "$temp/files/PRIVACY.md" "$temp/files/THIRD_PARTY_NOTICES.md" "$target/"

  if [ "$system" = Darwin ]; then
    icon="$HOME/Desktop/Token Almanac.command"
    mkdir -p "$HOME/Desktop"
    printf '#!/bin/sh\nPATH="$PATH:/usr/local/bin:/opt/homebrew/bin"\ncd "$HOME/TokenAlmanac/desktop-app" && exec node index.js\n' > "$icon"
    chmod +x "$icon"
    where="with the Token Almanac icon on your desktop"
  else
    icon="$HOME/.local/share/applications/token-almanac.desktop"
    mkdir -p "$HOME/.local/share/applications"
    printf '[Desktop Entry]\nType=Application\nName=Token Almanac\nComment=See how much you use Claude and Gemini\nExec="%s" "%s"\nIcon=%s\nTerminal=true\nCategories=Utility;\n' "$(command -v node)" "$app/index.js" "$app/public/icon.svg" > "$icon"
    where="from your apps menu, under Token Almanac"
  fi

  echo "Installed. Open it any time $where."
  echo ""
  echo "To count website chats too, add the extension once:"
  echo "  1. In Chrome, open chrome://extensions and turn on Developer mode."
  echo "  2. Press Load unpacked and choose this folder:"
  echo "     $app/extension"
  echo "  3. Refresh your Claude and Gemini tabs."
  [ -z "${TOKEN_ALMANAC_NO_START:-}" ] || return 0
  if [ "$system" = Darwin ]; then open "$icon"; else rm -rf "$temp"; echo ""; exec node "$app/index.js"; fi
}

main
