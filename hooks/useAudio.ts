'use client';

import { useState, useCallback, useRef } from 'react';
import { synthesizeSpeech } from '@/app/actions/synthesizeSpeech';
import { synthesizeCharacterLine } from '@/app/actions/synthesizeElevenLabs';
import type { CharacterVoice } from '@/lib/characterVoices';
import { fetchRecordedLine } from '@/lib/recordedLines';
import { playTrimmedMp3Base64, type TtsPlaybackHandle } from '@/utils/ttsPlayback';
import { trackVoiceElement } from '@/hooks/useSoundEffects';
import type { SupportedLanguage } from '@/types';

/**
 * Plays TTS audio for arbitrary text.
 *
 * @param fixedVoice  If provided, every call to `speak` will use this exact
 *                    Google TTS voice name instead of picking a random one.
 *                    A character's voice plays its recording first, then
 *                    ElevenLabs, and Google only when both are missing.
 */
export function useAudio(fixedVoice?: string | CharacterVoice) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playbackRef = useRef<TtsPlaybackHandle | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const cacheRef = useRef<Map<string, string>>(new Map());

  const character = typeof fixedVoice === 'object' ? fixedVoice : null;
  const googleVoice = typeof fixedVoice === 'object' ? fixedVoice.google : fixedVoice;

  const stop = useCallback(() => {
    playbackRef.current?.stop();
    playbackRef.current = null;
    audioRef.current?.pause();
    audioRef.current = null;
    setIsPlaying(false);
  }, []);

  /** `rate` below 1 slows the voice down without changing its pitch. */
  const speak = useCallback(async (text: string, lang: SupportedLanguage, rate = 1) => {
    stop();
    const key = `${lang}:${character?.id ?? googleVoice ?? 'auto'}:${text}:v2`;
    let base64 = cacheRef.current.get(key) ?? null;

    if (!base64) {
      setIsLoading(true);
      try {
        if (character) {
          base64 =
            (await fetchRecordedLine(character, text)) ??
            (await synthesizeCharacterLine(text, lang, character.id).catch(() => null));
        }
        base64 ??= await synthesizeSpeech(text, lang, googleVoice);
        if (base64) cacheRef.current.set(key, base64);
      } catch {
        // silently fail — button resets to idle
      } finally {
        setIsLoading(false);
      }
    }

    if (!base64) return;

    const onEnded = () => {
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
        );
        playbackRef.current = handle;
        setIsPlaying(true);
        return;
      }
    } catch {
      // Fall back to HTMLAudioElement below
    }

    const audio = new Audio(`data:audio/mp3;base64,${base64}`);
    audio.playbackRate = rate;
    audioRef.current = audio;
    trackVoiceElement(audio);
    audio.onplay = () => setIsPlaying(true);
    audio.onended = onEnded;
    audio.onerror = onEnded;
    audio.play().catch(onEnded);
  }, [stop, character, googleVoice]);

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
