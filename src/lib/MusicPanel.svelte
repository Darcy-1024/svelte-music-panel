<script lang="ts">
  import AlbumCover from './AlbumCover.svelte';
  import Icon from './Icon.svelte';
  import type { MusicPlayer, MusicState, Track } from './music';

  let {
    tracks,
    player,
    music,
    musicLoading = false,
    musicError = '',
    showPlaylist = $bindable(false),
    onEnsurePlayer,
  }: {
    tracks: Track[];
    player: MusicPlayer | undefined;
    music: MusicState | null;
    musicLoading?: boolean;
    musicError?: string;
    showPlaylist?: boolean;
    onEnsurePlayer?: () => void;
  } = $props();

  let seeking = $state(false);
  let seekPreview = $state(0);
  const id = $props.id();

  const track = $derived(music?.track ?? tracks[0]);
  const modeLabel = $derived(music?.mode === 'one' ? '单曲循环' : music?.mode === 'random' ? '随机播放' : '列表循环');
  const duration = $derived(music?.duration ?? 0);
  const displayedTime = $derived(seeking ? seekPreview : (music?.currentTime ?? 0));
  const progressPercent = $derived(duration > 0 ? Math.max(0, Math.min(100, displayedTime / duration * 100)) : 0);
  const volumePercent = $derived(Math.max(0, Math.min(100, (music?.volume ?? 0.7) * 100)));

  $effect(() => {
    const _trackId = track?.id;
    seeking = false;
  });

  function formatTime(seconds: number) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  }

  function handleSeekInput(event: Event & { currentTarget: HTMLInputElement }) {
    seeking = true;
    seekPreview = Number(event.currentTarget.value);
  }

  function handleSeekCommit(event: Event & { currentTarget: HTMLInputElement }) {
    const targetTime = Number(event.currentTarget.value);
    seeking = false;
    player?.seek(targetTime);
  }
</script>

