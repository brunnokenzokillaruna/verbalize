'use client';

import { useState, useCallback, useRef } from 'react';
import { synthesizeSpeech } from '@/app/actions/synthesizeSpeech';
import { synthesizeCharacterLine } from '@/app/actions/synthesizeElevenLabs';
import type { CharacterVoice } from '@/lib/characterVoices';
import { fetchRecordedLine } from '@/lib/recordedLines';
import type { RecordedVoice } from '@/lib/voiceConfig';
import { playTrimmedMp3Base64, type TtsPlaybackHandle } from '@/utils/ttsPlayback';
import { trackVoiceElement } from '@/hooks/useSoundEffects';
import type { SupportedLanguage } from '@/types';

/** Stops whichever useAudio() is speaking or loading, so two voices never overlap. */
let stopActiveVoice: (() => void) | null = null;

export type AudioControls = ReturnType<typeof useAudio>;

/**
 * Plays TTS audio for arbitrary text. Only one voice speaks at a time across
 * the app: a new `speak` silences the previous one, even if still loading.
 *
 * @param fixedVoice  If provided, every call to `speak` will use this exact
 *                    Google TTS voice name instead of picking a random one.
 *                    A character's voice plays its recording first, then
 *                    ElevenLabs, and Google only when both are missing. A recorded
 *                    voice goes from the recording straight to Google.
 */
export function useAudio(fixedVoice?: string | CharacterVoice | RecordedVoice) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playbackRef = useRef<TtsPlaybackHandle | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  /** Grows on every speak and stop, so an older request knows it was replaced. */
  const requestRef = useRef(0);
  const cacheRef = useRef<Map<string, string>>(new Map());

  const character = typeof fixedVoice === 'object' && 'id' in fixedVoice ? fixedVoice : null;
  const recorded =
    typeof fixedVoice === 'object' && 'recorded' in fixedVoice ? fixedVoice.recorded : character;
  const googleVoice = typeof fixedVoice === 'object' ? fixedVoice.google : fixedVoice;

  const stop = useCallback(() => {
    requestRef.current += 1;
    if (stopActiveVoice === stop) stopActiveVoice = null;
    playbackRef.current?.stop();
    playbackRef.current = null;
    audioRef.current?.pause();
    audioRef.current = null;
    setIsPlaying(false);
    setIsLoading(false);
  }, []);

  /** `rate` below 1 slows the voice down without changing its pitch. */
  const speak = useCallback(async (text: string, lang: SupportedLanguage, rate = 1) => {
    stopActiveVoice?.();
    stop();
    stopActiveVoice = stop;
    const request = requestRef.current;
    const isCancelled = () => requestRef.current !== request;
    const key = `${lang}:${recorded?.id ?? googleVoice ?? 'auto'}:${text}:v2`;
    let base64 = cacheRef.current.get(key) ?? null;

    if (!base64) {
      setIsLoading(true);
      try {
        if (recorded) base64 = await fetchRecordedLine(recorded, text);
        if (!base64 && character) {
          base64 = await synthesizeCharacterLine(text, lang, character.id).catch(() => null);
        }
        base64 ??= await synthesizeSpeech(text, lang, googleVoice);
        if (base64) cacheRef.current.set(key, base64);
      } catch {
        // silently fail — button resets to idle
      } finally {
        if (!isCancelled()) setIsLoading(false);
      }
    }

    if (!base64 || isCancelled()) return;

    const onEnded = () => {
      if (isCancelled()) return;
      setIsPlaying(false);
      playbackRef.current = null;
      audioRef.current = null;
    };

    try {
      if (rate === 1 && typeof window !== 'undefined' && 'AudioContext' in window) {
        if (!audioContextRef.current) {
          audioContextRef.current = new AudioContext();
        }
        const handle = await playTrimmedMp3Base64(
          base64,
          audioContextRef.current,
          onEnded,
          isCancelled,
        );
        if (!handle) return;
        playbackRef.current = handle;
        setIsPlaying(true);
        return;
      }
    } catch {
      // Fall back to HTMLAudioElement below
    }
    if (isCancelled()) return;

    const audio = new Audio(`data:audio/mp3;base64,${base64}`);
    audio.playbackRate = rate;
    audioRef.current = audio;
    trackVoiceElement(audio);
    audio.onplay = () => setIsPlaying(true);
    audio.onended = onEnded;
    audio.onerror = onEnded;
    audio.play().catch(onEnded);
  }, [stop, character, recorded, googleVoice]);

  const toggle = useCallback(
    (text: string, lang: SupportedLanguage) => {
      if (isPlaying) {
        stop();
      } else {
        speak(text, lang);
      }
    },
    [isPlaying, speak, stop],
  );

  return { speak, stop, toggle, isPlaying, isLoading };
}
