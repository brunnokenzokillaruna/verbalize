'use client';

import { useEffect, useRef, useState } from 'react';
import { Languages } from 'lucide-react';
import { FOCUS_RING, NextBar, StageTitle } from '@/components/lesson/scripted/ui';
import { lineStart } from '@/lib/songs/schema';
import { LyricLine } from './LyricLine';
import { MUSIC_COVER } from './theme';
import { SongPlayerCard } from './SongPlayerCard';
import type { MusicStageProps } from './types';

/** Second time through: the lyrics light up word by word, with the translation on demand. */
export function LyricsStage({ song, player, onNext }: MusicStageProps) {
  const [showPt, setShowPt] = useState(false);
  const activeRef = useRef<HTMLLIElement>(null);
  const { time, isPlaying } = player;

  // A verse stays lit until the next one starts.
  const activeIndex = song.lines.findLastIndex((line) => time >= lineStart(line));

  useEffect(() => {
    if (!isPlaying || activeIndex < 0) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    activeRef.current?.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' });
  }, [activeIndex, isPlaying]);

  return (
    <div className="flex flex-col gap-5">
      <StageTitle sub="Toque em um verso para ouvir a partir dele.">Agora com a letra</StageTitle>
      {/* Stays in sight under the header while the page follows the verses. */}
      <div className="bg-bg sticky top-16 z-30 -mx-1 px-1 pt-2 pb-2 min-[380px]:top-[75px]">
        <SongPlayerCard
          song={song}
          player={player}
          compact
          action={
            <button
              type="button"
              onClick={() => setShowPt((v) => !v)}
              aria-pressed={showPt}
              className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[14px] font-bold ${
                showPt ? 'border-branco bg-branco' : 'border-branco/50'
              } ${FOCUS_RING}`}
              style={showPt ? { color: MUSIC_COVER } : undefined}
            >
              <Languages size={17} aria-hidden />
              Tradução
            </button>
          }
        />
      </div>

      <ol className="flex flex-col">
        {song.lines.map((line, i) => {
          const active = i === activeIndex;
          const newSection = i > 0 && song.lines[i - 1].section !== line.section;
          return (
            <li
              key={line.id}
              ref={active ? activeRef : undefined}
              className={newSection ? 'mt-5' : ''}
            >
              <button
                type="button"
                onClick={() => player.play(Math.max(0, lineStart(line) - 0.12))}
                aria-current={active ? 'true' : undefined}
                className={`hover:bg-surface w-full rounded-xl px-3 py-2 text-left transition-colors ${
                  active ? 'bg-surface-raised' : ''
                } ${FOCUS_RING}`}
              >
                <span className="text-text-primary block text-[20px] leading-snug font-semibold">
                  <LyricLine line={line} language={song.language} time={active ? time : null} />
                </span>
                {showPt && (
                  <span className="text-text-secondary mt-0.5 block text-[15px]">{line.pt}</span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
      <NextBar label="Completar a letra" onClick={onNext} />
    </div>
  );
}
