'use client';

import { useState } from 'react';
import { Loader2, Square, Volume2 } from 'lucide-react';
import { useAudio } from '@/hooks/useAudio';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import type { StageOf } from '@/lib/lessonScripts/schema';
import { praise } from '@/lib/tucaFalas';
import { FreePrompt, SaidLine, type FreeAnswer } from './FreePrompt';
import { STAGE } from './LessonFrame';
import { Picture } from './Picture';
import { getLessonTypeTheme } from './theme';
import type { StageProps } from './types';
import { useFirstTry } from './useFirstTry';
import { useSteps } from './useSteps';
import {
  BUTTON_PAIR,
  FOCUS_RING,
  NextBar,
  OptionButton,
  QUIET_BUTTON,
  SoundButton,
  StageTitle,
  TucaSays,
} from './ui';
import { getSceneVoice } from './voices';

type Page = StageOf<'story'>['pages'][number];
type Note = Page['notes'][number];

/** The text cut at the phrases that have a note, in reading order. */
function splitAtNotes(text: string, notes: Note[]): Array<{ text: string; note?: Note }> {
  const found = notes
    .map((note) => ({ note, at: text.indexOf(note.phrase) }))
    .sort((a, b) => a.at - b.at);
  const pieces: Array<{ text: string; note?: Note }> = [];
  let from = 0;
  for (const { note, at } of found) {
    if (at < from) continue;
    pieces.push({ text: text.slice(from, at) }, { text: note.phrase, note });
    from = at + note.phrase.length;
  }
  return [...pieces, { text: text.slice(from) }];
}

export function StoryStage({ script, stage, onDetail, onNext }: StageProps<StageOf<'story'>>) {
  const { ink } = getLessonTypeTheme(script.tag);
  const narrator = script.cast.find((c) => c.id === stage.narrator);
  const { speak, stop, isPlaying, isLoading } = useAudio(
    getSceneVoice(script.language, narrator?.name),
  );
  const [note, setNote] = useState<Note | null>(null);
  const [translated, setTranslated] = useState(false);
  const { item: page, isLast, next } = useSteps(stage.pages, 'Página', onDetail, onNext);

  return (
    <div className={STAGE}>
      <article className="border-border bg-surface flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border lg:grid lg:grid-cols-2">
        <div className="flex min-h-20 flex-1 flex-col lg:h-full [&>*]:rounded-none">
          <Picture src={page.image}>
            <h1
              lang={script.language}
              className="font-display text-branco absolute inset-x-0 bottom-0 bg-[rgb(20_12_6/0.72)] px-4 py-1.5 text-[21px] leading-tight font-bold sm:px-6 sm:py-3 sm:text-[28px]"
            >
              {page.title}
            </h1>
          </Picture>
        </div>
        <div className="flex shrink-0 flex-col gap-2.5 px-4 pt-3 pb-3.5 sm:gap-4 sm:px-6 sm:py-5 lg:justify-center">
          {translated ? (
            <p className="text-text-primary text-[17px] leading-snug sm:text-[19px] sm:leading-relaxed">
              {page.pt}
            </p>
          ) : (
            <p
              lang={script.language}
              className="text-text-primary text-[17px] leading-snug sm:text-[19px] sm:leading-relaxed"
            >
              {splitAtNotes(page.text, page.notes).map((piece, i) =>
                piece.note ? (
                  <button
                    key={i}
                    type="button"
                    aria-expanded={note === piece.note}
                    onClick={() => setNote(note === piece.note ? null : piece.note!)}
                    className={`inline rounded-sm text-left font-bold underline decoration-2 underline-offset-4 ${FOCUS_RING}`}
                    style={{ color: ink }}
                  >
                    {piece.text}
                  </button>
                ) : (
                  piece.text
                ),
              )}
            </p>
          )}
          <div className={BUTTON_PAIR}>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => (isPlaying ? stop() : void speak(page.text, script.language))}
              className={`${QUIET_BUTTON} inline-flex items-center gap-1.5`}
            >
              {isLoading ? (
                <Loader2 size={17} className="animate-spin" aria-hidden />
              ) : isPlaying ? (
                <Square size={15} fill="currentColor" aria-hidden />
              ) : (
                <Volume2 size={18} aria-hidden />
              )}
              {isPlaying ? 'Parar' : 'Ouvir a página'}
            </button>
            <button
              type="button"
              aria-pressed={translated}
              onClick={() => {
                setNote(null);
                setTranslated((v) => !v);
              }}
              className={QUIET_BUTTON}
            >
              {translated ? 'Voltar ao francês' : 'Ver em português'}
            </button>
          </div>
        </div>
      </article>
      <TucaSays key={note?.phrase} expression={note ? 'pensativo' : 'feliz'} tone="info">
        {note ? (
          <>
            <strong lang={script.language}>{note.phrase}</strong>: {note.pt}
          </>
        ) : translated ? (
          'Volte ao francês e eu explico as palavras sublinhadas.'
        ) : (
          'Viu uma palavra sublinhada? Toque nela, que eu explico!'
        )}
      </TucaSays>
      <NextBar
        label={isLast ? stage.cta : 'Virar a página'}
        onClick={() => {
          stop();
          setNote(null);
          setTranslated(false);
          next();
        }}
      />
    </div>
  );
}

