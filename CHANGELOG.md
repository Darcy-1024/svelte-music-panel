# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2026-12-18

### Added

- `dispose()` on `MusicPlayer` to release the current audio and preloaded candidate, unbind audio, environment and Media Session listeners, clear subscribers, and reset the shared singleton.
- Optional `MobileMusicBar` component: a compact floating mini-bar that opens a bottom drawer containing `MusicPanel`.
- Dynamic fill for the playback progress and volume range inputs.
- Unit test suite run with `npm test`, covering the audio engine lifecycle and playback behavior.
- Simplified Chinese README (`README.zh-CN.md`) with a language switcher.

### Changed

- CI now runs `npm test` after `npm run check` and before `npm run build`.
- Bumped package version to `0.2.0`.

## [0.1.0]

### Added

- Initial release extracted from `dcelysion-home`: `MusicPanel`, `AlbumCover` and the standalone TypeScript audio engine.
- Play, pause, seek, volume, track selection, list/one/random playback modes, local preference persistence, Media Session controls, background preloading and cover fallbacks.
- Synthesized demo tracks, Vite demo app, GitHub Pages deployment and CI check/build workflow.
