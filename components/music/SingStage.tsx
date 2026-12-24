'use client';

import { STAGE } from '@/components/lesson/scripted/LessonFrame';
import { useEffect, useState } from 'react';
import { Loader2, Mic, Pause } from 'lucide-react';
import { FOCUS_RING, NextBar, StageTitle } from '@/components/lesson/scripted/ui';
import { lineEnd, lineStart } from '@/lib/songs/schema';
import { LyricLine } from './LyricLine';
import type { MusicStageProps } from './types';
import { MUSIC_COVER } from './theme';

const ROUNDS = [
  { title: 'Cante junto', sub: 'Solte a voz! A letra inteira está aqui para ajudar.' },
  { title: 'Agora com menos ajuda', sub: 'Algumas palavras sumiram, mas você já sabe quais são!' },
  { title: 'De ouvido', sub: 'Só ficou a primeira palavra de cada verso. O resto é com você!' },
] as const;

/** The chorus three times, with fewer words each time. Nothing is recorded or graded. */
export function SingStage({ song, player, onDetail, onNext }: MusicStageProps) {
  const [round, setRound] = useState(0);
  const lines = song.singLineIds.map((id) => song.lines.find((l) => l.id === id)!);
  const start = lineStart(lines[0]);
  const end = lineEnd(lines[lines.length - 1]);
  const last = round === ROUNDS.length - 1;

  useEffect(() => onDetail(`Rodada ${round + 1} de ${ROUNDS.length}`), [round, onDetail]);

  const isHidden = (_word: string, i: number) =>
    round === 0 ? false : round === 1 ? i % 2 === 1 : i > 0;

  function goOn() {
    player.pause();
    if (last) return onNext();
    setRound(round + 1);
  }

  return (
    <div className={STAGE}>
      <StageTitle sub={ROUNDS[round].sub}>{ROUNDS[round].title}</StageTitle>
      <ol className="border-border bg-surface short:gap-1 short:py-2.5 flex flex-col gap-2.5 rounded-2xl border px-4 py-3.5">
        {lines.map((line) => {
          const active = player.isPlaying && player.time >= lineStart(line);
          return (
            <li key={line.id}>
              <p className="text-text-primary short:text-[18px] text-[20px] leading-snug font-semibold">
                <LyricLine
                  line={line}
                  language={song.language}
                  time={active ? player.time : null}
                  hidden={isHidden}
                />
              </p>
              <p className="text-text-secondary short:hidden mt-0.5 text-[15px]">{line.pt}</p>
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        disabled={player.isLoading}
        onClick={() => (player.isPlaying ? player.pause() : player.playRange(start, end))}
        className={`text-branco inline-flex min-h-12 items-center justify-center gap-2.5 self-center rounded-full px-7 text-[17px] font-bold active:translate-y-px ${FOCUS_RING}`}
        style={{ backgroundColor: MUSIC_COVER }}
      >
        {player.isLoading ? (
          <Loader2 size={21} className="animate-spin" aria-hidden />
        ) : player.isPlaying ? (
          <Pause size={21} aria-hidden />
        ) : (
          <Mic size={21} aria-hidden />
        )}
        {player.isPlaying ? 'Parar' : 'Tocar o refrão'}
      </button>
      <NextBar label={last ? 'Terminar' : 'Próxima rodada'} onClick={goOn} />
    </div>
  );
}
