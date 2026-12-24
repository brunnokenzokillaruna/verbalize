'use client';

import { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { FOCUS_RING } from '@/components/lesson/scripted/ui';
import { getSceneVoice } from '@/components/lesson/scripted/voices';
import { MUSIC_INK } from '@/components/music/theme';
import { useAudio } from '@/hooks/useAudio';
import { SONG_READER } from '@/lib/songs/catalog';
import type { SupportedLanguage } from '@/types';

/** The words worth knowing before listening. Tap one to hear it. */
export function WordGrid({
  words,
  language,
}: {
  words: { word: string; pt: string }[];
  language: SupportedLanguage;
}) {
  const { speak, stop, isLoading } = useAudio(getSceneVoice(language, SONG_READER));
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => stop, [stop]);
  // More than three rows only fit a small phone when each one is a little lower.
  const many = words.length > 6;
  return (
    <ul className={`grid grid-cols-2 ${many ? 'short:gap-1.5 gap-2 sm:grid-cols-3' : 'gap-2.5'}`}>
      {words.map(({ word, pt }) => (
        <li key={word}>
          <button
            type="button"
            onClick={() => {
              setCurrent(word);
              void speak(word, language);
            }}
            className={`border-border bg-surface hover:border-border-strong flex h-full w-full items-center gap-2.5 rounded-2xl border px-3 text-left active:translate-y-px ${
              many ? 'short:py-1 py-2' : 'short:py-1.5 py-3'
            } ${FOCUS_RING}`}
          >
            <Volume2
              size={21}
              className={`shrink-0 ${isLoading && current === word ? 'animate-pulse' : ''}`}
              style={{ color: MUSIC_INK }}
              aria-hidden
            />
            <span className="min-w-0">
              <span lang={language} className="text-text-primary block text-[18px] font-bold">
                {word}
              </span>
              <span className="text-text-secondary block text-[15px]">{pt}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
