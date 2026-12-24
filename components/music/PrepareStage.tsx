'use client';

import { STAGE } from '@/components/lesson/scripted/LessonFrame';
import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { FOCUS_RING, NextBar, StageTitle } from '@/components/lesson/scripted/ui';
import { getSceneVoice } from '@/components/lesson/scripted/voices';
import { useAudio } from '@/hooks/useAudio';
import { SONG_READER } from '@/lib/songs/catalog';
import type { MusicStageProps } from './types';
import { MUSIC_INK } from './theme';

export function PrepareStage({ song, onNext }: MusicStageProps) {
  const { speak, stop, isLoading } = useAudio(getSceneVoice(song.language, SONG_READER));
  const [current, setCurrent] = useState<string | null>(null);
  return (
    <div className={STAGE}>
      <StageTitle sub="Toque em cada uma para ouvir. Daqui a pouco você acha todas na música!">Palavras que vão aparecer</StageTitle>
      <ul className="grid grid-cols-2 gap-2.5">
        {song.keywords.map(({ word, pt }) => (
          <li key={word}>
            <button
              type="button"
              onClick={() => {
                setCurrent(word);
                void speak(word, song.language);
              }}
              className={`border-border bg-surface hover:border-border-strong short:py-1.5 flex h-full w-full items-center gap-2.5 rounded-2xl border px-3 py-3 text-left active:translate-y-px ${FOCUS_RING}`}
            >
              <Volume2
                size={21}
                className={`shrink-0 ${isLoading && current === word ? 'animate-pulse' : ''}`}
                style={{ color: MUSIC_INK }}
                aria-hidden
              />
              <span className="min-w-0">
                <span
                  lang={song.language}
                  className="text-text-primary block text-[18px] font-bold"
                >
                  {word}
                </span>
                <span className="text-text-secondary block text-[15px]">{pt}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <NextBar
        label="Ouvir a música"
        onClick={() => {
          stop();
          onNext();
        }}
      />
    </div>
  );
}
