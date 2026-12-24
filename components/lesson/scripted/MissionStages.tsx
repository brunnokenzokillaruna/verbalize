'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, RotateCcw, Volume2 } from 'lucide-react';
import { Tuca } from '@/components/mascot/Tuca';
import { useAudio } from '@/hooks/useAudio';
import type { LessonScript, StageOf } from '@/lib/lessonScripts/schema';
import { Bubble } from './Bubble';
import { FreePrompt, type FreeAnswer } from './FreePrompt';
import { Praise } from './ActStage';
import { STAGE } from './LessonFrame';
import { Picture } from './Picture';
import { getLessonTypeTheme } from './theme';
import type { StageProps } from './types';
import { useFirstTry } from './useFirstTry';
import { FOCUS_RING, NextBar, QUIET_BUTTON, SoundButton, StageTitle, TucaSays } from './ui';
import { getSceneVoice } from './voices';

const findStage = <T extends 'briefing' | 'mission'>(script: LessonScript, type: T) =>
  script.stages.find((s): s is StageOf<T> => s.type === type)!;

export function BriefingStage({ script, stage, onNext }: StageProps<StageOf<'briefing'>>) {
  const { cover, ink } = getLessonTypeTheme(script.tag);
  const { speak } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  const [packing, setPacking] = useState(false);

  if (packing) {
    return (
      <div className={STAGE}>
        <StageTitle sub="Toque nas palavras para ouvir. Elas ajudam na conversa.">
          Seus objetivos
        </StageTitle>
        <section className="border-border bg-surface short:py-2 rounded-2xl border px-4 py-3">
          <ul className="short:gap-0.5 flex flex-col gap-2">
            {stage.objectives.map((o) => (
              <li
                key={o.id}
                className="text-text-primary short:text-[16px] flex items-center gap-3 text-[17px]"
              >
                <span
                  className="short:h-5 short:w-5 h-6 w-6 shrink-0 rounded-md border-2"
                  style={{ borderColor: ink }}
                  aria-hidden
                />
                {o.label}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-text-primary text-[17px] font-bold">Palavras para a mochila</h2>
          <ul className="short:mt-1.5 short:gap-1.5 mt-2 flex flex-wrap gap-2">
            {stage.backpack.map((b) => (
              <li key={b.word}>
                <button
                  type="button"
                  onClick={() => void speak(b.word.replace('…', ''), script.language)}
                  className={`text-branco short:min-h-11 short:px-2.5 short:py-1 flex min-h-12 items-center gap-2 rounded-xl px-3 py-1.5 text-left ${FOCUS_RING}`}
                  style={{ backgroundColor: cover }}
                >
                  <Volume2 size={17} aria-label="Ouvir" className="short:hidden shrink-0" />
                  <span>
                    <span
                      lang={script.language}
                      className="block text-[16px] leading-tight font-bold"
                    >
                      {b.word}
                    </span>
                    <span className="block text-[14px] leading-tight">{b.pt}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        <NextBar label={stage.cta} onClick={onNext} />
      </div>
    );
  }

  return (
    <div className={STAGE}>
      <StageTitle sub={stage.subtitle}>{stage.title}</StageTitle>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl">
        <Picture src={stage.image} />
        {stage.board.length > 0 && (
          <ul className="bg-preto text-branco divide-branco/20 divide-y px-4" aria-label="Painel">
            {stage.board.map((row) => (
              <li
                key={row.time}
                className={`grid grid-cols-[4.75rem_minmax(0,1fr)_auto] gap-2 py-3 text-[17px] font-semibold tabular-nums ${
                  row.gone ? 'opacity-65' : 'text-ocre-400'
                }`}
              >
                <span>{row.time}</span>
                <span lang={script.language}>{row.place}</span>
                <span>{row.info}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <NextBar label="Ver os objetivos" onClick={() => setPacking(true)} />
    </div>
  );
}

/** The other person is only heard; the text is one tap away. */
export function MissionStage({
  script,
  stage,
  onItem,
  onDetail,
  onNext,
  onAnswer,
}: StageProps<StageOf<'mission'>>) {
  const { cover, ink } = getLessonTypeTheme(script.tag);
  const npc = script.cast.find((c) => c.id === stage.speaker);
  const { speak, stop, isLoading } = useAudio(getSceneVoice(script.language, npc?.name));
  const { miss, done } = useFirstTry(onItem);
  const [answers, setAnswers] = useState<FreeAnswer[]>([]);
  const [shown, setShown] = useState(false);
  const { objectives } = findStage(script, 'briefing');
  const index = answers.length;
  const turn = stage.turns[index];
  const reached = objectives.filter((o) =>
    stage.turns.every((t, i) => t.objective !== o.id || i < index),
  );

  useEffect(
    () => onDetail(`${reached.length} de ${objectives.length} objetivos`),
    [reached.length, objectives.length, onDetail],
  );

  useEffect(() => {
    if (!turn) return;
    void speak(turn.cue, script.language);
    return stop;
  }, [turn, script.language, speak, stop]);

  const context = useMemo(
    () =>
      stage.turns
        .slice(0, index)
        .flatMap((t, i) => [`${npc?.name}: ${t.cue}`, `Aluno: ${answers[i].said}`]),
    [stage.turns, index, npc?.name, answers],
  );
  const accept = useCallback(
    (answer: FreeAnswer) => {
      if (!turn) return;
      onAnswer(turn.id, answer);
      setAnswers((now) => [...now, answer]);
      setShown(false);
    },
    [turn, onAnswer],
  );

  const goal = objectives.find((o) => o.id === turn?.objective);

  return (
    <div className={STAGE}>
      <StageTitle optional={!!turn}>{stage.title}</StageTitle>
      <ul className="flex flex-wrap items-center gap-x-3 gap-y-1.5" aria-label="Objetivos">
        {objectives.map((o) => {
          const isReached = reached.includes(o);
          return (
            <li key={o.id} className="text-text-primary flex items-center gap-2 text-[16px]">
              <span
                className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 ${isReached ? 'animate-pop' : ''}`}
                style={{
                  borderColor: isReached ? 'var(--color-success)' : ink,
                  color: 'var(--color-success)',
                }}
              >
                {isReached && <Check size={16} strokeWidth={3.5} aria-label="Cumprido" />}
              </span>
              {/* While talking, only the objective of this turn is spelled out. */}
              <span className={turn && o !== goal ? 'sr-only' : 'font-semibold'}>{o.label}</span>
            </li>
          );
        })}
      </ul>

      {turn ? (
        <div key={turn.id} className="animate-rise flex flex-1 flex-col justify-center gap-3.5">
          <Bubble name={npc?.name ?? stage.speaker} face={npc?.image} side="left">
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                {shown ? (
                  <>
                    <p
                      lang={script.language}
                      className="text-text-primary text-[18px] leading-snug font-semibold"
                    >
                      {turn.cue}
                    </p>
                    <p className="text-text-secondary mt-0.5 text-[15px]">{turn.cuePt}</p>
                  </>
                ) : (
                  <>
                    <p className="text-text-primary text-[16px]">Ouça e responda.</p>
                    <button
                      type="button"
                      onClick={() => setShown(true)}
                      className={`text-text-secondary min-h-9 rounded-lg text-[15px] font-semibold underline underline-offset-4 ${FOCUS_RING}`}
                    >
                      Ver o texto
                    </button>
                  </>
                )}
              </div>
              <SoundButton
                label="Ouvir de novo"
                color={cover}
                size={48}
                loading={isLoading}
                onClick={() => void speak(turn.cue, script.language)}
              />
            </div>
          </Bubble>
          <Bubble name="Sua vez" side="right" dashed accent={ink}>
            <p className="text-text-primary text-[17px] leading-snug">{turn.prompt.task}</p>
          </Bubble>
          {index > 0 && (
            <Praise answer={answers[index - 1]} language={script.language} turn={index} />
          )}
          <FreePrompt
            id={turn.id}
            prompt={turn.prompt}
            language={script.language}
            color={cover}
            promptLine={turn.cue}
            context={context}
            miss={miss}
            done={done}
            onAnswer={accept}
          />
        </div>
      ) : (
        <>
          <Picture src={findStage(script, 'briefing').image} />
          <TucaSays expression="animado">{stage.done}</TucaSays>
        </>
      )}
      <NextBar
        label={stage.cta}
        disabledLabel={turn ? 'Responda para continuar' : null}
        onClick={onNext}
      />
    </div>
  );
}

export function OutcomeStage({
  script,
  stage,
  answers,
  onNext,
  onBack,
}: StageProps<StageOf<'outcome'>>) {
  const { cover } = getLessonTypeTheme(script.tag);
  const { objectives } = findStage(script, 'briefing');
  const { turns } = findStage(script, 'mission');
  const [improving, setImproving] = useState(false);
  const said = turns.map((t) => answers[t.id]).filter((a) => a && !a.helped);
  const best = said.reduce<FreeAnswer | null>(
    (top, a) => (!top || a.said.length > top.said.length ? a : top),
    null,
  );
  const improvable = said.filter((a) => a.polished);

  if (improving) {
    return (
      <div className={STAGE}>
        <StageTitle sub="Já estava tudo certo! É só um toque para soar ainda mais francês.">
          Dá para soar mais natural
        </StageTitle>
        <ul className="flex flex-col gap-2.5">
          {improvable.map((a) => (
            <li
              key={a.said}
              className="border-warning-border bg-warning-bg rounded-2xl border px-4 py-2.5"
            >
              <p className="text-text-secondary text-[15px] leading-snug">
                Você disse: <span lang={script.language}>{a.said}</span>
              </p>
              <p
                lang={script.language}
                className="text-text-primary text-[17px] leading-snug font-semibold"
              >
                {a.polished}
              </p>
            </li>
          ))}
        </ul>
        <NextBar label={stage.cta} onClick={onNext} />
      </div>
    );
  }

  return (
    <div className={STAGE}>
      <section
        className="text-branco short:pt-2 flex shrink-0 items-end gap-2 overflow-hidden rounded-3xl pt-3 pl-5"
        style={{ backgroundColor: cover }}
      >
        <div className="short:pb-2 flex-1 pb-3">
          <h1 className="font-display short:text-[22px] text-[26px] leading-tight font-bold">
            {stage.title}
          </h1>
          <p className="short:text-[15px] mt-1 text-[16px] leading-snug">{stage.subtitle}</p>
        </div>
        <Tuca expression="animado" motion="comemorar" size={84} className="short:-mb-2 shrink-0" />
      </section>
      <ul className="short:gap-1 flex flex-col gap-2">
        {objectives.map((o) => {
          const helped = turns.some((t) => t.objective === o.id && answers[t.id]?.helped);
          return (
            <li
              key={o.id}
              className="text-text-primary short:text-[16px] flex items-center gap-3 text-[17px]"
            >
              <Check size={22} strokeWidth={3} className="text-success shrink-0" aria-hidden />
              <span>
                {o.label}
                {helped && <span className="text-text-secondary"> (com uma ajuda)</span>}
              </span>
            </li>
          );
        })}
      </ul>
      {best && (
        <section className="border-success bg-success-bg short:py-1 rounded-2xl border px-4 py-2">
          <h2 className="text-text-primary text-[15px] font-bold">Sua frase mais completa</h2>
          <p
            lang={script.language}
            className="text-text-primary text-[18px] leading-snug font-semibold"
          >
            {best.said}
          </p>
        </section>
      )}
      <TucaSays expression="feliz" tone="info">
        {stage.tip}
      </TucaSays>
      <button
        type="button"
        onClick={onBack}
        className={`${QUIET_BUTTON} mx-auto inline-flex items-center gap-2`}
      >
        <RotateCcw size={17} aria-hidden /> Tentar a conversa de novo
      </button>
      <NextBar
        label={improvable.length > 0 ? 'Ver o que dá para melhorar' : stage.cta}
        onClick={() => (improvable.length > 0 ? setImproving(true) : onNext())}
      />
    </div>
  );
}
