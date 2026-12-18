// Node's built-in test modules are available at runtime; this browser project
// does not depend on @types/node.
// @ts-ignore
import { test } from 'node:test';
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore -- Node's TypeScript runner requires the extension.
import { createMusicPlayer, getMusicPlayer } from './music.ts';
import type { AudioLike, MediaSessionLike, Track } from './music';

class TrackedTarget extends EventTarget {
  listeners = new Map<string, Set<EventListenerOrEventListenerObject>>();

  override addEventListener(type: string, listener: EventListenerOrEventListenerObject | null, options?: boolean | AddEventListenerOptions) {
    if (listener) {
      if (!this.listeners.has(type)) this.listeners.set(type, new Set());
      this.listeners.get(type)?.add(listener);
    }
    super.addEventListener(type, listener, options);
  }

  override removeEventListener(type: string, listener: EventListenerOrEventListenerObject | null, options?: boolean | EventListenerOptions) {
    if (listener) this.listeners.get(type)?.delete(listener);
    super.removeEventListener(type, listener, options);
  }

  get listenerCount() {
    return [...this.listeners.values()].reduce((count, listeners) => count + listeners.size, 0);
  }
}

class MockAudio extends TrackedTarget implements AudioLike {
  src = '';
  preload = '';
  volume = 1;
  currentTime = 0;
  duration = 30;
  paused = true;
  error = null;
  pauses = 0;
  loads = 0;
  plays = 0;

  async play() {
    this.plays++;
    this.paused = false;
    this.dispatchEvent(new Event('playing'));
  }

  pause() {
    this.pauses++;
    this.paused = true;
    this.dispatchEvent(new Event('pause'));
  }

  load() { this.loads++; }

  removeAttribute(name: string) { if (name === 'src') this.src = ''; }
}

const tracks: Track[] = [
  { id: '1', name: 'First', artist: 'Artist', url: 'first.mp3', cover: '' },
  { id: '2', name: 'Second', artist: 'Artist', url: 'second.mp3', cover: '' },
];

function replaceGlobal(name: string, value: unknown) {
  const original = Object.getOwnPropertyDescriptor(globalThis, name);
  Object.defineProperty(globalThis, name, { configurable: true, value });
  return () => {
    if (original) Object.defineProperty(globalThis, name, original);
    else Reflect.deleteProperty(globalThis, name);
  };
}

test('dispose releases current and preloaded audio, removes listeners, and clears MediaSession', async () => {
  const documentTarget = new TrackedTarget();
  const connection = new TrackedTarget();
  const restoreDocument = replaceGlobal('document', Object.assign(documentTarget, { visibilityState: 'visible' }));
  const restoreNavigator = replaceGlobal('navigator', { connection });
  const audio = new MockAudio();
  const spare = new MockAudio();
  const handlers = new Map<string, Parameters<MediaSessionLike['setActionHandler']>[1]>();
  const session: MediaSessionLike = {
    metadata: null,
    playbackState: 'none',
    setActionHandler(action, handler) { handlers.set(action, handler); },
  };
  const player = createMusicPlayer(tracks, audio, { createAudio: () => spare, mediaSession: session });
  let notifications = 0;
  const unsubscribe = player.subscribe(() => { notifications++; });
  try {
    await player.toggle();
    audio.dispatchEvent(new Event('durationchange'));
    audio.currentTime = 15;
    audio.dispatchEvent(new Event('timeupdate'));
    assert.equal(spare.src, tracks[1].url);
    assert.equal(spare.listenerCount, 1);
    assert.ok(audio.listenerCount > 0);
    assert.equal(documentTarget.listenerCount, 1);
    assert.equal(connection.listenerCount, 1);
    assert.equal(session.playbackState, 'playing');
    const registeredHandlers = [...handlers.values()];
    const priorNotifications = notifications;
    const priorLoads = [audio.loads, spare.loads];
    const priorPauses = [audio.pauses, spare.pauses];

    player.dispose();

    for (const [index, target] of [audio, spare].entries()) {
      assert.equal(target.src, '');
      assert.equal(target.paused, true);
      assert.equal(target.loads, priorLoads[index] + 1);
      assert.equal(target.pauses, priorPauses[index] + 1);
      assert.equal(target.listenerCount, 0);
    }
    assert.equal(documentTarget.listenerCount, 0);
    assert.equal(connection.listenerCount, 0);
    assert.deepEqual([...handlers.keys()].sort(), ['nexttrack', 'pause', 'play', 'previoustrack', 'seekto']);
    assert.ok([...handlers.values()].every(handler => handler === null));
    assert.equal(session.playbackState, 'none');

    const released = [audio.loads, spare.loads, audio.pauses, spare.pauses, audio.plays, audio.volume, audio.currentTime];
    player.dispose();
    player.preloadFirstTrack();
    player.resumeBackground();
    player.suspendBackground();
    await player.toggle();
    await player.next();
    await player.previous();
    await player.select(1);
    await player.retry();
    player.seek(20);
    player.setVolume(0.1);
    player.cycleMode();
    for (const handler of registeredHandlers) handler?.({ seekTime: 20 });
    audio.dispatchEvent(new Event('playing'));
    documentTarget.dispatchEvent(new Event('visibilitychange'));
    connection.dispatchEvent(new Event('change'));
    assert.deepEqual([audio.loads, spare.loads, audio.pauses, spare.pauses, audio.plays, audio.volume, audio.currentTime], released);
    assert.equal(documentTarget.listenerCount + connection.listenerCount + audio.listenerCount, 0);
    assert.equal(notifications, priorNotifications);
    assert.equal(session.playbackState, 'none');
  } finally {
    unsubscribe();
    player.dispose();
    restoreNavigator();
    restoreDocument();
  }
});

test('dispose invalidates a pending play promise and prevents late playback', async () => {
  let completePlay = () => {};
  const audio = new MockAudio();
  audio.play = () => new Promise<void>(resolve => {
    completePlay = () => { audio.paused = false; audio.dispatchEvent(new Event('playing')); resolve(); };
  });
  const player = createMusicPlayer(tracks, audio, { mediaSession: null });
  let notifications = 0;
  player.subscribe(() => { notifications++; });
  const pending = player.toggle();
  player.dispose();
  const beforeCompletion = notifications;
  completePlay();
  await pending;
  assert.equal(audio.paused, true);
  assert.equal(audio.src, '');
  assert.equal(audio.listenerCount, 0);
  assert.equal(notifications, beforeCompletion);
});

test('dispose during a subscriber notification stops the in-flight start', async () => {
  const audio = new MockAudio();
  const player = createMusicPlayer(tracks, audio, { mediaSession: null });
  player.subscribe(state => { if (state.loading) player.dispose(); });
  await player.toggle();
  assert.equal(audio.src, '');
  assert.equal(audio.plays, 0);
  assert.equal(audio.listenerCount, 0);
});

test('disposing the singleton lets getMusicPlayer create a fresh instance', async () => {
  const restoreAudio = replaceGlobal('Audio', MockAudio);
  const first = getMusicPlayer(tracks);
  try {
    assert.equal(getMusicPlayer(tracks), first);
    first.dispose();
    const second = getMusicPlayer(tracks);
    try {
      assert.notEqual(second, first);
      first.dispose();
      assert.equal(getMusicPlayer(tracks), second);
      let playing = false;
      second.subscribe(state => { playing = state.playing; });
      await second.toggle();
      assert.equal(playing, true);
    } finally {
      second.dispose();
    }
  } finally {
    first.dispose();
    restoreAudio();
  }
});
