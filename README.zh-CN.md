# Svelte Music Panel

[English](./README.md) | 简体中文

[![CI](https://github.com/Darcy-1024/svelte-music-panel/actions/workflows/ci.yml/badge.svg)](https://github.com/Darcy-1024/svelte-music-panel/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-FF6B35)](https://darcy-1024.github.io/svelte-music-panel/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

基于 Svelte 5 的音乐播放器 UI 与框架无关的 TypeScript 音频引擎，提取自 [Darcy-1024/dcelysion-home](https://github.com/Darcy-1024/dcelysion-home)。

👉 **[在线演示](https://darcy-1024.github.io/svelte-music-panel/)**

- 支持播放、暂停、拖动进度、调节音量以及从歌单选择曲目。
- 支持列表循环、单曲循环与随机播放；音量和播放模式会保存在本地。
- 支持浏览器 Media Session 控制、后台预加载与封面回退。
- 内置两首原创合成演示曲目，无需网络请求或打包音频文件。

## v0.2.0 新增内容

- **`dispose()` 生命周期清理** — 释放当前音频元素和预加载的候选项，移除音频、页面/网络及 Media Session 事件监听，清空订阅者，并重置共享单例，使 `getMusicPlayer()` 可以重新创建实例。适合在宿主组件卸载时调用。
- **可选的 `MobileMusicBar` 子组件** — 紧凑的悬浮迷你播放条，包含播放、下一首和关闭按钮，可展开为包含 `MusicPanel` 的底部抽屉；开始播放时自动显示，并从库入口导出。
- **动态进度条与音量条填充** — 播放进度和音量滑块轨道会随当前值动态填充。
- **`npm test`** — 使用 Node 内置测试运行器执行音频引擎单元测试，CI 会在 `npm run check` 和 `npm run build` 之外一并运行。

## 快速开始

使用 20.x 系列的 Node.js 20.19+，或 22.12+。

```sh
npm install
npm run dev
```

运行 `npm run check` 进行 Svelte 和 TypeScript 检查，运行 `npm test` 执行单元测试，或运行 `npm run build` 构建演示。

## 在 Svelte 应用中使用

将 `src/lib/` 引入你的项目，并从其 `index.ts` 导入。请在浏览器环境中创建引擎（例如 SSR 应用中的 `onMount` 内），并为播放器和面板传入同一份曲目列表。完整接入方式见 [`src/App.svelte`](src/App.svelte)。

| 组件 / 属性 | 类型 | 用途 |
| --- | --- | --- |
| `MusicPanel.tracks` | `Track[]` | 歌单。每首曲目包含 `id`、`name`、`artist`、`url`、`cover`，可选 `lrc`。请使用唯一 ID，并将 `cover` 设为空字符串以使用回退封面。 |
| `MusicPanel.player` | `MusicPlayer \| undefined` | 播放控制；初始化完成前可为 `undefined`。 |
| `MusicPanel.music` | `MusicState \| null` | 来自 `player.subscribe` 的最新状态；播放器就绪前为 `null`。 |
| `MusicPanel.showPlaylist` | `boolean` | 可绑定的歌单显示状态，默认为 `false`。 |
| `MusicPanel.musicLoading` / `musicError` | `boolean` / `string` | 可选的播放器初始化状态，与曲目加载和播放错误区分。 |
| `MusicPanel.onEnsurePlayer` | `() => void` | 可选的初始化失败重试回调。 |
| `MobileMusicBar.player` / `tracks` | `MusicPlayer` / `Track[]` | 可选的悬浮迷你播放条，带进度填充；点击可展开包含 `MusicPanel` 的底部抽屉。 |
| `MobileMusicBar.open` / `visible` | `boolean` / `boolean` | 可绑定的抽屉展开状态与播放条可见状态；开始播放时自动显示。 |
| `AlbumCover.src` / `alt` | `string?` / `string` | 可选图片地址和必需的无障碍描述。 |

| 引擎 API | 用途 |
| --- | --- |
| `createMusicPlayer(tracks, initialAudio?, options?)` | 为固定歌单创建播放器，创建时不请求媒体资源。可通过 `AudioLike` 和 `MusicPlayerOptions` 适配浏览器集成。 |
| `getMusicPlayer(tracks)` | 获取共享播放器，仅首次调用会提供歌单。 |
| `subscribe(fn)` | 立即收到状态快照并在变化时收到通知，返回取消订阅函数。 |
| `toggle()`, `previous()`, `next()`, `select(index)`, `retry()` | 播放控制命令，歌单索引从 0 开始。 |
| `seek(seconds)`, `setVolume(volume)`, `cycleMode()` | 修改播放位置、音量（`0` 到 `1`）或播放模式。 |
| `preloadFirstTrack()`, `suspendBackground()`, `resumeBackground()` | 启动可选的首曲预加载或控制后台工作。 |
| `dispose()` | 释放音频资源、监听器、订阅和 Media Session 处理器；重复调用无副作用。 |

可在父元素上设置 CSS 自定义属性进行主题定制：`--smp-surface`、`--smp-text`、`--smp-muted`、`--smp-border`、`--smp-subtle`、`--smp-accent`、`--smp-on-accent` 和 `--smp-cover-size`。

## 贡献

Issue → 分支 → PR → CI 的工作流程请参阅 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 许可证

[MIT](LICENSE)，版权所有 2026 Darcy-1024。
