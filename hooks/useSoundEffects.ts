'use client';

import { useCallback, useSyncExternalStore } from 'react';
import { haptic, type HapticKind } from '@/lib/haptics';

export type SoundType =
  | 'correct'
  | 'incorrect'
  | 'complete'
  | 'tap'
  | 'perfect'
  | 'combo'
  | 'accent-warning'
  | 'session-start'
  | 'session-end';

export type PlaySoundOptions = {
  /** Combo multiplier for verb drill (1–5). Higher = sharper pitch. */
  comboLevel?: number;
  /** Lower volume — e.g. role-play retry feedback. */
  soft?: boolean;
};

/** Optional metadata when reporting an exercise answer (SFX routing). */
export type ExerciseAnswerMeta = {
  /** Accepted answer that only differs by accents/diacritics. */
  accentOnly?: boolean;
};

export type OnExerciseAnswer = (correct: boolean, meta?: ExerciseAnswerMeta) => void;

/** Vibration that goes with each effect on phones. Plays even when sound is muted. */
const HAPTIC_FOR_SOUND: Partial<Record<SoundType, HapticKind>> = {
  correct: 'success',
  incorrect: 'error',
  combo: 'combo',
  perfect: 'celebrate',
  complete: 'celebrate',
  tap: 'tap',
  'accent-warning': 'select',
};

const AMBIENT_SOUND_TYPES = new Set<SoundType>(['complete', 'perfect', 'combo', 'session-end']);

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function semitoneMultiplier(semitones: number): number {
  return Math.pow(2, semitones / 12);
}

/* ─── Synthesis ─────────────────────────────────────────────────────────────
 * Every effect is built from one small "mallet" voice — a sine fundamental with
 * a quiet octave and a fast-fading third partial, like a soft glockenspiel or
 * marimba — played through a warm low-pass and a short room echo. Same family
 * of timbres everywhere, rounded attacks, nothing harsh or buzzy.
 */

type Note = {
  /** Hz */
  freq: number;
  /** Seconds after the sound starts. */
  at: number;
  /** Seconds until the note has faded out. */
  decay: number;
  /** Peak level before the shared output gain. */
  gain: number;
  /** Brightness: level of the upper partials (0 = pure sine). */
  shine?: number;
  /** Semitones to glide from at the attack (negative = scoop up into the note). */
  glideFrom?: number;
};

// Note frequencies (Hz).
const N = {
  F3: 174.61, A3: 220.0, C4: 261.63, D4: 293.66, E4: 329.63, G4: 392.0, A4: 440.0,
  C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98, C7: 2093.0, E7: 2637.02, G7: 3135.96,
} as const;

function playMallet(ctx: BaseAudioContext, out: AudioNode, start: number, note: Note) {
  const t = start + note.at;
  const shine = note.shine ?? 0.35;
  const partials: Array<[ratio: number, level: number, decayScale: number]> = [
    [1, 1, 1],
    [2, shine * 0.45, 0.55],
    [3, shine * 0.18, 0.3],
  ];

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.linearRampToValueAtTime(note.gain, t + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, t + note.decay);
  env.connect(out);

  partials.forEach(([ratio, level, decayScale]) => {
    if (level <= 0) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    const target = note.freq * ratio;
    if (note.glideFrom) {
      osc.frequency.setValueAtTime(target * semitoneMultiplier(note.glideFrom), t);
      osc.frequency.exponentialRampToValueAtTime(target, t + 0.045);
    } else {
      osc.frequency.setValueAtTime(target, t);
    }
    const partDecay = Math.max(0.03, note.decay * decayScale);
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + partDecay);
    osc.connect(g);
    g.connect(env);
    osc.start(t);
    osc.stop(t + note.decay + 0.02);
  });
}

/** Soft rounded "pop" for taps and selections. */
function playPop(ctx: BaseAudioContext, out: AudioNode, start: number, gain: number) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(880, start);
  osc.frequency.exponentialRampToValueAtTime(440, start + 0.06);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(gain, start + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, start + 0.07);
  osc.connect(g);
  g.connect(out);
  osc.start(start);
  osc.stop(start + 0.08);
}

/**
 * Built once per destination and reused: a long session plays hundreds of
 * effects, and a fresh echo loop per sound would pile up live nodes.
 */
