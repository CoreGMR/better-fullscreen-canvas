# Triple Canvas

A Spicetify extension for Spotify Desktop with three synchronized Canvas panels, artwork scenes, and fullscreen controls.
Or as i call it: Spotify Party Mode

Made with GPT6 Luna and Claude Opus 5.6

Example of triple-canvas + lyrics + cover mode:
<img width="1919" height="1079" alt="grafik" src="https://github.com/user-attachments/assets/fbe1ae35-838a-48b3-93ce-8ec05ceb4116" />


Example of cover + artist mode
<img width="1919" height="1078" alt="grafik" src="https://github.com/user-attachments/assets/b5a98ac8-1c84-4f4a-bf29-aa4f18eb3e1d" />


## Features

- Canvas rendering with an optional HD mode using the resolution and frame rate available from Spotify.
- Artwork fallback and optional artwork overlays. Canvas is preferred whenever available.
- Scrolling track information and optional synchronized lyrics.
- Big Lyrics replaces the regular lyrics panel when enabled and timed lyrics are available.
- Playback, volume, shuffle, repeat, and save controls.
- Grouped settings and automatic accent colors when artwork can be sampled.

## Requirements

- Spotify Desktop and a working Spicetify installation.
- Canvas enabled in Spotify for Canvas videos.
- Node.js 20 or later for local tests only.

See the [official Spicetify setup guide](https://spicetify.app/docs/getting-started).

## Installation
<img width="530" height="632" alt="grafik" src="https://github.com/user-attachments/assets/1d8d1203-3655-449b-9fd5-9d8d12243760" />


If you already installed Spicetify use the Spicetify Marketplace for a one click install:
Open **Marketplace**, click on **Extensions** search for **Triple Canvas**, click **load more** if nothing appears, and select **Install**. The manual setup below remains available.

Triple Canvas needs the Spotify desktop client and Spicetify. This project is independent of Spotify. Review the [Spotify terms](https://www.spotify.com/legal/end-user-agreement/) before using a modified client. Availability and compatibility can change after Spotify updates.

For the manual installation download the repository using **Code → Download ZIP** on GitHub and extract the entire archive, or clone it with Git. Open a terminal in the extracted project directory, where `src` and the setup scripts are visible.

### Windows

Open PowerShell as your normal user. The setup script offers to install Spotify and Spicetify through WinGet if they are missing, then installs Triple Canvas.

```powershell
.\setup-windows.ps1
```

If WinGet is missing, install **App Installer** from Microsoft or use the manual steps below. If PowerShell refuses to run the script, see the troubleshooting section. The standalone Spotify desktop installer is available from [Spotify](https://www.spotify.com/download/windows/). If the Microsoft Store edition causes problems, use the standalone edition and remove the Store edition yourself if needed.

### Linux Mint

Note: Once Spotify is installed from the APT package, you may need to grant write permissions before applying the addon (see https://spicetify.app/docs/getting-started)

```sh
sudo chmod a+wr /usr/share/spotify
sudo chmod a+wr /usr/share/spotify/Apps -R
```

Use the native APT Spotify package for this setup. Snap and Flatpak installations are not handled by the setup script. Open a terminal as your normal desktop user.

```sh
sh setup-linux.sh
```

For a read-only summary of the Linux installation, run

```sh
sh diagnose-linux.sh
```

The script offers to install `spotify-client` from your configured APT sources and downloads the official Spicetify installer if needed. If APT has no Spotify package, follow the **Debian / Ubuntu** instructions on [Spotify's Linux download page](https://www.spotify.com/download/linux/), then run the script again. The script does not add package sources or change system permissions. Spicetify may require additional setup for the system-installed client. See the [official Linux setup instructions](https://spicetify.app/docs/getting-started#linux-specific-setup).

### First sign-in and manual installation

1. Open Spotify, sign in, leave it open for at least 60 seconds, and close it completely.
2. Install Spicetify using its [official instructions](https://spicetify.app/docs/getting-started). On Windows, `winget install --id Spicetify.Spicetify --exact` is an option. On Linux, follow the official Linux installation instructions.
3. From the project directory, run the addon-only installer if you already have both programs.

```powershell
.\install.ps1
```

```sh
sh install.sh
```

4. Reopen Spotify and select **Triple Canvas** in the top bar. Enable Canvas in Spotify settings if videos are unavailable.

The addon installers back up an existing extension and reuse an existing Spicetify backup. The setup scripts require an interactive terminal and do not install Spotify credentials or sign in for you.

### Troubleshooting

- **Spotify preferences not found** — Open the desktop client, sign in, wait at least 60 seconds and close it. Check whether you installed the intended desktop edition.
- **Spicetify command not found** — Open a new terminal after installation. Check `spicetify --version` and the official setup guide.
- **Linux package not found** — Follow Spotify's Debian / Ubuntu instructions and retry. The script does not replace existing Snap or Flatpak installations.
- **Permission denied on Linux** — Follow the official Spicetify Linux setup for your installation type. Run Spicetify as your normal user, never with `sudo`.
- **PowerShell blocks the script** — Check your organization's script policy. After inspecting the scripts in a text editor, you can allow a single run with `powershell -ExecutionPolicy Bypass -File .\setup-windows.ps1` (or `.\install.ps1`). A policy set by your organization still applies.
- **Apply fails after a Spotify update** — Check Spicetify compatibility and its [update instructions](https://spicetify.app/docs/getting-started#updating). A compatible Spicetify release may be needed. Keep the error output when reporting an issue.
- **Addon missing** — Fully exit and reopen Spotify. Check `spicetify config extensions` for `triple-canvas.js` and rerun the addon installer if needed.

## Usage

Open Triple Canvas from the Spicetify top bar. Hover over the Now Playing badge or select its settings button to open the grouped controls. Press **L** to toggle lyrics, **Space** to play or pause, arrow keys to skip, and **Esc** to close.

**Prefer Canvas** shows artwork while Spotify has no playable Canvas, then fades in the video when frames arrive. It does not rotate away from a playing Canvas. **Current track artwork** and **Artwork for all tracks** explicitly select artwork. The Playback section reports the current state and media error numbers. Error 4 means the media source could not be played by the embedded player.

Lyrics availability is checked through Spotify when a track changes. Big Lyrics requires synchronized lines and is remembered: once enabled, tracks with timed lyrics open in Big Lyrics again, even after a track without lyrics. Spotify determines which images, videos, and lyrics are available.

## Known issues

- **Canvas half-loads after a Skip (Media error 4):** When skipping to a track quickly, Spotify sometimes mounts the Canvas panel but never delivers the video stream, so the view stays on artwork and the playback status shows **Media error 4** (source not supported). Letting the track play fully from the start is reliable. Triple Canvas detects the dead stream, re-requests the Canvas, nudges Spotify's Canvas control, and keeps retrying, but the underlying race is inside Spotify's Canvas delivery and cannot be fully fixed from the extension.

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

This project is independent of Spotify. Spotify and Spicetify may change their internal interfaces. Triple Canvas is available under the [MIT License](LICENSE).

See [Publication notes](PUBLICATION.md) for license options and release considerations.
