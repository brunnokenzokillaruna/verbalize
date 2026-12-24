'use client';

import { STAGE } from '@/components/lesson/scripted/LessonFrame';
import { NextBar, StageTitle } from '@/components/lesson/scripted/ui';
import { WordGrid } from '@/components/stops/WordGrid';
import type { PodcastStageProps } from './types';

export function WordsStage({ podcast, onNext }: PodcastStageProps) {
  return (
    <div className={STAGE}>
      <StageTitle sub="Toque para ouvir. Elas já vão aparecer!">Palavras antes de ouvir</StageTitle>
      <WordGrid words={podcast.words} language={podcast.language} />
      <NextBar label="Ouvir o podcast" onClick={onNext} />
    </div>
  );
}