const voiceChains = new WeakMap<AudioNode, { wet: AudioNode; dry: AudioNode }>();

function getVoiceChain(ctx: BaseAudioContext, destination: AudioNode, echo: boolean): AudioNode {
  let chains = voiceChains.get(destination);
  if (!chains) {
    chains = {
      wet: createVoiceChain(ctx, destination, { echo: true }),
      dry: createVoiceChain(ctx, destination, { echo: false }),
    };
    voiceChains.set(destination, chains);
  }
  return echo ? chains.wet : chains.dry;
}

/** Warm tone shaping + a short, subtle room so notes bloom instead of clicking off. */
function createVoiceChain(ctx: BaseAudioContext, destination: AudioNode, { echo = true } = {}): AudioNode {
  const input = ctx.createGain();
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 7000;
  lowpass.Q.value = 0.5;
  input.connect(lowpass);
  lowpass.connect(destination);

  if (echo) {
    const delay = ctx.createDelay(0.5);
    const feedback = ctx.createGain();
    const wet = ctx.createGain();
    const damp = ctx.createBiquadFilter();
    delay.delayTime.value = 0.11;
    feedback.gain.value = 0.22;
    wet.gain.value = 0.14;
    damp.type = 'lowpass';
    damp.frequency.value = 3200;
    lowpass.connect(delay);
    delay.connect(damp);
    damp.connect(feedback);
    feedback.connect(delay);
    damp.connect(wet);
    wet.connect(destination);
  }
  return input;
}

/** Builds and schedules one effect on `destination`. Works on live and offline contexts. */
export function renderSound(
  ctx: BaseAudioContext,
  destination: AudioNode,
  type: SoundType,
  options?: PlaySoundOptions,
): void {
  const now = ctx.currentTime + 0.005;
  const level = options?.soft ? 0.65 : 1;
  const out = getVoiceChain(ctx, destination, type !== 'tap' && type !== 'incorrect');
  const mallet = (note: Note) => playMallet(ctx, out, now, { ...note, gain: note.gain * level });

  switch (type) {
    case 'correct':
      // Bright, quick "ding-ding" up a fourth: instantly reads as "yes!".
      mallet({ freq: N.G5, at: 0, decay: 0.22, gain: 0.2, shine: 0.5 });
      mallet({ freq: N.C6, at: 0.085, decay: 0.55, gain: 0.24, shine: 0.55 });
      mallet({ freq: N.E6, at: 0.085, decay: 0.45, gain: 0.07, shine: 0.2 });
      break;

    case 'incorrect':
      // Gentle low "bum-bum" — clearly "not quite", never a buzzer.
      mallet({ freq: N.E4, at: 0, decay: 0.2, gain: 0.21, shine: 0.25, glideFrom: 0.6 });
      mallet({ freq: N.C4, at: 0.13, decay: 0.38, gain: 0.21, shine: 0.2, glideFrom: 0.6 });
      break;

    case 'accent-warning':
      // Same "yes" shape, but softer and flat: right answer, check the accent.
      mallet({ freq: N.A5, at: 0, decay: 0.18, gain: 0.13, shine: 0.3 });
      mallet({ freq: N.A5, at: 0.12, decay: 0.3, gain: 0.11, shine: 0.25 });
      break;

    case 'tap':
      playPop(ctx, out, now, 0.09 * level);
      break;

    case 'combo': {
      // Streak: "correct", then a quick climbing triplet that rises a step with each combo level.
      const lvl = Math.min(Math.max(options?.comboLevel ?? 3, 1), 5);
      const mul = semitoneMultiplier((lvl - 1) * 2);
      // Starts with the regular "correct" ding, so callers play combo *instead of* correct.
      renderSound(ctx, destination, 'correct', options);
      [N.C6, N.E6, N.G6].forEach((freq, i) => {
        mallet({ freq: freq * mul, at: 0.16 + i * 0.055, decay: i === 2 ? 0.4 : 0.14, gain: 0.09, shine: 0.4 });
      });
      break;
    }

    case 'session-start':
      // Soft rising fifth: "you're connected, go ahead".
      mallet({ freq: N.C5, at: 0, decay: 0.25, gain: 0.16, shine: 0.3 });
      mallet({ freq: N.G5, at: 0.11, decay: 0.6, gain: 0.18, shine: 0.35 });
      break;

    case 'session-end':
      // Calm three-note resolve, warm and unhurried.
      mallet({ freq: N.G4, at: 0, decay: 0.3, gain: 0.17, shine: 0.25 });
      mallet({ freq: N.C5, at: 0.13, decay: 0.3, gain: 0.17, shine: 0.25 });
      mallet({ freq: N.E5, at: 0.26, decay: 0.9, gain: 0.18, shine: 0.3 });
      mallet({ freq: N.C5, at: 0.26, decay: 0.9, gain: 0.08, shine: 0.1 });
      break;

    case 'complete': {
      // Little fanfare: bouncy arpeggio landing on a shimmering major chord.
      const run = [N.C5, N.E5, N.G5, N.C6];
      run.forEach((freq, i) => mallet({ freq, at: i * 0.08, decay: 0.2, gain: 0.16, shine: 0.45 }));
      const land = 0.34;
      [N.C6, N.E6, N.G6].forEach((freq, i) =>
        mallet({ freq, at: land + i * 0.012, decay: 1.3, gain: i === 0 ? 0.16 : 0.1, shine: 0.4 }),
      );
      mallet({ freq: N.C5, at: land, decay: 1.2, gain: 0.1, shine: 0.1 });
      break;
    }

    case 'perfect': {
      // The fanfare, bigger: faster run, fuller chord and a sparkle on top.
      const run = [N.G4, N.C5, N.E5, N.G5, N.C6];
      run.forEach((freq, i) => mallet({ freq, at: i * 0.065, decay: 0.2, gain: 0.16, shine: 0.5 }));
      const land = 0.33;
      [N.C6, N.E6, N.G6, N.C7].forEach((freq, i) =>
        mallet({ freq, at: land + i * 0.012, decay: 1.5, gain: i === 0 ? 0.17 : 0.09, shine: 0.45 }),
      );
      mallet({ freq: N.C5, at: land, decay: 1.4, gain: 0.11, shine: 0.1 });
      [N.E7, N.G7, N.C7, N.G7].forEach((freq, i) =>
        mallet({ freq, at: land + 0.18 + i * 0.07, decay: 0.35, gain: 0.035, shine: 0 }),
      );
      break;
    }
  }
}

