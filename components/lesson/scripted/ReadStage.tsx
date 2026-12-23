'use client';

import { useEffect, useRef, useState } from 'react';
import { Lightbulb, Loader2, Pause, Play } from 'lucide-react';
import type { StageOf } from '@/lib/lessonScripts/schema';
import { Bubble } from './Bubble';
import type { StageProps } from './types';
import { FOCUS_RING, NextBar, QUIET_BUTTON, StageTitle, BUTTON_PAIR } from './ui';

export function ReadStage({ script, stage, audio, onNext }: StageProps<StageOf<'read'>>) {
  const [openNote, setOpenNote] = useState<string | null>(null);
  const [showPt, setShowPt] = useState(true);
  const activeRef = useRef<HTMLLIElement>(null);

  // Follow the line being spoken, without fighting the learner's own scroll when nothing plays.
  useEffect(() => {
    if (audio.lineIndex < 0) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    activeRef.current?.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' });
  }, [audio.lineIndex]);

  const firstSpeaker = script.dialogue[0]?.who;

  return (
    <div className="flex flex-col gap-5">
      <StageTitle sub="Toque nas partes sublinhadas para ver uma dica.">{stage.title}</StageTitle>

      <div className={`${BUTTON_PAIR} sm:justify-start`}>
        <button
          type="button"
          onClick={() => (audio.isPlaying ? audio.stop() : audio.play())}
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
          {audio.isPlaying ? 'Parar' : 'Ouvir e acompanhar'}
        </button>
        <button
          type="button"
          onClick={() => setShowPt((v) => !v)}
          aria-pressed={showPt}
          className={QUIET_BUTTON}
        >
          {showPt ? 'Esconder tradução' : 'Mostrar tradução'}
        </button>
      </div>
      {audio.failed && (
        <p role="alert" className="text-text-secondary text-[15px]">
          O áudio não carregou. Toque em “Ouvir e acompanhar” para tentar de novo.
        </p>
      )}

      <ol className="flex flex-col gap-3">
        {script.dialogue.map((line, i) => {
          const speaker = script.cast.find((c) => c.id === line.who);
          const note = stage.notes.find((n) => n.line === line.id);
          const at = note ? line.text.indexOf(note.phrase) : -1;
          return (
            <li
              key={line.id}
              ref={audio.lineIndex === i ? activeRef : undefined}
              className="flex flex-col gap-3"
            >
              {line.sceneBreak && (
                <p className="text-text-secondary py-2 text-center text-[14px] font-semibold">
                  {line.sceneBreak}
                </p>
              )}
              <Bubble
                name={speaker?.name ?? line.who}
                face={speaker?.image}
                side={line.who === firstSpeaker ? 'left' : 'right'}
                active={audio.lineIndex === i}
              >
                <p lang={script.language} className="text-text-primary text-[17px] font-semibold">
                  {note && at >= 0 ? (
                    <>
                      {line.text.slice(0, at)}
                      <button
                        type="button"
                        onClick={() => setOpenNote(openNote === line.id ? null : line.id)}
                        aria-expanded={openNote === line.id}
                        className={`text-vocab rounded font-semibold underline decoration-2 underline-offset-4 ${FOCUS_RING}`}
                      >
                        {note.phrase}
                      </button>
                      {line.text.slice(at + note.phrase.length)}
                    </>
                  ) : (
                    line.text
                  )}
                </p>
                {showPt && <p className="text-text-secondary mt-0.5 text-[15px]">{line.pt}</p>}
                {note && openNote === line.id && (
                  <p className="bg-highlight-bg text-text-primary mt-2 rounded-xl px-3 py-2 text-[15px]">
                    {note.pt}
                  </p>
                )}
              </Bubble>
            </li>
          );
        })}
      </ol>

      <p className="bg-highlight-bg text-text-primary flex items-start gap-3 rounded-2xl px-4 py-3.5 text-[16px]">
        <Lightbulb size={22} className="text-vocab mt-0.5 shrink-0" aria-hidden />
        <span>{stage.tip}</span>
      </p>

      <NextBar label={stage.cta} onClick={onNext} />
    </div>
  );
}
