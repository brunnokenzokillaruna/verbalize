'use client';

import { useEffect, useMemo, useState } from 'react';
import { STAGE } from '@/components/lesson/scripted/LessonFrame';
import { FOCUS_RING, NextBar, StageTitle } from '@/components/lesson/scripted/ui';
import { PageTurner } from '@/components/stops/PageTurner';
import { TranslationToggle } from '@/components/stops/TranslationToggle';
import { lineStart, type SongLine } from '@/lib/songs/schema';
import { LyricLine } from './LyricLine';
import { SongPlayerCard } from './SongPlayerCard';
import type { MusicStageProps } from './types';

/** Verses that are read together: one part of the song, so a page never needs to scroll. */
function toStanzas(lines: SongLine[]): SongLine[][] {
  const stanzas: SongLine[][] = [];
  for (const line of lines) {
    const current = stanzas.at(-1);
    if (current && current[0].section === line.section && current.length < 4) current.push(line);
    else stanzas.push([line]);
  }
  return stanzas;
}

/** Second time through: the lyrics light up word by word, with the translation on demand. */
export function LyricsStage({ song, player, onDetail, onNext }: MusicStageProps) {
  const [showPt, setShowPt] = useState(false);
  const stanzas = useMemo(() => toStanzas(song.lines), [song.lines]);
  const [page, setPage] = useState(0);
  const { time, isPlaying } = player;

  // A verse stays lit until the next one starts.
  const active = song.lines.findLast((line) => time >= lineStart(line));

  // The page turns by itself to follow the song.
  const [followed, setFollowed] = useState<string | undefined>();
  if (isPlaying && active && active.id !== followed) {
    setFollowed(active.id);
    setPage(stanzas.findIndex((stanza) => stanza.includes(active)));
  }

  useEffect(
    () => onDetail(`Parte ${page + 1} de ${stanzas.length}`),
    [page, stanzas.length, onDetail],
  );

  function turnTo(index: number) {
    player.pause();
    setPage(index);
  }

  return (
    <div className={STAGE}>
      <StageTitle sub="Gostou de um verso? Toque nele para ouvir a partir dali." optional>
        Agora com a letra
      </StageTitle>
      <SongPlayerCard
        song={song}
        player={player}
        compact
        action={<TranslationToggle on={showPt} onToggle={() => setShowPt((v) => !v)} />}
      />

      <ol
        key={page}
        className={`animate-rise flex flex-1 flex-col justify-center ${showPt ? '' : 'short:gap-0 gap-1'}`}
      >
        {stanzas[page].map((line) => {
          const lit = line === active;
          return (
            <li key={line.id}>
              <button
                type="button"
                onClick={() => player.play(Math.max(0, lineStart(line) - 0.12))}
                aria-current={lit ? 'true' : undefined}
                className={`hover:bg-surface short:px-2 w-full rounded-xl px-3 ${showPt ? 'short:py-0 py-1' : 'short:py-0.5 py-2'} text-left transition-colors ${
                  lit ? 'bg-surface-raised' : ''
                } ${FOCUS_RING}`}
              >
                <span
                  className={`text-text-primary block leading-snug font-semibold ${
                    showPt
                      ? 'short:text-[16px] short:leading-tight text-[18px]'
                      : 'short:text-[17px] short:leading-tight text-[21px]'
                  }`}
                >
                  <LyricLine line={line} language={song.language} time={lit ? time : null} />
                </span>
                {showPt && (
                  <span className="text-text-secondary short:text-[13px] short:leading-tight block text-[15px] leading-snug">
                    {line.pt}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>

      <PageTurner page={page} pages={stanzas.length} onTurn={turnTo} />
      <NextBar label="Completar a letra" onClick={onNext} />
    </div>
  );
}
