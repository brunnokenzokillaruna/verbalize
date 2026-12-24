'use client';

import { STAGE } from '@/components/lesson/scripted/LessonFrame';
import { useEffect, useState } from 'react';
import { Loader2, Volume2 } from 'lucide-react';
import {
  NextBar,
  OptionButton,
  QUIET_BUTTON,
  StageTitle,
  TucaSays,
} from '@/components/lesson/scripted/ui';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { bareWord, lineEnd, lineStart } from '@/lib/songs/schema';
import { praise } from '@/lib/tucaFalas';
import { LyricLine } from './LyricLine';
import type { MusicStageProps } from './types';

/** Listening, not memory: each blank plays only its own verse, as often as needed. */
export function GapStage({ song, player, onDetail, onNext }: MusicStageProps) {
  const { play } = useSoundEffects();
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const gap = song.gaps[index];
  const line = song.lines.find((l) => l.id === gap.lineId)!;
  const { playRange } = player;
  const last = index === song.gaps.length - 1;

  useEffect(
    () => onDetail(`Lacuna ${index + 1} de ${song.gaps.length}`),
    [index, onDetail, song.gaps.length],
  );
  useEffect(() => playRange(lineStart(line), lineEnd(line)), [line, playRange]);

  function choose(option: string) {
    if (option === gap.answer) {
      setSolved(true);
      play('correct');
      return;
    }
    setWrong((now) => [...now, option]);
    play('incorrect');
  }

  function goOn() {
    if (last) return onNext();
    setIndex(index + 1);
    setWrong([]);
    setSolved(false);
  }

  return (
    <div className={STAGE}>
      <StageTitle sub="Ouça o verso quantas vezes quiser e escolha a palavra que falta.">
        Complete o verso
      </StageTitle>

      <section className="border-border bg-surface flex flex-col items-start gap-3 rounded-2xl border p-4">
        <div>
          <p className="text-text-primary text-[24px] leading-snug font-semibold">
            <LyricLine
              line={line}
              language={song.language}
              time={player.isPlaying ? player.time : null}
              hidden={(word) => !solved && bareWord(word) === gap.answer}
            />
          </p>
          <p className="text-text-secondary mt-1 text-[16px]">{line.pt}</p>
        </div>
        <button
          type="button"
          disabled={player.isLoading}
          onClick={() => playRange(lineStart(line), lineEnd(line))}
          className={`${QUIET_BUTTON} inline-flex items-center gap-2`}
        >
          {player.isLoading ? (
            <Loader2 size={18} className="animate-spin" aria-hidden />
          ) : (
            <Volume2 size={18} aria-hidden />
          )}
          Ouvir o verso
        </button>
      </section>

      <div className="grid grid-cols-3 gap-2.5">
        {gap.options.map((option) => (
          <OptionButton
            key={option}
            lang={song.language}
            state={
              solved && option === gap.answer ? 'right' : wrong.includes(option) ? 'wrong' : 'idle'
            }
            disabled={solved || wrong.includes(option)}
            onClick={() => choose(option)}
            className="!px-2"
          >
            {option}
          </OptionButton>
        ))}
      </div>

      {solved ? (
        <TucaSays expression="animado">
          {praise(index)} {gap.why}
        </TucaSays>
      ) : (
        wrong.length > 0 && (
          <TucaSays expression="quase">Por pouco! Ouça o verso de novo e tente outra.</TucaSays>
        )
      )}

      <NextBar
        label={last ? 'Cantar o refrão' : 'Próximo verso'}
        disabledLabel={solved ? null : 'Escolha a palavra que falta'}
        onClick={goOn}
      />
    </div>
  );
}
