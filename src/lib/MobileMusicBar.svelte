<script lang="ts">
  import AlbumCover from './AlbumCover.svelte';
  import Icon from './Icon.svelte';
  import MusicPanel from './MusicPanel.svelte';
  import type { MusicPlayer, MusicState, Track } from './music';

  let {
    player,
    tracks = [],
    open = $bindable(false),
    visible = $bindable(false),
  }: {
    player: MusicPlayer;
    tracks?: Track[];
    open?: boolean;
    visible?: boolean;
  } = $props();

  let music = $state<MusicState | null>(null);
  let sheet = $state<HTMLDialogElement>();
  const id = $props.id();
  const track = $derived(music?.track ?? tracks[0]);
  const progress = $derived(music && music.duration > 0
    ? Math.max(0, Math.min(100, music.currentTime / music.duration * 100)) : 0);

  $effect(() => {
    let wasPlaying = false;
    return player.subscribe(state => {
      if (state.playing && !wasPlaying) visible = true;
      wasPlaying = state.playing;
      music = state;
    });
  });

  $effect(() => {
    if (open) {
      visible = true;
      if (sheet && !sheet.open) sheet.showModal();
    } else if (sheet?.open) sheet.close();
  });

  function dismiss() {
    open = false;
    visible = false;
  }
</script>

{#if visible}
  <section class="mini-bar" aria-label="迷你音乐播放器">
    <button class="track-info" type="button" onclick={() => { open = true; }}
      aria-label="展开音乐播放器" aria-haspopup="dialog" aria-expanded={open} aria-controls={id}>
      <span class="cover" class:playing={music?.playing}>
        <AlbumCover src={track?.cover} alt={track ? `${track.name} 封面` : '专辑封面'} />
      </span>
      <span class="track-meta">
        <strong>{track?.name ?? '暂无歌曲'}</strong>
        <small>{track?.artist}</small>
      </span>
    </button>
    <button class="control play" type="button" onclick={() => player.toggle()}
      disabled={!track} aria-busy={music?.loading} aria-label={music?.playing || music?.loading ? '暂停' : '播放'}>
      <Icon name={music?.playing || music?.loading ? 'pause' : 'play'} size={22} />
    </button>
    <button class="control" type="button" disabled={!track} onclick={() => player.next()} aria-label="下一首">
      <Icon name="next" size={20} />
    </button>
    <button class="control dismiss" type="button" onclick={dismiss} aria-label="关闭迷你播放器">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
    </button>
    <div class="progress" aria-hidden="true"><span style:width={`${progress}%`}></span></div>
  </section>
{/if}

<dialog bind:this={sheet} {id} aria-label="音乐播放器"
  oncancel={(event) => { event.preventDefault(); open = false; }}
  onclose={() => { if (!sheet?.open) open = false; }}
  onclick={(event) => { if (event.target === sheet) open = false; }}>
  <div class="sheet-content">
    <div class="sheet-heading">
      <strong>音乐播放器</strong>
      <button class="control" type="button" onclick={() => { open = false; }} aria-label="收起音乐播放器">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
      </button>
    </div>
    <MusicPanel {player} {tracks} {music} />
  </div>
</dialog>

<style>
  .mini-bar, dialog {
    box-sizing: border-box;
    background: var(--smp-surface, #fff);
    color: var(--smp-text, #17241f);
    font: 0.875rem/1.45 system-ui, sans-serif;
    border: 1px solid var(--smp-border, #d6dcd9);
  }
  .mini-bar {
    position: fixed;
    z-index: 10;
    bottom: calc(0.75rem + env(safe-area-inset-bottom, 0px));
    left: 50%;
    transform: translateX(-50%);
    width: min(30rem, calc(100% - 1.5rem));
    display: flex;
    align-items: center;
    gap: 0.125rem;
    padding: 0.375rem 0.5rem 0.5rem;
    border-radius: 2rem;
    overflow: hidden;
    box-shadow: 0 4px 24px #0002;
  }
  button { font: inherit; color: inherit; cursor: pointer; border: 0; background: transparent; }
  button:disabled { opacity: 0.5; cursor: default; }
  button:focus-visible { outline: 2px solid var(--smp-accent, #176445); outline-offset: -2px; }
  .track-info {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 0.5rem;
    min-width: 0;
    padding: 0.125rem;
    text-align: left;
    border-radius: 1.5rem;
  }
  .cover {
    --smp-cover-size: 2.5rem;
    flex: none;
    overflow: hidden;
    border-radius: 50%;
    animation: spin 12s linear infinite paused;
  }
  .cover.playing { animation-play-state: running; }
  .cover :global(.cover-fallback span) { display: none; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { .cover { animation: none; } }
  .track-meta { min-width: 0; }
  .track-meta strong, .track-meta small { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .track-meta small, .dismiss { color: var(--smp-muted, #4d5c55); }
  .control { flex: none; display: grid; place-items: center; width: 2.75rem; height: 2.75rem; padding: 0; border-radius: 50%; }
  .control:not(:disabled):hover { background: var(--smp-subtle, #edf3ef); }
  .play { background: var(--smp-accent, #176445); color: var(--smp-on-accent, #fff); }
  .play:not(:disabled):hover { background: var(--smp-accent, #176445); opacity: 0.9; }
  .progress { position: absolute; inset: auto 0 0; height: 3px; background: var(--smp-border, #d6dcd9); }
  .progress span { display: block; height: 100%; background: var(--smp-accent, #176445); }
  dialog {
    inset: auto 0 0;
    width: min(100%, 30rem);
    max-width: 100%;
    max-height: 90dvh;
    margin: 0 auto;
    padding: 0;
    border-radius: 1.25rem 1.25rem 0 0;
    overflow-y: auto;
  }
  dialog::backdrop { background: #0006; }
  .sheet-content { padding: 0.75rem 1rem calc(1rem + env(safe-area-inset-bottom, 0px)); }
  .sheet-heading { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.5rem; }
</style>
