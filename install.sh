#!/bin/sh
set -eu

fail() { printf '%s\n' "$*" >&2; exit 1; }
project_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
[ -f "$project_dir/src/triple-canvas.js" ] || fail 'Extract the complete project first.'
if [ -x "$HOME/.spicetify/spicetify" ]; then
  PATH="$HOME/.spicetify:$PATH"
  export PATH
fi
command -v spicetify >/dev/null 2>&1 || fail 'Complete the official Spicetify installation first.'
[ "$(id -u)" -ne 0 ] || fail 'Run as your normal desktop user, without sudo.'
if command -v pgrep >/dev/null 2>&1 && pgrep -x spotify >/dev/null 2>&1; then
  fail 'Close Spotify completely before installing the extension.'
fi
config_file=$(spicetify -c)
if [ ! -f "$config_file" ]; then
  spicetify
  config_file=$(spicetify -c)
fi
[ -f "$config_file" ] || fail 'Spicetify configuration could not be created.'
extensions_dir=$(dirname -- "$config_file")/Extensions
mkdir -p "$extensions_dir"
target="$extensions_dir/triple-canvas.js"
if [ -f "$target" ] && ! cmp -s "$project_dir/src/triple-canvas.js" "$target"; then
  cp -p "$target" "$target.backup-$(date +%Y%m%d-%H%M%S)-$$"
fi
if [ "$project_dir/src/triple-canvas.js" != "$target" ]; then
  cp "$project_dir/src/triple-canvas.js" "$target"
fi
spicetify config extensions triple-canvas.js
if ! spicetify -n apply; then
  echo 'No usable Spicetify backup for this Spotify version. Creating one.'
  spicetify -n backup apply || fail 'Spicetify could not apply the changes. Try: spicetify restore backup apply'
fi
echo 'Done. Reopen Spotify and select Triple Canvas in the top bar.'
