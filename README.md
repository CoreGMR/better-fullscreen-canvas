# Triple Canvas

A Spicetify extension for Spotify Desktop with three synchronized Canvas panels, artwork scenes, and fullscreen controls.

## Features

- Canvas rendering with an optional HD mode using the resolution and frame rate available from Spotify.
- Artwork, artist imagery, automatic scenes, and artwork overlays.
- Scrolling track information and optional synchronized lyrics.
- Big Lyrics alongside the regular lyrics panel when timed lyrics are available.
- Playback, volume, shuffle, repeat, and save controls.
- Grouped settings and automatic accent colors when artwork can be sampled.

## Requirements

- Spotify Desktop and a working Spicetify installation.
- Canvas enabled in Spotify for Canvas videos.
- Node.js 20 or later for local tests only.

See the [official Spicetify setup guide](https://spicetify.app/docs/getting-started).

## Installation

On Windows, run from the project directory

```powershell
.\install.ps1
```

On Linux or macOS

```sh
sh install.sh
```

The installer backs up an existing extension and reuses an existing Spicetify backup when available. Fully close and reopen Spotify after applying.

## Usage

Open Triple Canvas from the Spicetify top bar. Hover over the Now Playing badge or select its settings button to open the grouped controls. Press **T** to toggle scrolling text, **L** to toggle lyrics, **Space** to play or pause, arrow keys to skip, and **Esc** to close.

Lyrics availability is checked through Spotify when a track changes. Big Lyrics requires synchronized lines. Spotify determines which images, videos, and lyrics are available.

## Synchronization

On Windows, use the project copy or the installed extension as the source

```powershell
.\sync.ps1 -Direction ToSpotify
.\sync.ps1 -Direction ToRepo
```

The script backs up differing destination files. Git operations remain separate.

## Development

```sh
node --check src/triple-canvas.js
node tests/triple-canvas.test.cjs
```

Tests simulate Spotify and do not replace testing in the desktop client.

## Uninstall

```sh
spicetify config extensions triple-canvas.js-
spicetify -n apply
```

Restart Spotify afterward. An earlier extension file can be restored from its backup.

## Notes

This project is independent of Spotify. Spotify and Spicetify may change their internal interfaces. No license has been selected for public distribution.