export function TrueFalseStage({
  script,
  stage,
  onItem,
  onDetail,
  onNext,
}: StageProps<StageOf<'truefalse'>>) {
  const { cover } = getLessonTypeTheme(script.tag);
  const { play } = useSoundEffects();
  const { speak } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  const [picked, setPicked] = useState<boolean | null>(null);
  const { item, index, isLast, solved, setSolved, next } = useSteps(
    stage.items,
    'Frase',
    onDetail,
    onNext,
  );

  function pick(value: boolean) {
    const right = value === item.isTrue;
    setPicked(value);
    setSolved(true);
    play(right ? 'correct' : 'incorrect');
    onItem({ itemId: item.id, firstTry: right });
  }
  const state = (value: boolean) =>
    !solved ? 'idle' : value === item.isTrue ? 'right' : picked === value ? 'wrong' : 'idle';

  return (
    <div className={STAGE}>
      <StageTitle sub={stage.subtitle}>{stage.title}</StageTitle>
      <button
        type="button"
        onClick={() => void speak(item.statement, script.language)}
        className={`text-branco flex min-h-36 flex-1 flex-col items-center justify-center gap-3 rounded-3xl px-6 py-5 text-center lg:max-h-80 ${FOCUS_RING}`}
        style={{ backgroundColor: cover }}
      >
        <span
          lang={script.language}
          className="font-display text-[24px] leading-snug font-bold text-balance"
        >
          {item.statement}
        </span>
        {solved && <span className="text-[16px]">{item.pt}</span>}
        <Volume2 size={20} aria-label="Ouvir" />
      </button>
      <div className="grid grid-cols-2 gap-3">
        <OptionButton
          className="min-h-16"
          state={state(true)}
          disabled={solved}
          onClick={() => pick(true)}
        >
          Verdadeiro
        </OptionButton>
        <OptionButton
          className="min-h-16"
          state={state(false)}
          disabled={solved}
          onClick={() => pick(false)}
        >
          Falso
        </OptionButton>
      </div>
      {solved && (
        <TucaSays expression={picked === item.isTrue ? 'feliz' : 'quase'}>
          <strong>
            {picked === item.isTrue ? praise(index) : 'Por essa você não esperava!'}{' '}
            {item.isTrue ? 'É verdade.' : 'É falso.'}
          </strong> {item.explain}
        </TucaSays>
      )}
      <NextBar
        label={isLast ? stage.cta : 'Próxima frase'}
        disabledLabel={solved ? null : 'Verdadeiro ou falso?'}
        onClick={() => {
          setPicked(null);
          next();
        }}
      />
    </div>
  );
}

