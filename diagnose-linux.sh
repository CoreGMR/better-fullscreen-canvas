#!/bin/sh
# Read-only checks. Never print Spotify preferences or account information.
printf 'Spotify executable: '
command -v spotify || echo 'not found'
if command -v dpkg-query >/dev/null 2>&1; then
  printf 'Spotify APT package: '
  dpkg-query -W -f='${Status} ${Version}\n' spotify-client 2>/dev/null || echo 'not installed'
fi
if [ -x "$HOME/.spicetify/spicetify" ]; then
  PATH="$HOME/.spicetify:$PATH"
  export PATH
fi
if command -v spicetify >/dev/null 2>&1; then
  printf 'Spicetify version: '
  spicetify --version
  printf 'Spicetify configuration: '
  config_file=$(spicetify -c)
  if [ -f "$config_file" ]; then printf '%s (present)\n' "$config_file"; else printf '%s (missing)\n' "$config_file"; fi
else
  echo 'Spicetify: not found'
fi
if [ -f "${XDG_CONFIG_HOME:-$HOME/.config}/spotify/prefs" ]; then
  echo 'Spotify preferences: present'
else
  echo 'Spotify preferences: missing; sign in using the desktop client'
fi
if command -v pgrep >/dev/null 2>&1 && pgrep -x spotify >/dev/null 2>&1; then
  echo 'Spotify process: running'
else
  echo 'Spotify process: not detected'
fi
