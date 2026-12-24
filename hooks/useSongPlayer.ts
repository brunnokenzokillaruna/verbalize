'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { trackVoiceElement } from '@/hooks/useSoundEffects';
import { mediaUrl } from '@/lib/media';

/** Seconds of air around a verse, so its first and last sounds are not clipped. */
const PAD = 0.12;

export interface SongPlayer {
  isPlaying: boolean;
  isLoading: boolean;
  failed: boolean;
  /** Seconds, updated about 20 times a second while playing. */
  time: number;
  /** Plays from where it stopped, or from `at`, to the end of the song. */
  play: (at?: number) => void;
  /** Plays one stretch and stops. */
  playRange: (start: number, end: number) => void;
  pause: () => void;
  /** Stops and goes back to the beginning. */
  reset: () => void;
}

/** One recorded song, played whole or verse by verse. */
export function useSongPlayer(src: string | null): SongPlayer {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stopAt = useRef<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [time, setTime] = useState(0);

  useEffect(() => {
    if (!src) return;
    const audio = new Audio(mediaUrl(src));
    audio.preload = 'auto';
    audioRef.current = audio;
    trackVoiceElement(audio);
    const onPlaying = () => {
      setIsLoading(false);
      setIsPlaying(true);
    };
    const onWaiting = () => setIsLoading(true);
    const onPause = () => {
      setIsLoading(false);
      setIsPlaying(false);
      setTime(audio.currentTime);
    };
    const onError = () => {
      setIsLoading(false);
      setIsPlaying(false);
      setFailed(true);
    };
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);
    return () => {
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      audioRef.current = null;
    };
  }, [src]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      const audio = audioRef.current;
      if (!audio) return;
      setTime(audio.currentTime);
      if (stopAt.current !== null && audio.currentTime >= stopAt.current) audio.pause();
    }, 50);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const start = useCallback((from: number | undefined, end: number | null) => {
    const audio = audioRef.current;
    if (!audio) return;
    setFailed(false);
    if (audio.error) audio.load();
    stopAt.current = end;
    if (from !== undefined) {
      audio.currentTime = from;
      setTime(from);
    }
    setIsLoading(true);
    audio.play().catch((error: unknown) => {
      setIsLoading(false);
      // AbortError: paused before it started. NotAllowedError: the browser wants a tap first.
      const name = error instanceof DOMException ? error.name : '';
      if (name !== 'AbortError' && name !== 'NotAllowedError') setFailed(true);
    });
  }, []);

  const play = useCallback((at?: number) => start(at, null), [start]);
  const playRange = useCallback(
    (from: number, end: number) => start(Math.max(0, from - PAD), end + PAD),
    [start],
  );
  const pause = useCallback(() => audioRef.current?.pause(), []);

  const reset = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setTime(0);
  }, []);

  return useMemo(
    () => ({ isPlaying, isLoading, failed, time, play, playRange, pause, reset }),
    [isPlaying, isLoading, failed, time, play, playRange, pause, reset],
  );
}
