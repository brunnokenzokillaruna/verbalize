'use client';

import { useState } from 'react';
import { ArrowRight, Volume2 } from 'lucide-react';
import { useAudio } from '@/hooks/useAudio';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import type { StageOf } from '@/lib/lessonScripts/schema';
import { ChoiceQuestion } from './ChoiceQuestion';
import { FreePrompt, SaidLine, type FreeAnswer } from './FreePrompt';
import { GapQuestion } from './GapQuestion';
import { STAGE } from './LessonFrame';
import { getLessonTypeTheme } from './theme';
import type { StageProps } from './types';
import { useFirstTry } from './useFirstTry';
import { useSteps } from './useSteps';
import { FOCUS_RING, NextBar, StageTitle, TucaSays } from './ui';
import { getSceneVoice } from './voices';

type Tone = StageOf<'observe'>['sentences'][number]['tone'];

const HUE: Record<Tone, string> = {
  blue: 'var(--stamp-ink-blue)',
  pink: 'var(--stamp-ink-magenta)',
  yellow: 'var(--color-ocre-400)',
  grey: 'var(--stamp-ink-slate)',
};

/** Tinted background that keeps the normal text colour readable in both themes. */
const tint = (tone: Tone) => ({
  backgroundColor: `color-mix(in srgb, ${HUE[tone]} 26%, var(--color-surface))`,
});

const joined = (before: string, after: string) =>
  before.endsWith("'") ? before + after : `${before} ${after}`;

export function ObserveStage({ script, stage, onNext }: StageProps<StageOf<'observe'>>) {
  const { speak } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  const [heard, setHeard] = useState<number[]>([]);
  const left = stage.sentences.length - heard.length;

  return (
    <div className={STAGE}>
      <StageTitle sub={stage.subtitle}>{stage.title}</StageTitle>
      <ul className="short:gap-1.5 grid gap-2.5 lg:grid-cols-2 lg:gap-3">
        {stage.sentences.map((s, i) => (
          <li key={s.before + s.after}>
            <button
              type="button"
              onClick={() => {
                setHeard((now) => (now.includes(i) ? now : [...now, i]));
                void speak(`${s.before} ${joined(s.mark, s.after)}`, script.language);
              }}
              className={`border-border bg-surface hover:border-primary short:py-0.5 flex w-full items-center gap-3 rounded-2xl border px-3.5 py-1.5 text-left transition-colors sm:py-3 ${FOCUS_RING}`}
            >
              <span className="min-w-0 flex-1">
                <span
                  lang={script.language}
                  className="text-text-primary short:text-[16px] block text-[18px] leading-relaxed font-semibold sm:text-[20px]"
                >
                  {s.before}{' '}
                  <span className="rounded-lg px-1.5 py-0.5 font-bold" style={tint(s.tone)}>
                    {s.mark}
                  </span>
                  {s.mark.endsWith("'") ? '' : ' '}
                  {s.after}
                </span>
                <span className="text-text-secondary short:min-h-6 short:text-[14px] flex min-h-7 items-center justify-between gap-2 text-[15px]">
                  {s.pt}
                  {heard.includes(i) && (
                    <span
                      lang={script.language}
                      className={`text-text-primary animate-pop shrink-0 rounded-lg px-2 py-0.5 font-bold ${
                        // Already readable in the sentence: a short screen needs the line.
                        s.before.includes(s.base) ? 'short:hidden' : ''
                      }`}
                      style={tint(s.tone)}
                    >
                      {s.base}
                    </span>
                  )}
                </span>
              </span>
              <Volume2
                size={20}
                className="text-text-secondary mt-1.5 shrink-0 self-start"
                aria-label="Ouvir"
              />
            </button>
          </li>
        ))}
      </ul>
      {left === 0 && <TucaSays>{stage.clue}</TucaSays>}
      <NextBar
        label={stage.cta}
        disabledLabel={
          left > 0 ? (left === 1 ? 'Falta ouvir 1 frase' : `Faltam ouvir ${left} frases`) : null
        }
        onClick={onNext}
      />
    </div>
  );
}

