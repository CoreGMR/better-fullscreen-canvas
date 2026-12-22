#!/bin/sh
set -eu

if ! command -v spicetify >/dev/null 2>&1; then
  echo "Spicetify fehlt. Bitte zuerst die offizielle Installation abschließen." >&2
  exit 1
fi

project_dir=$(CDPATH= cd "$(dirname "$0")" && pwd)
config_file=$(spicetify -c)
if [ ! -f "$config_file" ]; then
  echo "Spicetify-Konfiguration nicht gefunden: $config_file" >&2
  exit 1
fi
extensions_dir=$(dirname "$config_file")/Extensions
mkdir -p "$extensions_dir"
target="$extensions_dir/triple-canvas.js"
if [ -f "$target" ]; then
  cp -p "$target" "$target.backup-$(date +%Y%m%d-%H%M%S)-$$"
fi
cp "$project_dir/src/triple-canvas.js" "$target"
spicetify config extensions triple-canvas.js
if [ -f "$(dirname "$config_file")/Backup/xpui.spa" ]; then
  spicetify -n apply
else
  spicetify -n backup apply
fi
echo "Fertig. Spotify vollständig schließen und erneut öffnen."
