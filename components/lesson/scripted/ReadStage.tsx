'use client';

import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Loader2, Pause, Play } from 'lucide-react';
import type { LessonScript, StageOf } from '@/lib/lessonScripts/schema';
import { Bubble } from './Bubble';
import { STAGE } from './LessonFrame';
import type { StageProps } from './types';
import { BUTTON_PAIR, FOCUS_RING, NextBar, QUIET_BUTTON, StageTitle, TucaSays } from './ui';

type Line = LessonScript['dialogue'][number];

/** Two lines longer than this do not fit a small phone together with a note. */
const LONG = 70;

/** Lines that are read together: a question and its answer, without crossing a scene break. */
function toPages(dialogue: Line[]): Array<Array<{ line: Line; index: number }>> {
  const pages: Array<Array<{ line: Line; index: number }>> = [];
  dialogue.forEach((line, index) => {
    const page = pages.at(-1);
    const together = (page?.[0].line.text.length ?? 0) + line.text.length;
    if (!page || page.length === 2 || line.sceneBreak || together > LONG)
      pages.push([{ line, index }]);
    else page.push({ line, index });
  });
  return pages;
}

export function ReadStage({ script, stage, audio, onDetail, onNext }: StageProps<StageOf<'read'>>) {
  const pages = useMemo(() => toPages(script.dialogue), [script.dialogue]);
  const [pageIndex, setPageIndex] = useState(0);
  const [openNote, setOpenNote] = useState<string | null>(null);
  const [showPt, setShowPt] = useState(true);
  const page = pages[pageIndex];
  const isLast = pageIndex === pages.length - 1;
  const firstSpeaker = script.dialogue[0]?.who;
  const note = stage.notes.find((n) => n.line === openNote);

  // The page turns by itself to follow the voice.
  const [followed, setFollowed] = useState(-1);
  if (audio.lineIndex !== followed) {
    setFollowed(audio.lineIndex);
    const spoken = pages.findIndex((p) => p.some((l) => l.index === audio.lineIndex));
    if (spoken >= 0 && spoken !== pageIndex) {
      setPageIndex(spoken);
      setOpenNote(null);
    }
  }

  useEffect(
    () => onDetail(`Trecho ${pageIndex + 1} de ${pages.length}`),
    [pageIndex, pages.length, onDetail],
  );

  function turnTo(index: number) {
    audio.stop();
    setOpenNote(null);
    setPageIndex(index);
  }

  return (
    <div className={STAGE}>
      <div className="flex items-center gap-2">
        {pageIndex > 0 && (
          <button
            type="button"
            onClick={() => turnTo(pageIndex - 1)}
            aria-label="Voltar às falas anteriores"
            className={`text-text-secondary -ml-2 grid h-11 w-9 shrink-0 place-items-center rounded-lg ${FOCUS_RING}`}
          >
            <ChevronLeft size={24} />
          </button>
        )}
        <StageTitle sub="Toque nas partes sublinhadas para ver uma dica.">{stage.title}</StageTitle>
      </div>

      <div className={`${BUTTON_PAIR} sm:justify-start`}>
        <button
          type="button"
          onClick={() =>
            audio.isPlaying ? audio.stop() : audio.play({ fromLine: isLast ? 0 : page[0].index })
          }
          disabled={audio.isLoading}
          className={`${QUIET_BUTTON} inline-flex items-center justify-center gap-1.5`}
        >
          {audio.isLoading ? (
            <Loader2 size={17} className="shrink-0 animate-spin" aria-hidden />
          ) : audio.isPlaying ? (
            <Pause size={17} className="shrink-0" aria-hidden />
          ) : (
            <Play size={17} className="shrink-0" aria-hidden />
          )}
          {audio.isPlaying ? 'Parar' : 'Ouvir'}
        </button>
        <button
          type="button"
          onClick={() => setShowPt((v) => !v)}
          aria-pressed={showPt}
          className={QUIET_BUTTON}
        >
          {showPt ? 'Só em francês' : 'Ver tradução'}
        </button>
      </div>

      <ol
        key={pageIndex}
        className="animate-rise short:gap-2 flex flex-1 flex-col justify-center gap-4"
      >
        {page.map(({ line, index }) => {
          const speaker = script.cast.find((c) => c.id === line.who);
          const lineNote = stage.notes.find((n) => n.line === line.id);
          const at = lineNote ? line.text.indexOf(lineNote.phrase) : -1;
          return (
            <li key={line.id} className="flex flex-col gap-2">
              {line.sceneBreak && (
                <p className="text-text-secondary text-center text-[14px] font-semibold">
                  {line.sceneBreak}
                </p>
              )}
              <Bubble
                name={speaker?.name ?? line.who}
                face={speaker?.image}
                side={line.who === firstSpeaker ? 'left' : 'right'}
                active={audio.lineIndex === index}
              >
                <p
                  lang={script.language}
                  className="text-text-primary text-[19px] leading-snug font-semibold"
                >
                  {lineNote && at >= 0 ? (
                    <>
                      {line.text.slice(0, at)}
                      <button
                        type="button"
                        onClick={() => setOpenNote(openNote === line.id ? null : line.id)}
                        aria-expanded={openNote === line.id}
                        className={`text-vocab rounded text-left font-semibold underline decoration-2 underline-offset-4 ${FOCUS_RING}`}
                      >
                        {lineNote.phrase}
                      </button>
                      {line.text.slice(at + lineNote.phrase.length)}
                    </>
                  ) : (
                    line.text
                  )}
                </p>
                {showPt && (
                  <p className="text-text-secondary short:mt-0 short:text-[15px] mt-1 text-[16px]">
                    {line.pt}
                  </p>
                )}
              </Bubble>
            </li>
          );
        })}
      </ol>

      {isLast && <TucaSays expression="feliz">{stage.tip}</TucaSays>}
      {audio.failed && (
        <TucaSays expression="quase">
          Ih, o áudio não carregou. Toque em “Ouvir” para tentar de novo.
        </TucaSays>
      )}
      {note && (
        <TucaSays key={note.line}>
          <strong lang={script.language}>{note.phrase}</strong>: {note.pt}
        </TucaSays>
      )}

      <NextBar
        label={isLast ? stage.cta : 'Próximas falas'}
        onClick={() => (isLast ? onNext() : turnTo(pageIndex + 1))}
      />
    </div>
  );
}
