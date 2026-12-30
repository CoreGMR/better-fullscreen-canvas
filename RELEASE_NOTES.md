# Triple Canvas 1.2.0

## Changes

- Keep Canvas activation on the direct playback path; track changes no longer switch Spotify into its artist image view to fetch artwork.
- Split the scrolling track title and artist into separate labels. The artist name is smaller and uses a muted accent color.
- Keep the best available Spotify artist image source, capped at 4K when a source at or below that size is available.

## Testing

- `node --check src/triple-canvas.js`
- `node --test tests/triple-canvas.test.cjs` (19 tests passed)

Live playback should still be checked in Spotify after installation, especially across track skips.

# Triple Canvas 1.0.1

## Changes

- Removed timed Auto scenes rotation. Prefer Canvas now keeps playable video selected and uses artwork while waiting.
- Added a fade into Canvas, stalled-playback retries and a status display in the grouped settings.
- Simplified settings controls and removed their miniature icons.
- Included the supplied Linux installer and read-only Linux diagnostic script.

## Testing

Run the setup script from the extracted project directory. On Linux Mint use `sh setup-linux.sh`. If installation fails, run `sh diagnose-linux.sh` and retain the output. The installer does not automatically change system permissions.

Try several tracks with Canvas, including a track longer than a minute, a track without Canvas, pause/resume and skipping. Check the Playback status in settings if video does not start. Live Spotify playback and a fresh Linux Mint installation still need testing.

The project remains independent of Spotify and is distributed under the MIT License.