/** One topic at a time: both countries side by side, and how to say it in French. */
export function CompareStage({ script, stage, onDetail, onNext }: StageProps<StageOf<'compare'>>) {
  const { cover, ink } = getLessonTypeTheme(script.tag);
  const { speak, isLoading } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  const { item: row, isLast, next } = useSteps(stage.rows, 'Assunto', onDetail, onNext);
  const sides = [
    { country: stage.there, text: row.there, color: 'var(--type-cover-blue)' },
    { country: 'No Brasil', text: row.brazil, color: 'var(--type-cover-green)' },
  ];
  return (
    <div className={STAGE}>
      <StageTitle optional sub="O que muda e o que é igual? Toque na frase para ouvir em francês.">
        {stage.title}
      </StageTitle>
      <h2 className="text-[20px] leading-tight font-bold" style={{ color: ink }}>
        {row.topic}
      </h2>
      <div key={row.topic} className="animate-rise grid grid-cols-2 gap-2.5">
        {sides.map((side) => (
          <section
            key={side.country}
            className="border-border bg-surface overflow-hidden rounded-2xl border text-center"
          >
            <h3
              className="text-branco py-2 text-[16px] font-bold"
              style={{ backgroundColor: side.color }}
            >
              {side.country}
            </h3>
            <p className="text-text-primary short:py-2.5 short:text-[16px] px-2.5 py-4 text-[17px] leading-snug">
              {side.text}
            </p>
          </section>
        ))}
      </div>
      <div className="border-border bg-surface flex items-center gap-3 rounded-2xl border px-4 py-3">
        <div className="min-w-0 flex-1">
          <p
            lang={script.language}
            className="text-text-primary text-[18px] leading-snug font-bold"
          >
            {row.phrase}
          </p>
          <p className="text-text-secondary text-[15px]">{row.phrasePt}</p>
        </div>
        <SoundButton
          label="Ouvir a frase"
          color={cover}
          size={44}
          loading={isLoading}
          onClick={() => void speak(row.phrase, script.language)}
        />
      </div>
      {isLast && (
        <TucaSays expression="feliz" tone="info">
          {stage.tip}
        </TucaSays>
      )}
      <NextBar label={isLast ? stage.cta : 'Próximo assunto'} onClick={next} />
    </div>
  );
}

export function OpinionStage({ script, stage, onItem, onNext }: StageProps<StageOf<'opinion'>>) {
  const { cover } = getLessonTypeTheme(script.tag);
  const { speak } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  const { miss, done } = useFirstTry(onItem);
  const [choice, setChoice] = useState<number | null>(null);
  const [answer, setAnswer] = useState<FreeAnswer | null>(null);
  const picked = choice === null ? null : stage.choices[choice];

  return (
    <div className={STAGE}>
      <StageTitle sub={stage.subtitle} optional={!!picked}>
        {stage.title}
      </StageTitle>
      <div className={`grid grid-cols-2 gap-3 ${answer ? 'hidden' : ''}`}>
        {stage.choices.map((c, i) => (
          <OptionButton
            key={c.label}
            className={picked ? 'min-h-14' : 'min-h-24'}
            state={choice === i ? 'selected' : 'idle'}
            pressed={choice === i}
            disabled={!!answer}
            onClick={() => {
              setChoice(i);
              void speak(c.label, script.language);
            }}
          >
            <span lang={script.language} className="block text-[19px]">
              {c.label}
            </span>
            {!picked && (
              <span className="text-text-secondary block text-[15px] font-normal">{c.pt}</span>
            )}
          </OptionButton>
        ))}
      </div>
      {picked && !answer && (
        <>
          <TucaSays expression="feliz" tone="info">
            {stage.task} Estas ideias dão uma mãozinha.
          </TucaSays>
          <ul className="grid grid-cols-2 gap-2" aria-label="Ideias para usar">
            {stage.reasons.map((r) => (
              <li key={r.phrase}>
                <button
                  type="button"
                  onClick={() => void speak(r.phrase, script.language)}
                  className={`border-border-strong bg-surface h-full w-full rounded-xl border px-2.5 py-1.5 text-left ${FOCUS_RING}`}
                >
                  <span
                    lang={script.language}
                    className="text-text-primary block text-[15px] leading-tight font-semibold"
                  >
                    {r.phrase}
                  </span>
                  <span className="text-text-secondary block text-[14px] leading-tight">
                    {r.pt}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <FreePrompt
            key={picked.label}
            id={stage.id}
            prompt={{
              task: stage.task,
              models: [picked.model],
              mustHave: stage.mustHave,
              help: picked.help,
            }}
            language={script.language}
            color={cover}
            miss={miss}
            done={done}
            onAnswer={setAnswer}
          />
        </>
      )}
      {answer && (
        <>
          <SaidLine answer={answer} language={script.language} />
          <TucaSays expression="animado">{stage.done}</TucaSays>
        </>
      )}
      <NextBar
        label={stage.cta}
        disabledLabel={answer ? null : picked ? 'Fale ou escreva' : 'Escolha um lado'}
        onClick={onNext}
      />
    </div>
  );
}