/* ─── Shared sound state ───────────────────────────────────────────────────
 * One store for the whole app: every component that calls useSoundEffects()
 * sees the same mute/volume, so silencing in the lesson header also silences
 * the Continue button, the grammar bridge, etc. — and the change is persisted
 * and synced across tabs. One AudioContext and one master gain for all SFX.
 */

const MUTE_KEY = 'verbalize_sound_muted';
const VOLUME_KEY = 'verbalize_sound_volume';
const DEFAULT_VOLUME = 1;
/** How loud SFX stay while a voice (TTS, dialogue, live role-play) is talking. */
const DUCKED_LEVEL = 0.3;
const DUCK_RAMP_S = 0.12;

type SoundSettings = { isMuted: boolean; volume: number };

const SERVER_SETTINGS: SoundSettings = { isMuted: false, volume: DEFAULT_VOLUME };
let settings: SoundSettings = SERVER_SETTINGS;
let settingsLoaded = false;
const listeners = new Set<() => void>();

function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_VOLUME;
  return Math.min(Math.max(value, 0), 1);
}

function readStoredSettings(): SoundSettings {
  try {
    const muted = localStorage.getItem(MUTE_KEY);
    const volume = localStorage.getItem(VOLUME_KEY);
    return {
      isMuted: muted === 'true',
      volume: volume === null ? DEFAULT_VOLUME : clampVolume(Number(volume)),
    };
  } catch {
    return SERVER_SETTINGS;
  }
}

function emit() {
  listeners.forEach((listener) => listener());
}

function ensureSettingsLoaded() {
  if (settingsLoaded || typeof window === 'undefined') return;
  settingsLoaded = true;
  settings = readStoredSettings();
  window.addEventListener('storage', (event) => {
    if (event.key !== MUTE_KEY && event.key !== VOLUME_KEY) return;
    settings = readStoredSettings();
    applyMasterLevel();
    emit();
  });
}

function setSettings(next: SoundSettings) {
  settings = next;
  try {
    localStorage.setItem(MUTE_KEY, String(next.isMuted));
    localStorage.setItem(VOLUME_KEY, String(next.volume));
  } catch {
    // storage unavailable (private mode) — keep the in-memory value
  }
  applyMasterLevel();
  emit();
}

