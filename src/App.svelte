<script lang="ts">
  import { onDestroy } from 'svelte';
  import { createMusicPlayer, MobileMusicBar, MusicPanel, type MusicState, type Track } from './lib';

  function demoAudio(notes: number[], noteLength: number): string {
    const rate = 12000;
    const samplesPerNote = Math.round(noteLength * rate);
    const bytes = notes.length * samplesPerNote * 2;
    const wav = new DataView(new ArrayBuffer(44 + bytes));

    // Mono 16-bit PCM WAV. Each synthesized note fades in and out.
    wav.setUint32(0, 0x52494646);
    wav.setUint32(4, 36 + bytes, true);
    wav.setUint32(8, 0x57415645);
    wav.setUint32(12, 0x666d7420);
    wav.setUint32(16, 16, true);
    wav.setUint16(20, 1, true);
    wav.setUint16(22, 1, true);
    wav.setUint32(24, rate, true);
    wav.setUint32(28, rate * 2, true);
    wav.setUint16(32, 2, true);
    wav.setUint16(34, 16, true);
    wav.setUint32(36, 0x64617461);
    wav.setUint32(40, bytes, true);

    for (const [index, frequency] of notes.entries()) {
      for (let sample = 0; sample < samplesPerNote; sample++) {
        const time = sample / rate;
        const envelope = Math.min(1, time / 0.025, (noteLength - time) / 0.15) * Math.exp(-2 * time);
        const phase = 2 * Math.PI * frequency * time;
        const value = (Math.sin(phase) + 0.2 * Math.sin(2 * phase)) * envelope;
        wav.setInt16(44 + (index * samplesPerNote + sample) * 2, value * 6500, true);
      }
    }

    return URL.createObjectURL(new Blob([wav.buffer], { type: 'audio/wav' }));
  }

  const tracks: Track[] = [
    { id: 'first-light', name: 'First Light', artist: 'Synthesized demo',
      url: demoAudio([262, 330, 392, 523, 440, 392, 330, 262], 1), cover: '' },
    { id: 'still-water', name: 'Still Water', artist: 'Synthesized demo',
      url: demoAudio([220, 330, 349, 440, 392, 330, 294, 220], 1.25), cover: '' },
  ];

  const player = createMusicPlayer(tracks);
  let music = $state<MusicState | null>(null);
  let showMobileBar = $state(true);
  $effect(() => player.subscribe((state) => { music = state; }));
  onDestroy(() => {
    player.dispose();
    for (const track of tracks) URL.revokeObjectURL(track.url);
  });
</script>

<main>
  <h1>Svelte Music Panel</h1>
  <MusicPanel {tracks} {player} {music} showPlaylist />
  <label class="preview-toggle"><input type="checkbox" bind:checked={showMobileBar} /> Show mobile mini-bar</label>
</main>
{#if showMobileBar}
  <MobileMusicBar {tracks} {player} visible />
{/if}

<style>
  :global(body) {
    margin: 0;
    background: #f4f6f5;
    color: #17241f;
    font: 1rem/1.45 system-ui, sans-serif;
  }
  main { max-width: 30rem; margin: 2.5rem auto; padding: 0 1rem 5rem; }
  h1 { margin: 0 0 1rem; font-size: 1.5rem; }
  .preview-toggle { display: flex; align-items: center; gap: 0.5rem; margin-top: 1rem; font-size: 0.875rem; }
  .preview-toggle input { accent-color: #176445; }
</style>
