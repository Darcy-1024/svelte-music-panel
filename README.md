# Svelte Music Panel

English | [简体中文](./README.zh-CN.md)

[![CI](https://github.com/Darcy-1024/svelte-music-panel/actions/workflows/ci.yml/badge.svg)](https://github.com/Darcy-1024/svelte-music-panel/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-FF6B35)](https://darcy-1024.github.io/svelte-music-panel/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A Svelte 5 music player UI and a framework-independent TypeScript audio engine, extracted from [Darcy-1024/dcelysion-home](https://github.com/Darcy-1024/dcelysion-home).

👉 **[Try the Live Demo](https://darcy-1024.github.io/svelte-music-panel/)**

- Play, pause, seek, adjust volume and select tracks from the playlist.
- Cycle through list repeat, track repeat and shuffle. Volume and mode persist locally.
- Supports browser Media Session controls, background preloading and cover fallbacks.
- Two original synthesized demo tracks run without network requests or bundled audio files.

## What's new in v0.2.0

- **`dispose()` lifecycle cleanup** — releases the current audio element and any preloaded candidate, removes audio, document/network and Media Session listeners, clears subscribers, and resets the shared singleton so `getMusicPlayer()` can start fresh. Call it when the owning component unmounts.
- **Optional `MobileMusicBar` sub-component** — a compact floating mini-bar with play, next and dismiss controls that expands into a bottom sheet drawer containing `MusicPanel`. It shows automatically when playback starts and is exported from the library entry point.
- **Dynamic progress and volume bar fill** — the seek and volume range tracks fill up to the current value as playback advances and volume changes.
- **`npm test`** — runs the Node built-in test suite against the audio engine, and CI now executes it alongside `npm run check` and `npm run build`.

## Quick start

Use Node.js 20.19+ on the 20.x line, or 22.12+.

```sh
npm install
npm run dev
```

Run `npm run check` for Svelte and TypeScript diagnostics, `npm test` for the unit tests, or `npm run build` to build the demo.

## Use in a Svelte app

Bring `src/lib/` into your project and import from its `index.ts`. Create the engine in the browser, such as inside `onMount` in an SSR app. Use the same track list for the player and the panel. See [`src/App.svelte`](src/App.svelte) for the complete wiring.

| Component / prop | Type | Purpose |
| --- | --- | --- |
| `MusicPanel.tracks` | `Track[]` | Playlist. Each track has `id`, `name`, `artist`, `url`, `cover` and optional `lrc` metadata. Use unique IDs and an empty `cover` for the fallback. |
| `MusicPanel.player` | `MusicPlayer \| undefined` | Playback controls; may be undefined until initialized. |
| `MusicPanel.music` | `MusicState \| null` | Latest state from `player.subscribe`, or `null` before the player is ready. |
| `MusicPanel.showPlaylist` | `boolean` | Bindable playlist visibility; defaults to `false`. |
| `MusicPanel.musicLoading` / `musicError` | `boolean` / `string` | Optional player initialization status; distinct from track loading and errors. |
| `MusicPanel.onEnsurePlayer` | `() => void` | Optional retry handler for initialization errors. |
| `MobileMusicBar.player` / `tracks` | `MusicPlayer` / `Track[]` | Optional compact floating bar with a progress fill; opens a bottom drawer containing `MusicPanel`. |
| `MobileMusicBar.open` / `visible` | `boolean` / `boolean` | Bindable drawer open state and bar visibility. The bar appears automatically when playback starts. |
| `AlbumCover.src` / `alt` | `string?` / `string` | Optional image URL and required accessible description. |

| Engine API | Purpose |
| --- | --- |
| `createMusicPlayer(tracks, initialAudio?, options?)` | Create a player for a fixed playlist without requesting media. Optional `AudioLike` and `MusicPlayerOptions` adapt browser integrations. |
| `getMusicPlayer(tracks)` | Get the shared player. Only the first call supplies its playlist. |
| `subscribe(fn)` | Receive a snapshot immediately and on changes; returns an unsubscribe function. |
| `toggle()`, `previous()`, `next()`, `select(index)`, `retry()` | Playback commands. Playlist indices are zero-based. |
| `seek(seconds)`, `setVolume(volume)`, `cycleMode()` | Change position, volume (`0` to `1`) or playback mode. |
| `preloadFirstTrack()`, `suspendBackground()`, `resumeBackground()` | Start optional first-track preload or control background work. |
| `dispose()` | Release audio resources, listeners, subscriptions and Media Session handlers; subsequent calls are no-ops. |

Set CSS custom properties on a parent element to theme the panel: `--smp-surface`, `--smp-text`, `--smp-muted`, `--smp-border`, `--smp-subtle`, `--smp-accent`, `--smp-on-accent` and `--smp-cover-size`.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the Issue → Branch → PR → CI workflow.

## License

[MIT](LICENSE), copyright 2026 Darcy-1024.
