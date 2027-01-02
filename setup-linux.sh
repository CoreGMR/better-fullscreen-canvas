#!/bin/sh
set -eu

project_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
fail() { printf '%s\n' "$*" >&2; exit 1; }
confirm() {
  printf '%s [y/N] ' "$1"
  read -r answer || exit 1
  case "$answer" in y|Y|yes|YES) return 0 ;; *) return 1 ;; esac
}

[ "$(id -u)" -ne 0 ] || fail 'Run as your normal desktop user, without sudo.'
command -v apt-get >/dev/null 2>&1 || fail 'This setup targets Linux Mint and other APT-based systems.'
[ -f "$project_dir/src/triple-canvas.js" ] || fail 'Extract the complete project first.'

if [ ! -x /usr/share/spotify/spotify ]; then
  candidate=$(LC_ALL=C apt-cache policy spotify-client 2>/dev/null | sed -n 's/^[[:space:]]*Candidate: //p')
  if [ -z "$candidate" ] || [ "$candidate" = '(none)' ]; then
    fail 'Spotify APT package unavailable. Follow the Debian / Ubuntu instructions at https://www.spotify.com/download/linux/ then run this script again.'
  fi
  confirm 'Install Spotify from the configured APT sources?' || fail 'Installation cancelled.'
  sudo apt-get install spotify-client
fi

if [ -x "$HOME/.spicetify/spicetify" ]; then
  PATH="$HOME/.spicetify:$PATH"
  export PATH
fi
if ! command -v spicetify >/dev/null 2>&1; then
  command -v curl >/dev/null 2>&1 || fail 'Install curl first: sudo apt-get install curl'
  confirm 'Download and run the official Spicetify installer?' || fail 'Installation cancelled.'
  installer=$(mktemp)
  trap 'rm -f "$installer"' EXIT
  curl -fsSL https://raw.githubusercontent.com/spicetify/cli/main/install.sh -o "$installer"
  # The optional Marketplace step of the installer fails until Spotify has been set up once.
  sh "$installer" || printf '%s\n' 'The Spicetify installer reported an error. Checking the installation.' >&2
  PATH="$HOME/.spicetify:$PATH"
  export PATH
fi
command -v spicetify >/dev/null 2>&1 || fail 'Spicetify not found. Open a new terminal and run this script again.'

prefs="${XDG_CONFIG_HOME:-$HOME/.config}/spotify/prefs"
if [ ! -f "$prefs" ]; then
  printf '%s\n' 'Open Spotify, sign in, leave it open for at least 60 seconds, then close it completely.'
  printf 'Press Enter when ready: '
  read -r ready || exit 1
  [ -f "$prefs" ] || fail 'Spotify preferences not found. Finish the first sign-in and retry.'
fi
confirm 'Close Spotify completely, then apply Triple Canvas now?' || fail 'Apply cancelled.'
if command -v pgrep >/dev/null 2>&1 && pgrep -x spotify >/dev/null 2>&1; then
  fail 'Spotify is still running. Close it completely and retry.'
fi
sh "$project_dir/install.sh"