export function DiscoverStage({
  script,
  stage,
  onItem,
  onDetail,
  onNext,
}: StageProps<StageOf<'discover'>>) {
  const { play } = useSoundEffects();
  const { speak } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  const { miss, done } = useFirstTry(onItem);
  const { item, index, isLast, solved, setSolved, next } = useSteps(
    stage.items,
    'Pista',
    onDetail,
    onNext,
  );
  const [answers, setAnswers] = useState<string[]>([]);

  return (
    <div className={STAGE}>
      <StageTitle sub={stage.subtitle}>{stage.title}</StageTitle>
      <section
        className="text-branco short:gap-1 short:py-2.5 flex flex-col gap-2 rounded-3xl px-5 py-4"
        style={{ backgroundColor: getLessonTypeTheme(script.tag).cover }}
      >
        {/* The learner's own discoveries pile up here, before the rule is stated. */}
        {stage.items.slice(0, answers.length).map((found, i) => (
          <p
            key={found.id}
            lang={script.language}
            className="flex items-center justify-between gap-3 text-[17px]"
          >
            <span className="opacity-90">{found.base}</span>
            <strong>{answers[i]}</strong>
          </p>
        ))}
        {!solved && (
          <p
            lang={script.language}
            className={`text-[24px] leading-tight font-bold ${index > 0 ? 'border-branco/40 border-t pt-2.5' : ''}`}
          >
            {item.base}
          </p>
        )}
      </section>
      {solved ? (
        <TucaSays expression={isLast ? 'animado' : 'feliz'}>{item.right}</TucaSays>
      ) : (
        <GapQuestion
          key={item.id}
          item={item}
          language={script.language}
          onRight={(sentence) => {
            play('correct');
            void speak(sentence, script.language);
            done(item.id);
            setAnswers((now) => [...now, sentence]);
            setSolved(true);
          }}
          onWrong={() => {
            play('incorrect');
            miss(item.id);
          }}
        />
      )}
      <NextBar
        label={isLast ? stage.cta : 'Próxima pista'}
        disabledLabel={solved ? null : 'Complete a frase'}
        onClick={next}
      />
    </div>
  );
}