<section class="music-panel" aria-label="音乐播放器">
<div class="now-playing">
  {#key track?.cover}
    <AlbumCover src={track?.cover} alt={track ? `${track.name} 封面` : '专辑封面'} />
  {/key}
  <div class="track-meta">
    <span class="track-status">
      {music?.loading ? '加载中' : music?.playing ? '正在播放' : '等待播放'}
    </span>
    <h3>{track?.name ?? '暂无歌曲'}</h3>
    <p>{track?.artist}</p>
  </div>
</div>

{#if musicLoading}
  <div class="notice" role="status">播放器加载中</div>
{/if}
{#if musicError}
  <div class="notice" role="status">
    {musicError}
    {#if onEnsurePlayer}<button type="button" onclick={onEnsurePlayer}>重试</button>{/if}
  </div>
{/if}
{#if music?.error}
  <div class="notice" role="status">
    {music.error}
    <button type="button" onclick={() => player?.retry()}>重试</button>
  </div>
{/if}

<div class="progress-control">
  <input
    aria-label="播放进度"
    type="range"
    min="0"
    max={duration || 1}
    step="0.1"
    value={displayedTime}
    style:--range-progress={`${progressPercent}%`}
    disabled={!duration}
    oninput={handleSeekInput}
    onchange={handleSeekCommit}
  />
  <div class="time-labels">
    <span>{formatTime(displayedTime)}</span>
    <span>{formatTime(duration)}</span>
  </div>
</div>

<div class="playback-controls">
  <button
    class="icon-button mode-button"
    type="button"
    disabled={!player}
    aria-busy={musicLoading}
    onclick={() => player?.cycleMode()}
    aria-label={`播放模式：${modeLabel}，点击切换`}
    title={modeLabel}
  >
    <Icon name={music?.mode === 'random' ? 'shuffle' : 'repeat'} size={19} />
    {#if music?.mode === 'one'}<span class="single-badge">1</span>{/if}
  </button>
  <button class="icon-button" type="button" disabled={!player} aria-busy={musicLoading} onclick={() => player?.previous()} aria-label="上一首">
    <Icon name="previous" size={22} />
  </button>
  <button
    class="play-button"
    type="button"
    disabled={!player}
    aria-busy={musicLoading || music?.loading}
    onclick={() => player?.toggle()}
    aria-label={music?.playing ? '暂停' : '播放'}
  >
    <Icon name={music?.playing ? 'pause' : 'play'} size={27} />
  </button>
  <button class="icon-button" type="button" disabled={!player} aria-busy={musicLoading} onclick={() => player?.next()} aria-label="下一首">
    <Icon name="next" size={22} />
  </button>
  <button
    class="icon-button"
    type="button"
    class:active-control={showPlaylist}
    onclick={() => { showPlaylist = !showPlaylist; }}
    aria-label="歌单"
    aria-expanded={showPlaylist}
    aria-controls={showPlaylist ? `${id}-playlist` : undefined}
    title="歌单"
  >
    <Icon name="list" size={20} />
  </button>
</div>

<div class="volume-control">
  <Icon name="volume" size={16} />
  <input
    aria-label="音量"
    disabled={!player}
    type="range"
    min="0"
    max="1"
    step="0.01"
    value={music?.volume ?? 0.7}
    style:--range-progress={`${volumePercent}%`}
    oninput={(event) => player?.setVolume(Number(event.currentTarget.value))}
  />
  <span>{Math.round(volumePercent)}%</span>
</div>

{#if showPlaylist}
  <div class="playlist" id={`${id}-playlist`}>
    <div class="playlist-heading">
      <span>我的歌单</span>
      <span>{tracks.length} 首</span>
    </div>
    <ol>
    {#each tracks as item, index (item.id)}
      <li>
      <button
        class="playlist-track"
        type="button"
        class:selected={music?.index === index}
        disabled={!player}
        aria-busy={musicLoading}
        onclick={() => player?.select(index)}
        aria-label={`播放 ${item.name}`}
        aria-current={music?.index === index ? 'true' : undefined}
      >
        <span class="track-number">{String(index + 1).padStart(2, '0')}</span>
        <span>
          <strong>{item.name}</strong>
          <small>{item.artist}</small>
        </span>
        {#if music?.index === index}<Icon name="music" size={15} />{/if}
      </button>
      </li>
    {/each}
    </ol>
  </div>
{/if}

</section>

<style>
  .music-panel {
    display: grid;
    gap: 1rem;
    min-width: 0;
    padding: 1rem;
    border: 1px solid var(--smp-border, #d6dcd9);
    border-radius: 8px;
    background: var(--smp-surface, #fff);
    color: var(--smp-text, #17241f);
    font: 0.875rem/1.45 system-ui, sans-serif;
    overflow-wrap: anywhere;
  }

  .now-playing, .volume-control, .playback-controls, .time-labels, .playlist-heading {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .track-meta { min-width: 0; }
  .track-meta h3 { margin: 0.25rem 0; font-size: 1.125rem; }
  .track-meta p { margin: 0; }
  .track-status, .track-meta p, .time-labels, .volume-control, .playlist-heading, small {
    color: var(--smp-muted, #4d5c55);
  }
  .track-status, .time-labels, .volume-control, .playlist-heading { font-size: 0.75rem; }
  .time-labels, .playlist-heading { justify-content: space-between; }
  .time-labels, .volume-control, .track-number { font-variant-numeric: tabular-nums; }
  .volume-control > span { min-width: 4ch; text-align: right; }
  input { display: block; width: 100%; min-width: 0; margin: 0; accent-color: var(--smp-accent, #176445); }
  input[type='range'] {
    appearance: none;
    height: 1.5rem;
    background: transparent;
    cursor: pointer;
    --range-track: linear-gradient(to right, var(--smp-accent, #176445) var(--range-progress, 0%), var(--smp-border, #d6dcd9) var(--range-progress, 0%));
  }
  input[type='range']::-webkit-slider-runnable-track { height: 0.375rem; border-radius: 1rem; background: var(--range-track); }
  input[type='range']::-moz-range-track { height: 0.375rem; border-radius: 1rem; background: var(--range-track); }
  input[type='range']::-webkit-slider-thumb {
    appearance: none;
    width: 0.875rem;
    height: 0.875rem;
    margin-top: -0.25rem;
    border: 0;
    border-radius: 50%;
    background: var(--smp-accent, #176445);
  }
  input[type='range']::-moz-range-thumb { width: 0.875rem; height: 0.875rem; border: 0; border-radius: 50%; background: var(--smp-accent, #176445); }
  input[type='range']:disabled { opacity: 0.5; cursor: default; }
  @media (forced-colors: active) {
    input[type='range'] { appearance: auto; }
  }

  .playback-controls { justify-content: center; gap: clamp(0.125rem, 3%, 0.75rem); }
  button { font: inherit; color: inherit; cursor: pointer; }
  button:disabled { opacity: 0.5; cursor: default; }
  :is(button, input):focus-visible { outline: 2px solid var(--smp-accent, #176445); outline-offset: 2px; }
  .icon-button, .play-button {
    display: grid;
    place-items: center;
    flex: 0 1 2.5rem;
    height: 2.5rem;
    min-width: 0;
    padding: 0;
    border: 0;
    border-radius: 6px;
    background: transparent;
  }
  .play-button {
    flex-basis: 3rem;
    height: 3rem;
    background: var(--smp-accent, #176445);
    color: var(--smp-on-accent, #fff);
  }
  .icon-button:not(:disabled):hover, .active-control, .playlist-track:not(:disabled):hover, .selected {
    background: var(--smp-subtle, #edf3ef);
  }
  .mode-button { position: relative; }
  .single-badge { position: absolute; top: 0; right: 0.125rem; font-size: 0.625rem; font-weight: 700; }
  .notice { padding: 0.5rem; border-inline-start: 2px solid var(--smp-accent, #176445); }
  .notice button { background: none; border: 0; text-decoration: underline; }

  .playlist { border-top: 1px solid var(--smp-border, #d6dcd9); padding-top: 0.75rem; }
  .playlist ol { margin: 0.5rem 0 0; padding: 0; list-style: none; }
  .playlist-track {
    display: grid;
    grid-template-columns: 2ch minmax(0, 1fr) 1rem;
    align-items: center;
    gap: 0.75rem;
    width: 100%;
    padding: 0.5rem;
    border: 0;
    border-radius: 6px;
    background: transparent;
    text-align: left;
  }
  .playlist-track small { display: block; }
</style>
