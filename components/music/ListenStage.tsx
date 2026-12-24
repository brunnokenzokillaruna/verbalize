'use client';

import { useEffect, useState } from 'react';
import { NextBar, OptionButton, StageTitle, TucaSays } from '@/components/lesson/scripted/ui';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { lineEnd } from '@/lib/songs/schema';
import { SongPlayerCard } from './SongPlayerCard';
import type { MusicStageProps } from './types';

/** First time through: only the music, then one question about the story. */
export function ListenStage({ song, player, onNext }: MusicStageProps) {
  const { play } = useSoundEffects();
  const [heard, setHeard] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const { question } = song;
  const right = picked === question.answer;

  // The last verse counts as the end: nobody has to sit through the fade-out.
  const end = lineEnd(song.lines[song.lines.length - 1]);
  useEffect(() => {
    if (player.time >= end) setHeard(true);
  }, [player.time, end]);

  function answer(option: string) {
    setPicked(option);
    play(option === question.answer ? 'correct' : 'incorrect');
  }

  return (
    <div className="flex flex-col gap-5">
      <StageTitle sub="Não precisa entender tudo. Preste atenção em quem canta e no lugar.">
        Primeiro, só ouça
      </StageTitle>
      <SongPlayerCard song={song} player={player} />

      {heard && (
        <section className="animate-rise flex flex-col gap-3" aria-label="Pergunta">
          <h2 className="text-text-primary text-[18px] font-bold">{question.text}</h2>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {question.options.map((option) => (
              <OptionButton
                key={option}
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
          </div>
          {picked && (
            <TucaSays expression={right ? 'animado' : 'quase'}>
              {right ? 'Isso! ' : 'Quase. '}
              {question.why}
            </TucaSays>
          )}
        </section>
      )}

      <NextBar
        label="Ouvir com a letra"
        disabledLabel={!heard ? 'Ouça até o fim' : !picked ? 'Responda para continuar' : null}
        onClick={onNext}
      />
    </div>
  );
}
