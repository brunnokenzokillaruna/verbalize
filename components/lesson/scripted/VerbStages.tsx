'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Volume2 } from 'lucide-react';
import { Tuca } from '@/components/mascot/Tuca';
import { useAudio } from '@/hooks/useAudio';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { NO_ENDING } from '@/lib/lessonScripts/marks';
import type { StageOf } from '@/lib/lessonScripts/schema';
import { praise } from '@/lib/tucaFalas';
import { FreePrompt, SaidLine, type FreeAnswer } from './FreePrompt';
import { GapQuestion } from './GapQuestion';
import { STAGE } from './LessonFrame';
import { Picture, PictureLayout } from './Picture';
import { getLessonTypeTheme } from './theme';
import type { StageProps } from './types';
import { useFirstTry } from './useFirstTry';
import {
  BUTTON_PAIR,
  FOCUS_RING,
  NextBar,
  OptionButton,
  QUIET_BUTTON,
  StageTitle,
  TucaSays,
} from './ui';
import { getSceneVoice } from './voices';

export function ActionStage({ script, stage, onNext }: StageProps<StageOf<'action'>>) {
  const { speak } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  const [heard, setHeard] = useState<number[]>([]);
  const [current, setCurrent] = useState<number | null>(null);
  const [tip, setTip] = useState(false);
  const left = stage.scenes.length - heard.length;

  return (
    <div className={STAGE}>
      <StageTitle sub={stage.subtitle}>{stage.title}</StageTitle>
      <ul className="grid min-h-0 flex-1 auto-rows-fr grid-cols-2 gap-2.5 lg:max-h-96 lg:grid-cols-4">
        {stage.scenes.map((scene, i) => (
          <li key={scene.sentence} className="flex min-h-0">
            <button
              type="button"
              onClick={() => {
                setHeard((now) => (now.includes(i) ? now : [...now, i]));
                setCurrent(i);
                void speak(scene.sentence, script.language);
              }}
              className={`bg-surface flex w-full flex-col overflow-hidden rounded-2xl border-2 border-b-4 text-left transition-colors ${
                heard.includes(i) ? 'border-success' : 'border-border-strong hover:border-primary'
              } ${FOCUS_RING}`}
            >
              <span className="relative block min-h-14 w-full flex-1">
                <Image
                  src={scene.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 210px, 50vw"
                  className="object-cover"
                />
                <span className="bg-branco text-preto absolute right-2 bottom-2 grid h-8 w-8 place-items-center rounded-full">
                  <Volume2 size={17} aria-label="Ouvir" />
                </span>
              </span>
              <span className="flex flex-col px-3 py-2">
                <span
                  lang={script.language}
                  className="text-text-primary text-[16px] leading-snug font-bold"
                >
                  {scene.sentence}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {current !== null && (
        <TucaSays key={current} expression="feliz" tone="info">
          <strong lang={script.language}>{stage.scenes[current].sentence}</strong>{' '}
          {stage.scenes[current].pt}
        </TucaSays>
      )}
      {tip && (
        <TucaSays expression="feliz" tone="info">
          {stage.tip}
        </TucaSays>
      )}
      <NextBar
        label={tip ? stage.cta : 'Entendi as cenas'}
        disabledLabel={
          left > 0 ? (left === 1 ? 'Falta ouvir 1 cena' : `Faltam ouvir ${left} cenas`) : null
        }
        onClick={() => (tip ? onNext() : setTip(true))}
      />
    </div>
  );
}

export function BuildStage({
  script,
  stage,
  onItem,
  onDetail,
  onNext,
}: StageProps<StageOf<'build'>>) {
  const { cover } = getLessonTypeTheme(script.tag);
  const { play } = useSoundEffects();
  const { speak } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  const { miss, done } = useFirstTry(onItem);
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const row = stage.rows[index];
  const total = stage.rows.length;
  const firstStem = stage.rows[0].stem;

  useEffect(
    () => onDetail(`Forma ${Math.min(index + 1, total)} de ${total}`),
    [index, total, onDetail],
  );

  function pick(option: string) {
    if (option !== row.ending) {
      play('incorrect');
      miss(row.id);
      return setWrong((now) => [...now, option]);
    }
    play('correct');
    void speak(row.audio, script.language);
    done(row.id);
    setWrong([]);
    setIndex(index + 1);
  }

  return (
    <div className={STAGE}>
      <StageTitle sub={stage.subtitle} optional>
        {stage.title}
      </StageTitle>
      <div className="grid gap-3.5 lg:grid-cols-2 lg:gap-8">
        <ul className="flex flex-col gap-1.5 lg:gap-2">
          {stage.rows.map((r, i) => (
            <li
              key={r.id}
              className="grid grid-cols-[6rem_6rem_4.5rem_2.75rem] items-center gap-1.5 text-[18px]"
            >
              <span
                lang={script.language}
                className={
                  i === index ? 'text-text-primary font-bold' : 'text-text-secondary text-[17px]'
                }
              >
                {r.pronoun}
              </span>
              {/* A different colour when the stem is not the one of the first form. */}
              <span
                lang={script.language}
                className="text-branco rounded-xl py-1 text-center font-bold"
                style={{
                  backgroundColor: r.stem === firstStem ? cover : 'var(--type-cover-sienna)',
                }}
              >
                {r.stem}
              </span>
              <span
                lang={script.language}
                className={`grid min-h-9 place-items-center rounded-xl font-bold ${
                  i < index
                    ? 'bg-success-bg text-text-primary animate-pop'
                    : i === index
                      ? 'border-primary text-text-primary border-2 border-dashed'
                      : 'border-border-strong text-text-secondary border-2 border-dashed'
                }`}
              >
                {i < index ? r.ending : i === index ? '?' : ''}
              </span>
              {i < index ? (
                <button
                  type="button"
                  aria-label={`Ouvir ${r.audio}`}
                  onClick={() => void speak(r.audio, script.language)}
                  className={`text-text-secondary grid h-9 w-11 place-items-center rounded-full ${FOCUS_RING}`}
                >
                  <Volume2 size={19} />
                </button>
              ) : (
                <span className="h-9" />
              )}
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-3">
          {row ? (
            <>
              <p className="text-text-primary text-[18px] font-bold">
                Que terminação combina com <span lang={script.language}>{row.pronoun}</span>?
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {row.options.map((option) => (
                  <OptionButton
                    key={`${row.id}-${option}`}
                    lang={script.language}
                    className="min-h-14 text-[19px]"
                    state={wrong.includes(option) ? 'wrong' : 'idle'}
                    disabled={wrong.includes(option)}
                    onClick={() => pick(option)}
                  >
                    {option === NO_ENDING ? (
                      <span className="text-[16px]" lang="pt-BR">
                        nada
                      </span>
                    ) : (
                      option
                    )}
                  </OptionButton>
                ))}
              </div>
              {wrong.length > 0 && <TucaSays expression="quase">{row.hint}</TucaSays>}
            </>
          ) : (
            <TucaSays expression="animado">{stage.tip}</TucaSays>
          )}
        </div>
      </div>
      <NextBar
        label={stage.cta}
        disabledLabel={row ? 'Complete as seis formas' : null}
        onClick={onNext}
      />
    </div>
  );
}

type SprintItem = StageOf<'sprint'>['items'][number];

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** Fast recall. The clock is optional: without it, the run ends when every form was found once. */
export function SprintStage({
  script,
  stage,
  onItem,
  onDetail,
  onNext,
}: StageProps<StageOf<'sprint'>>) {
  const { cover } = getLessonTypeTheme(script.tag);
  const { play } = useSoundEffects();
  const { miss, done } = useFirstTry(onItem);
  const [phase, setPhase] = useState<'ready' | 'running' | 'over'>('ready');
  const [timed, setTimed] = useState(true);
  const [queue, setQueue] = useState<SprintItem[]>(stage.items);
  const [left, setLeft] = useState(stage.seconds);
  const [wrong, setWrong] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [hits, setHits] = useState(0);
  const [slips, setSlips] = useState<SprintItem[]>([]);
  const deadline = useRef(0);
  const item = queue[0];

  useEffect(() => {
    onDetail(phase === 'running' && timed ? `${stage.seconds} segundos` : undefined);
  }, [phase, timed, stage.seconds, onDetail]);

  const finish = useCallback(() => {
    setPhase('over');
    play('complete');
  }, [play]);

  useEffect(() => {
    if (phase !== 'running' || !timed) return;
    const tick = window.setInterval(() => {
      const now = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setLeft(now);
      if (now === 0) finish();
    }, 200);
    return () => window.clearInterval(tick);
  }, [phase, timed, finish]);

  function start(withClock: boolean) {
    setTimed(withClock);
    setQueue(stage.items);
    setLeft(stage.seconds);
    setWrong([]);
    setStreak(0);
    setBest(0);
    setHits(0);
    setSlips([]);
    deadline.current = Date.now() + stage.seconds * 1000;
    setPhase('running');
  }

  function pick(option: string) {
    if (option !== item.answer) {
      play('incorrect');
      miss(item.id);
      setStreak(0);
      setWrong((now) => [...now, option]);
      setSlips((now) => (now.some((s) => s.id === item.id) ? now : [...now, item]));
      return;
    }
    play('correct');
    done(item.id);
    setHits(hits + 1);
    setStreak(streak + 1);
    setBest(Math.max(best, streak + 1));
    const slipped = wrong.length > 0;
    setWrong([]);
    const rest = queue.slice(1);
    if (timed) {
      // A missed form comes back soon, a known one waits for its next turn.
      const back = slipped ? 2 : rest.length;
      setQueue([...rest.slice(0, back), item, ...rest.slice(back)]);
    } else if (rest.length === 0) {
      finish();
    } else {
      setQueue(rest);
    }
  }

  return (
    <div className={STAGE}>
      <section
        className="text-branco flex flex-1 flex-col gap-3 rounded-3xl px-5 py-5"
        style={{ backgroundColor: `color-mix(in srgb, ${cover} 52%, var(--color-preto))` }}
      >
        {phase === 'running' ? (
          <>
            <div className="flex items-end justify-between gap-3">
              {timed ? (
                <p
                  className="font-display text-[44px] leading-none font-bold tabular-nums"
                  role="timer"
                  aria-label={`${left} segundos`}
                >
                  {clock(left)}
                </p>
              ) : (
                <p className="font-display text-[26px] leading-none font-bold">Sem relógio</p>
              )}
              <p className="text-right text-[15px]">
                <strong className="block text-[24px] leading-none">
                  {timed ? streak : queue.length}
                </strong>
                {timed ? 'acertos seguidos' : queue.length === 1 ? 'falta' : 'faltam'}
              </p>
            </div>
            {timed && (
              <div className="bg-branco/25 h-2.5 overflow-hidden rounded-full" aria-hidden>
                <div
                  className="bg-ocre-400 h-full rounded-full transition-[width] duration-200 ease-linear"
                  style={{ width: `${(left / stage.seconds) * 100}%` }}
                />
              </div>
            )}
            <div className="my-auto py-1 text-center" aria-live="polite">
              <p
                lang={script.language}
                className="font-display text-[40px] leading-tight font-bold text-balance"
              >
                {item.subject}
              </p>
              <p lang={script.language} className="text-[17px] opacity-85">
                + {stage.verb}
              </p>
            </div>
            <div className="mx-auto flex w-full max-w-md flex-col gap-2">
              {item.options.map((option) => (
                <OptionButton
                  key={option}
                  lang={script.language}
                  className="min-h-14 text-[20px]"
                  state={wrong.includes(option) ? 'wrong' : 'idle'}
                  disabled={wrong.includes(option)}
                  onClick={() => pick(option)}
                >
                  {option}
                </OptionButton>
              ))}
            </div>
          </>
        ) : (
          <div className="m-auto flex max-w-md flex-col items-center gap-3 text-center">
            <Tuca
              expression="animado"
              motion={phase === 'over' ? 'comemorar' : 'acenar'}
              size={104}
            />
            <h1 className="font-display text-[28px] leading-tight font-bold">
              {phase === 'ready'
                ? stage.title
                : hits === 1
                  ? '1 forma certa'
                  : `${hits} formas certas`}
            </h1>
            {phase === 'ready' ? (
              <p className="text-[16px]">
                Aparece uma pessoa, você toca na forma certa de{' '}
                <span lang={script.language}>{stage.verb}</span>. São {stage.seconds} segundos, ou
                sem relógio, no seu ritmo.
              </p>
            ) : (
              <>
                <p className="text-[16px]">
                  Melhor sequência: {best} {best === 1 ? 'acerto seguido' : 'acertos seguidos'}.
                </p>
                {slips.length > 0 && (
                  <div className="text-[16px]">
                    <p>Vale rever:</p>
                    <ul lang={script.language} className="mt-1 font-bold">
                      {slips.map((s) => (
                        <li key={s.id}>
                          {s.subject}, {s.answer}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </section>
      {phase !== 'running' && (
        <div className={BUTTON_PAIR}>
          {phase === 'over' && (
            <button type="button" className={QUIET_BUTTON} onClick={() => start(true)}>
              Correr de novo
            </button>
          )}
          <button type="button" className={QUIET_BUTTON} onClick={() => start(false)}>
            Treinar sem relógio
          </button>
        </div>
      )}
      <NextBar
        label={phase === 'ready' ? 'Começar a correr' : stage.cta}
        disabledLabel={phase === 'running' ? 'Toque na forma certa' : null}
        onClick={phase === 'ready' ? () => start(true) : onNext}
      />
    </div>
  );
}

export function UseStage({ script, stage, onItem, onDetail, onNext }: StageProps<StageOf<'use'>>) {
  const { cover } = getLessonTypeTheme(script.tag);
  const { play } = useSoundEffects();
  const { speak } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  const { miss, done } = useFirstTry(onItem);
  const [finished, setFinished] = useState<string[]>([]);
  const [asking, setAsking] = useState(false);
  const [answer, setAnswer] = useState<FreeAnswer | null>(null);
  const step = stage.steps[finished.length];
  const total = stage.steps.length + 1;

  useEffect(
    () => onDetail(`Frase ${Math.min(finished.length + 1, total)} de ${total}`),
    [finished.length, total, onDetail],
  );

  if (asking) {
    return (
      <div className={STAGE}>
        <StageTitle>Agora é a sua vez</StageTitle>
        <p className="text-text-primary text-[18px] font-bold">{stage.prompt.task}</p>
        {answer ? (
          <>
            <SaidLine answer={answer} language={script.language} />
            <TucaSays expression="animado">{stage.done}</TucaSays>
          </>
        ) : (
          <FreePrompt
            id={stage.prompt.id}
            prompt={stage.prompt}
            language={script.language}
            color={cover}
            miss={miss}
            done={done}
            onAnswer={setAnswer}
          />
        )}
        <NextBar
          label={stage.cta}
          disabledLabel={answer ? null : 'Fale ou escreva'}
          onClick={onNext}
        />
      </div>
    );
  }

  return (
    <div className={STAGE}>
      <StageTitle sub={stage.subtitle}>{stage.title}</StageTitle>
      {step ? (
        <PictureLayout
          key={step.id}
          picture={
            <Picture src={step.image}>
              <span className="bg-branco text-preto absolute top-3 left-3 rounded-lg px-2.5 py-1 text-[16px] font-bold tabular-nums">
                {step.time}
              </span>
            </Picture>
          }
        >
          <GapQuestion
            item={step}
            language={script.language}
            onRight={(sentence) => {
              play('correct');
              void speak(sentence, script.language);
              done(step.id);
              setFinished((now) => [...now, sentence]);
            }}
            onWrong={() => {
              play('incorrect');
              miss(step.id);
            }}
          />
        </PictureLayout>
      ) : (
        <ol className="flex flex-col gap-2.5">
          {stage.steps.map((s, i) => (
            <li
              key={s.id}
              className="border-border bg-surface flex items-center gap-3 rounded-2xl border p-2"
            >
              <Image
                src={s.image}
                alt=""
                width={84}
                height={63}
                className="h-[54px] w-[72px] shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="text-text-secondary text-[14px] font-semibold">{s.time}</p>
                <p
                  lang={script.language}
                  className="text-text-primary text-[17px] leading-snug font-bold"
                >
                  {finished[i]}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
      {finished.length > 0 && (
        <TucaSays key={finished.length} expression="feliz">
          {step ? (
            <>
              {praise(finished.length)} <strong lang={script.language}>{finished.at(-1)}</strong>
            </>
          ) : (
            'Você completou a história inteira! Agora quero ouvir a sua.'
          )}
        </TucaSays>
      )}
      <NextBar
        label="Agora é a minha vez"
        disabledLabel={step ? 'Complete a frase' : null}
        onClick={() => setAsking(true)}
      />
    </div>
  );
}
