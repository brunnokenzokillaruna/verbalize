'use client';

import { useEffect, useState } from 'react';
import { Loader2, Pause, Play } from 'lucide-react';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import type { StageOf } from '@/lib/lessonScripts/schema';
import { STAGE } from './LessonFrame';
import { Picture, PictureLayout } from './Picture';
import type { StageProps } from './types';
import { useFirstTry } from './useFirstTry';
import { FOCUS_RING, NextBar, OptionButton, StageTitle, TucaSays } from './ui';

export function GuessStage({
  stage,
  audio,
  onItem,
  onDetail,
  onNext,
}: StageProps<StageOf<'guess'>>) {
  const { play } = useSoundEffects();
  const { miss, done } = useFirstTry(onItem);
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const item = stage.items[index];
  const isLast = index === stage.items.length - 1;

  useEffect(
    () => onDetail(`Pergunta ${index + 1} de ${stage.items.length}`),
    [index, onDetail, stage.items.length],
  );

  function choose(option: number) {
    if (option === item.answer) {
      play('correct');
      setSolved(true);
      done(item.id);
    } else {
      play('incorrect');
      miss(item.id);
      setWrong((now) => [...now, option]);
    }
  }

  function next() {
    if (isLast) return onNext();
    setIndex(index + 1);
    setWrong([]);
    setSolved(false);
  }

  return (
    <div className={STAGE}>
      <StageTitle sub="Não precisa ter certeza! Use o tom de voz e as palavras que você pescou.">{stage.title}</StageTitle>
      <PictureLayout
        picture={
          <Picture src={stage.image}>
            <button
              type="button"
              onClick={() => (audio.isPlaying ? audio.stop() : audio.play())}
              disabled={audio.isLoading}
              aria-label={audio.isPlaying ? 'Parar a cena' : 'Ouvir a cena de novo'}
              className={`bg-branco absolute right-3 bottom-3 grid h-14 w-14 place-items-center rounded-full shadow-lg ${FOCUS_RING}`}
              style={{ color: 'var(--type-cover-red)' }}
            >
              {audio.isLoading ? (
                <Loader2 size={24} className="animate-spin" />
              ) : audio.isPlaying ? (
                <Pause size={24} fill="currentColor" />
              ) : (
                <Play size={24} fill="currentColor" className="ml-0.5" />
              )}
            </button>
          </Picture>
        }
      >
        <h2 className="text-text-primary text-[19px] leading-snug font-bold">{item.question}</h2>
        <div className="flex flex-col gap-2">
          {item.options.map((option, i) => (
            <OptionButton
              key={`${item.id}-${i}`}
              className="text-left"
              state={solved && i === item.answer ? 'right' : wrong.includes(i) ? 'wrong' : 'idle'}
              disabled={solved || wrong.includes(i)}
              onClick={() => choose(i)}
            >
              {option}
            </OptionButton>
          ))}
        </div>
      </PictureLayout>

      {(solved || wrong.length > 0) && (
        <TucaSays expression={solved ? 'feliz' : 'pensativo'}>
          {solved ? item.right : item.hint}
        </TucaSays>
      )}

      <NextBar
        label={isLast ? stage.cta : 'Próxima pergunta'}
        disabledLabel={solved ? null : 'Escolha uma resposta'}
        onClick={next}
      />
    </div>
  );
}
