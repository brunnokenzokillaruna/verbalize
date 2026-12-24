'use client';

import { STAGE } from '@/components/lesson/scripted/LessonFrame';
import { NextBar, StageTitle } from '@/components/lesson/scripted/ui';
import { WordGrid } from '@/components/stops/WordGrid';
import type { MusicStageProps } from './types';

export function PrepareStage({ song, onNext }: MusicStageProps) {
  return (
    <div className={STAGE}>
      <StageTitle sub="Toque em cada uma para ouvir. Daqui a pouco você acha todas na música!">Palavras que vão aparecer</StageTitle>
      <WordGrid words={song.keywords} language={song.language} />
      <NextBar label="Ouvir a música" onClick={onNext} />
    </div>
  );
}