function subscribe(listener: () => void) {
  ensureSettingsLoaded();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): SoundSettings {
  ensureSettingsLoaded();
  return settings;
}

function getServerSnapshot(): SoundSettings {
  return SERVER_SETTINGS;
}

/* ─── Audio graph: SFX → duck gain → master gain → speakers ─────────────── */

type SfxBus = { ctx: AudioContext; output: GainNode; duck: GainNode; master: GainNode };
let bus: SfxBus | null = null;
let activeVoices = 0;

function getSfxBus(): SfxBus | null {
  if (typeof window === 'undefined') return null;
  if (!bus) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    const ctx = new AudioContextClass();
    const master = ctx.createGain();
    const duck = ctx.createGain();
    duck.connect(master);
    master.connect(ctx.destination);
    bus = { ctx, output: duck, duck, master };
    applyMasterLevel();
    applyDuckLevel(true);
  }
  if (bus.ctx.state === 'suspended') {
    void bus.ctx.resume();
  }
  return bus;
}

function applyMasterLevel() {
  if (!bus) return;
  bus.master.gain.setValueAtTime(settings.isMuted ? 0 : settings.volume, bus.ctx.currentTime);
}

function applyDuckLevel(immediate = false) {
  if (!bus) return;
  const target = activeVoices > 0 ? DUCKED_LEVEL : 1;
  const param = bus.duck.gain;
  const now = bus.ctx.currentTime;
  param.cancelScheduledValues(now);
  if (immediate) {
    param.setValueAtTime(target, now);
  } else {
    param.setValueAtTime(param.value, now);
    param.linearRampToValueAtTime(target, now + DUCK_RAMP_S);
  }
}

/**
 * Marks that a voice started talking, so sound effects play quieter on top of it.
 * Returns a release function (safe to call more than once).
 */
export function beginVoicePlayback(): () => void {
  activeVoices += 1;
  applyDuckLevel();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    activeVoices = Math.max(0, activeVoices - 1);
    applyDuckLevel();
  };
}

/**
 * Ducks sound effects while this <audio> element is actually playing.
 * Uses listeners (not on* props) so callers can keep assigning onended/onerror.
 */
export function trackVoiceElement(audio: HTMLAudioElement): void {
  let release: (() => void) | null = null;
  const start = () => {
    if (!release) release = beginVoicePlayback();
  };
  const end = () => {
    release?.();
    release = null;
  };
  audio.addEventListener('playing', start);
  audio.addEventListener('pause', end);
  audio.addEventListener('ended', end);
  audio.addEventListener('error', end);
  audio.addEventListener('emptied', end);
}

export function useSoundEffects() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isMuted = snapshot.isMuted || snapshot.volume === 0;
  const { volume } = snapshot;

  const toggleMute = useCallback(() => {
    const current = getSnapshot();
    const unmuting = current.isMuted || current.volume === 0;
    setSettings({
      isMuted: !unmuting,
      // Unmuting from a zeroed slider would still be silent — bring it back up.
      volume: unmuting && current.volume === 0 ? DEFAULT_VOLUME : current.volume,
    });
  }, []);

  const setVolume = useCallback((value: number) => {
    const current = getSnapshot();
    const nextVolume = clampVolume(value);
    // Dragging the slider is an explicit "I want sound at this level".
    setSettings({ ...current, volume: nextVolume, isMuted: nextVolume === 0 });
  }, []);

  const play = useCallback((type: SoundType, options?: PlaySoundOptions) => {
    // Read the live store, not a render-time copy, so a callback captured
    // before the user muted can never play.
    const hapticKind = options?.soft && type === 'incorrect' ? 'select' : HAPTIC_FOR_SOUND[type];
    if (hapticKind) haptic(hapticKind);

    const current = getSnapshot();
    if (current.isMuted || current.volume === 0) return;
    if (prefersReducedMotion() && AMBIENT_SOUND_TYPES.has(type)) return;

    try {
      const sfx = getSfxBus();
      if (!sfx) return;
      renderSound(sfx.ctx, sfx.output, type, options);
    } catch (error) {
      console.warn('Failed to play sound effect:', error);
    }
  }, []);

  return { play, isMuted, volume, toggleMute, setVolume };
}
