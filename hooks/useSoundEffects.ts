'use client';

import { useCallback, useSyncExternalStore } from 'react';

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

const AMBIENT_SOUND_TYPES = new Set<SoundType>(['complete', 'perfect', 'combo', 'session-end']);

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function semitoneMultiplier(semitones: number): number {
  return Math.pow(2, semitones / 12);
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
    const current = getSnapshot();
    if (current.isMuted || current.volume === 0) return;
    if (prefersReducedMotion() && AMBIENT_SOUND_TYPES.has(type)) return;

    const peakGain = options?.soft ? 0.12 : 0.18;

    try {
      const bus = getSfxBus();
      if (!bus) return;
      const { ctx, output } = bus;
      const now = ctx.currentTime;

      if (type === 'correct') {
        const notes = [523.25, 659.25, 783.99, 1046.50];
        const spacing = 0.07;
        const noteDuration = 0.22;

        notes.forEach((freq, index) => {
          const time = now + index * spacing;

          const osc = ctx.createOscillator();
          const gainNode = ctx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, time);

          gainNode.gain.setValueAtTime(0, time);
          gainNode.gain.linearRampToValueAtTime(peakGain, time + 0.01);
          gainNode.gain.exponentialRampToValueAtTime(0.001, time + noteDuration);

          osc.connect(gainNode);
          gainNode.connect(output);

          osc.start(time);
          osc.stop(time + noteDuration);
        });
      } else if (type === 'incorrect') {
        const notes = [261.63, 196.00];
        const spacing = 0.11;
        const noteDuration = 0.25;

        notes.forEach((freq, index) => {
          const time = now + index * spacing;

          const osc = ctx.createOscillator();
          const gainNode = ctx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, time);

          gainNode.gain.setValueAtTime(0, time);
          gainNode.gain.linearRampToValueAtTime(peakGain, time + 0.01);
          gainNode.gain.exponentialRampToValueAtTime(0.001, time + noteDuration);

          osc.connect(gainNode);
          gainNode.connect(output);

          osc.start(time);
          osc.stop(time + noteDuration);
        });
      } else if (type === 'complete') {
        const notes = [261.63, 392.00, 523.25, 659.25, 783.99, 1046.50];
        const spacing = 0.07;

        notes.forEach((freq, index) => {
          const time = now + index * spacing;
          const isLast = index === notes.length - 1;
          const noteDuration = isLast ? 1.0 : 0.15;

          const osc = ctx.createOscillator();
          const gainNode = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, time);

          gainNode.gain.setValueAtTime(0, time);
          gainNode.gain.linearRampToValueAtTime(0.2, time + 0.02);
          gainNode.gain.exponentialRampToValueAtTime(0.001, time + noteDuration);

          osc.connect(gainNode);
          gainNode.connect(output);

          osc.start(time);
          osc.stop(time + noteDuration);
        });

        const chordTime = now + (notes.length - 2) * spacing;
        const chordNotes = [523.25, 659.25, 783.99, 1046.50];

        chordNotes.forEach((freq) => {
          const osc = ctx.createOscillator();
          const gainNode = ctx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, chordTime);

          gainNode.gain.setValueAtTime(0, chordTime);
          gainNode.gain.linearRampToValueAtTime(0.1, chordTime + 0.05);
          gainNode.gain.exponentialRampToValueAtTime(0.001, chordTime + 1.2);

          osc.connect(gainNode);
          gainNode.connect(output);

          osc.start(chordTime);
          osc.stop(chordTime + 1.2);
        });
      } else if (type === 'perfect') {
        const notes = [392.00, 523.25, 659.25, 783.99, 1046.50];
        const spacing = 0.06;

        notes.forEach((freq, index) => {
          const time = now + index * spacing;
          const isLast = index === notes.length - 1;
          const noteDuration = isLast ? 0.7 : 0.12;

          const osc = ctx.createOscillator();
          const gainNode = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, time);

          gainNode.gain.setValueAtTime(0, time);
          gainNode.gain.linearRampToValueAtTime(0.22, time + 0.015);
          gainNode.gain.exponentialRampToValueAtTime(0.001, time + noteDuration);

          osc.connect(gainNode);
          gainNode.connect(output);

          osc.start(time);
          osc.stop(time + noteDuration);
        });

        const chordTime = now + (notes.length - 1) * spacing;
        [1046.50, 1318.51, 1567.98].forEach((freq) => {
          const osc = ctx.createOscillator();
          const gainNode = ctx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, chordTime);

          gainNode.gain.setValueAtTime(0, chordTime);
          gainNode.gain.linearRampToValueAtTime(0.12, chordTime + 0.04);
          gainNode.gain.exponentialRampToValueAtTime(0.001, chordTime + 0.85);

          osc.connect(gainNode);
          gainNode.connect(output);

          osc.start(chordTime);
          osc.stop(chordTime + 0.85);
        });
      } else if (type === 'combo') {
        const level = Math.min(Math.max(options?.comboLevel ?? 3, 1), 5);
        const pitchMul = semitoneMultiplier(level - 1);
        const baseNotes = [523.25, 659.25, 783.99];
        const spacing = 0.05;
        const noteDuration = 0.14;

        baseNotes.forEach((freq, index) => {
          const time = now + index * spacing;

          const osc = ctx.createOscillator();
          const gainNode = ctx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq * pitchMul, time);

          gainNode.gain.setValueAtTime(0, time);
          gainNode.gain.linearRampToValueAtTime(0.16, time + 0.008);
          gainNode.gain.exponentialRampToValueAtTime(0.001, time + noteDuration);

          osc.connect(gainNode);
          gainNode.connect(output);

          osc.start(time);
          osc.stop(time + noteDuration);
        });
      } else if (type === 'accent-warning') {
        const freq = 440;
        const spacing = 0.12;
        const noteDuration = 0.18;

        [0, 1].forEach((index) => {
          const time = now + index * spacing;

          const osc = ctx.createOscillator();
          const gainNode = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, time);

          gainNode.gain.setValueAtTime(0, time);
          gainNode.gain.linearRampToValueAtTime(0.1, time + 0.01);
          gainNode.gain.exponentialRampToValueAtTime(0.001, time + noteDuration);

          osc.connect(gainNode);
          gainNode.connect(output);

          osc.start(time);
          osc.stop(time + noteDuration);
        });
      } else if (type === 'session-end') {
        const notes = [392.00, 523.25, 659.25];
        const spacing = 0.1;
        const noteDuration = 0.18;

        notes.forEach((freq, index) => {
          const time = now + index * spacing;

          const osc = ctx.createOscillator();
          const gainNode = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, time);

          gainNode.gain.setValueAtTime(0, time);
          gainNode.gain.linearRampToValueAtTime(0.16, time + 0.015);
          gainNode.gain.exponentialRampToValueAtTime(0.001, time + noteDuration);

          osc.connect(gainNode);
          gainNode.connect(output);

          osc.start(time);
          osc.stop(time + noteDuration);
        });
      } else if (type === 'session-start') {
        // Soft rising fifth: "you're connected, go ahead".
        [523.25, 783.99].forEach((freq, index) => {
          const time = now + index * 0.09;
          const noteDuration = index === 1 ? 0.32 : 0.16;

          const osc = ctx.createOscillator();
          const gainNode = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, time);

          gainNode.gain.setValueAtTime(0, time);
          gainNode.gain.linearRampToValueAtTime(0.14, time + 0.015);
          gainNode.gain.exponentialRampToValueAtTime(0.001, time + noteDuration);

          osc.connect(gainNode);
          gainNode.connect(output);

          osc.start(time);
          osc.stop(time + noteDuration);
        });
      } else if (type === 'tap') {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.05);

        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

        osc.connect(gainNode);
        gainNode.connect(output);

        osc.start(now);
        osc.stop(now + 0.05);
      }
    } catch (error) {
      console.warn('Failed to play sound effect:', error);
    }
  }, []);

  return { play, isMuted, volume, toggleMute, setVolume };
}