export function RuleStage({ script, stage, onNext }: StageProps<StageOf<'rule'>>) {
  const { speak } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  // Tuca explains the table in three short lines, one tap each.
  const lines = [stage.subtitle, stage.note, stage.tip];
  const [line, setLine] = useState(0);
  const isLast = line === lines.length - 1;
  // A long table (the nine pronouns) gets lower rows, to fit without scrolling.
  const long = stage.rows.length > 4;
  return (
    <div className={STAGE}>
      <StageTitle>{stage.title}</StageTitle>
      <ul className={`flex flex-col ${long ? 'short:gap-1 gap-1.5' : 'gap-2.5'}`}>
        {stage.rows.map((row) => (
          <li key={row.from}>
            <button
              type="button"
              onClick={() => void speak(row.example, script.language)}
              aria-label={`${row.from}, ${row.to}: ouvir ${row.example}`}
              className={`text-text-primary grid w-full items-center gap-2 text-left ${
                long
                  ? 'short:min-h-9 short:py-0.5 min-h-10 grid-cols-[4.25rem_4.5rem_minmax(0,1fr)_1.25rem] rounded-xl px-3 py-1'
                  : 'min-h-14 grid-cols-[2.25rem_1.25rem_4.5rem_minmax(0,1fr)_1.25rem] rounded-2xl px-4 py-2.5'
              } ${FOCUS_RING}`}
              style={tint(row.tone)}
            >
              {long ? (
                <>
                  <strong lang={script.language} className="text-[17px]">
                    {row.from}
                  </strong>
                  <span className="text-[15px]">{row.to}</span>
                </>
              ) : (
                <>
                  <span lang={script.language} className="text-[19px] font-semibold">
                    {row.from}
                  </span>
                  <ArrowRight size={18} aria-hidden />
                  <strong lang={script.language} className="text-[21px]">
                    {row.to}
                  </strong>
                </>
              )}
              <span className="min-w-0">
                <span lang={script.language} className="block text-[16px] font-semibold">
                  {row.example}
                </span>
                {!long && <span className="block text-[14px]">{row.pt}</span>}
              </span>
              <Volume2 size={18} aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <TucaSays key={line} expression="feliz" tone="info">
        {lines[line]}
      </TucaSays>
      <NextBar
        label={isLast ? stage.cta : 'Entendi'}
        onClick={() => (isLast ? onNext() : setLine(line + 1))}
      />
    </div>
  );
}

export function TrapStage({
  script,
  stage,
  onItem,
  onDetail,
  onNext,
}: StageProps<StageOf<'trap'>>) {
  const { miss, done } = useFirstTry(onItem);
  const { speak } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  const [missed, setMissed] = useState(false);
  const { item, isLast, solved, setSolved, next } = useSteps(
    stage.items,
    'Armadilha',
    onDetail,
    onNext,
  );

  return (
    <div className={STAGE}>
      <StageTitle sub={stage.subtitle}>{stage.title}</StageTitle>
      <h2 className="text-text-primary text-[19px] leading-snug font-bold">{item.question}</h2>
      <ChoiceQuestion
        key={item.id}
        options={item.options}
        answer={item.answer}
        solved={solved}
        lang={script.language}
        className="min-h-20 text-center text-[20px]"
        onRight={() => {
          void speak(item.options[item.answer], script.language);
          done(item.id);
          setSolved(true);
        }}
        onWrong={() => {
          miss(item.id);
          setMissed(true);
        }}
      />
      {(solved || missed) && (
        <TucaSays expression={solved ? 'feliz' : 'quase'}>
          {solved ? item.right : item.hint}
        </TucaSays>
      )}
      <NextBar
        label={isLast ? stage.cta : 'Próxima armadilha'}
        disabledLabel={solved ? null : 'Escolha a frase certa'}
        onClick={() => {
          setMissed(false);
          next();
        }}
      />
    </div>
  );
}

export function CreateStage({
  script,
  stage,
  onItem,
  onDetail,
  onNext,
}: StageProps<StageOf<'create'>>) {
  const { cover } = getLessonTypeTheme(script.tag);
  const { miss, done } = useFirstTry(onItem);
  const [answer, setAnswer] = useState<FreeAnswer | null>(null);
  const { item, isLast, next } = useSteps(stage.prompts, 'Frase', onDetail, onNext);

  return (
    <div className={STAGE}>
      <StageTitle sub={stage.subtitle}>{stage.title}</StageTitle>
      <h2 className="text-text-primary text-[19px] font-bold">{item.task}</h2>
      {answer ? (
        <>
          <SaidLine answer={answer} language={script.language} />
          <TucaSays expression={isLast ? 'animado' : 'feliz'}>
            {isLast ? stage.done : 'Boa! Essa frase é toda sua. Vamos a mais uma?'}
          </TucaSays>
        </>
      ) : (
        <>
          {stage.words.length > 0 && (
            <div>
              <p className="text-text-secondary mb-2 text-[15px]">Se faltar palavra:</p>
              <ul className="flex flex-wrap gap-2">
                {stage.words.map((word) => (
                  <li
                    key={word}
                    lang={script.language}
                    className="border-border bg-surface text-text-primary rounded-lg border px-3 py-1.5 text-[15px] font-semibold"
                  >
                    {word}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <FreePrompt
            key={item.id}
            id={item.id}
            prompt={item}
            language={script.language}
            color={cover}
            miss={miss}
            done={done}
            onAnswer={setAnswer}
          />
        </>
      )}
      <NextBar
        label={isLast ? stage.cta : 'Próxima frase'}
        disabledLabel={answer ? null : 'Fale ou escreva'}
        onClick={() => {
          setAnswer(null);
          next();
        }}
      />
    </div>
  );
}
