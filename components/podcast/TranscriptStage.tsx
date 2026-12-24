'use client';

import { useEffect, useMemo, useState } from 'react';
import { STAGE } from '@/components/lesson/scripted/LessonFrame';
import { NextBar, StageTitle } from '@/components/lesson/scripted/ui';
import { SongPlayerCard } from '@/components/music/SongPlayerCard';
import { PageTurner } from '@/components/stops/PageTurner';
import { TranslationToggle } from '@/components/stops/TranslationToggle';
import { toPages } from '@/lib/podcasts/pages';
import { lineStart } from '@/lib/songs/schema';
import { SpeechLine } from './SpeechLine';
import type { PodcastStageProps } from './types';

/** Second time through: the text follows the voices, with the translation on demand. */
export function TranscriptStage({ podcast, player, onDetail, onNext }: PodcastStageProps) {
  const { lines, language } = podcast;
  const [showPt, setShowPt] = useState(false);
  const pages = useMemo(() => toPages(lines), [lines]);
  const [page, setPage] = useState(0);
  const { time, isPlaying } = player;

  // A line stays lit until the next one starts.
  const active = lines.findLast((line) => time >= lineStart(line));

  // The page turns by itself to follow the conversation.
  const [followed, setFollowed] = useState<string | undefined>();
  if (isPlaying && active && active.id !== followed) {
    setFollowed(active.id);
    setPage(pages.findIndex((lines) => lines.includes(active)));
  }

  useEffect(() => onDetail(`Parte ${page + 1} de ${pages.length}`), [page, pages.length, onDetail]);

  return (
    <div className={STAGE}>
      <StageTitle sub="Perdeu alguma coisa? Toque na fala para ouvir a partir dali." optional>
        Agora com o texto
      </StageTitle>
      <SongPlayerCard
        song={podcast}
        player={player}
        noun="conversa"
        compact
        action={<TranslationToggle on={showPt} onToggle={() => setShowPt((v) => !v)} />}
      />
      <ol key={page} className="animate-rise short:gap-0 flex flex-1 flex-col justify-center gap-1">
        {pages[page].map((line) => (
          <li key={line.id}>
            <SpeechLine
              line={line}
              language={language}
              time={line === active ? time : null}
              showPt={showPt}
              onPlay={() => player.play(Math.max(0, lineStart(line) - 0.12))}
            />
          </li>
        ))}
      </ol>
      <PageTurner
        page={page}
        pages={pages.length}
        onTurn={(to) => {
          player.pause();
          setPage(to);
        }}
      />
      <NextBar label="Responder às perguntas" onClick={onNext} />
    </div>
  );
}
