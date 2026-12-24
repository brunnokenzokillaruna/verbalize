'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { transcribeSpeech } from '@/app/actions/transcribeSpeech';
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder';
import type { SupportedLanguage } from '@/types';

export interface HeardWord {
  word: string;
  understood: boolean;
}

/** Same letters without accents, case or punctuation: "Où" and "ou" sound the same. */
const plainWords = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^\p{L}\p{N} ]+/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);

/** "Lucas" is what the transcriber writes when it hears "L, U, C, A, S": back to letters. */
function splitSpelled(heard: string[], target: string[]): string[] {
  const spelled = new Set(
    target
      .join(' ')
      .match(/(?<!\S)\S(?: \S(?!\S))+/g)
      ?.map((run) => run.replace(/ /g, '')),
  );
  return heard.flatMap((w) => (spelled.has(w) && !target.includes(w) ? [...w] : [w]));
}

/** Which words of the sentence appear, in order, in what was heard. */
export function compareWords(target: string, heard: string): HeardWord[] {
  const words = target.split(/\s+/).filter((w) => plainWords(w).length > 0);
  const a = words.map((w) => plainWords(w).join(' '));
  const b = splitSpelled(plainWords(heard), a);
  // Longest common subsequence, so one extra word does not spoil the rest.
  const best = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      best[i][j] =
        a[i] === b[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
    }
  }
  const understood = new Set<number>();
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j]) {
      understood.add(i++);
      j++;
    } else if (best[i + 1][j] >= best[i][j + 1]) i++;
    else j++;
  }
  return words.map((word, i) => ({
    word: word.replace(/[.,;:!?\s\u00a0]+$/u, ''),
    understood: understood.has(i),
  }));
}

export type TakePhase = 'idle' | 'starting' | 'recording' | 'checking';

/** One recording of the learner's voice: playable, with the words that were understood. */
export function useVoiceTake(
  language: SupportedLanguage,
  target: string,
  onTake: (allUnderstood: boolean | null) => void,
) {
  const { isSupported, start, stop } = useVoiceRecorder();
  const [phase, setPhase] = useState<TakePhase>('idle');
  const [url, setUrl] = useState<string | null>(null);
  const [words, setWords] = useState<HeardWord[] | null>(null);
  const [error, setError] = useState('');
  const player = useRef<HTMLAudioElement | null>(null);

  useEffect(
    () => () => {
      player.current?.pause();
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );

  const playMine = useCallback(() => {
    if (!url) return;
    player.current?.pause();
    player.current = new Audio(url);
    player.current.play().catch(() => setError('Não consegui tocar a sua gravação.'));
  }, [url]);

  const toggle = useCallback(async () => {
    if (phase === 'starting' || phase === 'checking') return;
    if (phase === 'idle') {
      player.current?.pause();
      setError('');
      setPhase('starting');
      const problem = await start();
      if (problem) setError(problem);
      setPhase(problem ? 'idle' : 'recording');
      return;
    }
    setPhase('checking');
    setWords(null);
    const blob = await stop();
    if (!blob) {
      setError('Não ouvi nada. Chegue mais perto do microfone e tente de novo.');
      setPhase('idle');
      return;
    }
    setUrl(URL.createObjectURL(blob));
    try {
      const form = new FormData();
      form.append('file', blob, 'utterance.webm');
      form.append('language', language);
      // No hint with the sentence: it would hide the words that were not clear.
      const result = await transcribeSpeech(form);
      if ('error' in result) {
        setError(`${result.error} A sua gravação ficou guardada: compare de ouvido.`);
        onTake(null);
      } else {
        const compared = compareWords(target, result.text);
        setWords(compared);
        onTake(compared.every((w) => w.understood));
      }
    } catch {
      setError('Não consegui conferir as palavras. Compare de ouvido.');
      onTake(null);
    } finally {
      setPhase('idle');
    }
  }, [phase, start, stop, language, target, onTake]);

  return { isSupported, phase, hasTake: !!url, words, error, toggle, playMine };
}
