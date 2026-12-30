'use client';

import Image from 'next/image';
import { AudioPlayerButton } from '@/components/lesson/AudioPlayerButton';
import { EXERCISE_TYPE_LABELS } from '@/components/vocabulary/reviewThemes';
import type { SupportedLanguage } from '@/types';

interface VocabReviewExerciseFrameProps {
  exerciseType: 'context-choice' | 'reverse-translation' | 'word-bank-translation';
  word: string;
  translation?: string;
  wordImage?: string;
  language: SupportedLanguage;
  answered: boolean;
  children: React.ReactNode;
}

export function VocabReviewExerciseFrame({
  exerciseType,
  word,
  translation,
  wordImage,
  language,
  answered,
  children,
}: VocabReviewExerciseFrameProps) {
  const typeMeta = EXERCISE_TYPE_LABELS[exerciseType];

  // Here the word itself is the answer, so only its meaning shows until then.
  const hidden = exerciseType === 'context-choice' && !answered && !!translation;

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-surface border-border flex items-center gap-3 rounded-2xl border p-3">
        <div className="bg-creme-200 relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl">
          {wordImage && !hidden ? (
            <Image src={wordImage} alt="" fill className="object-cover" sizes="64px" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/vocabulary/etiqueta.webp" alt="" className="h-[84%] w-[84%] object-contain" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-text-primary truncate text-[20px] font-bold">{hidden ? translation : word}</p>
          {(hidden || translation) && (
            <p className="text-text-secondary truncate text-[15px]">{hidden ? 'Qual é a palavra?' : translation}</p>
          )}
        </div>
        {!hidden && <AudioPlayerButton text={word} language={language} size="md" savedWord />}
      </div>

      <h2 className="rv-title mt-1">{typeMeta.hint}</h2>

      {children}
    </div>
  );
}
