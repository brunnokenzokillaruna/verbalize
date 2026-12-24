'use client';

import { useEffect, useState } from 'react';
import { STAGE } from '@/components/lesson/scripted/LessonFrame';
import { NextBar, OptionButton, StageTitle, TucaSays } from '@/components/lesson/scripted/ui';
import { SongPlayerCard } from '@/components/music/SongPlayerCard';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { lineEnd } from '@/lib/songs/schema';
import type { PodcastStageProps } from './types';

/** First time through: only the voices, then one question about what happened. */
export function ListenStage({ podcast, player, onNext }: PodcastStageProps) {
  const { play } = useSoundEffects();
  const [heard, setHeard] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const { question, lines } = podcast;
  const right = picked === question.answer;

  const end = lineEnd(lines[lines.length - 1]);
  useEffect(() => {
    if (player.time >= end) setHeard(true);
  }, [player.time, end]);

  function answer(option: string) {
    setPicked(option);
    play(option === question.answer ? 'correct' : 'incorrect');
  }

  return (
    <div className={STAGE}>
      <StageTitle
        sub={heard ? undefined : 'Feche os olhos, se quiser. Pesque o que der: onde eles estão?'}
      >
        {heard ? question.text : 'Primeiro, só ouça'}
      </StageTitle>
      <SongPlayerCard song={podcast} player={player} noun="conversa" compact={heard} />

      {heard && (
        <section className="animate-rise flex flex-col gap-2.5" aria-label="Pergunta">
          {question.options.map((option) => (
            <OptionButton
              key={option}
              className="text-left"
              state={
                !picked
                  ? 'idle'
                  : option === question.answer
                    ? 'right'
                    : option === picked
                      ? 'wrong'
                      : 'idle'
              }
              disabled={!!picked}
              onClick={() => answer(option)}
            >
              {option}
            </OptionButton>
          ))}
          {picked && (
            <TucaSays expression={right ? 'animado' : 'quase'}>
              {right ? 'Que ouvido! ' : 'Quase! '}
              {question.why}
            </TucaSays>
          )}
        </section>
      )}

      <NextBar
        label="Ouvir com o texto"
        disabledLabel={!heard ? 'Ouça até o fim' : !picked ? 'Responda para continuar' : null}
        onClick={onNext}
      />
    </div>
  );
}
