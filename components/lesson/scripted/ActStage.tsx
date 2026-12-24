'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { useAudio } from '@/hooks/useAudio';
import type { StageOf } from '@/lib/lessonScripts/schema';
import { HELPED_LINE, keepTalking, praise } from '@/lib/tucaFalas';
import { Bubble } from './Bubble';
import { SpokenAnswer, type AcceptedAnswer } from './SpokenAnswer';
import { STAGE } from './LessonFrame';
import { getLessonTypeTheme } from './theme';
import type { StageProps } from './types';
import { useFirstTry } from './useFirstTry';
import { NextBar, SoundButton, StageTitle, TucaSays } from './ui';
import { getSceneVoice } from './voices';

/** What Tuca says about the line before, while the conversation goes on. */
export function Praise({
  answer,
  language,
  turn,
}: {
  answer: AcceptedAnswer;
  language: string;
  /** How many lines were already said: the words change from one to the next. */
  turn: number;
}) {
  if (answer.helped) {
    return (
      <TucaSays expression="piscadinha" tone="info">
        {HELPED_LINE}
      </TucaSays>
    );
  }
  return (
    <TucaSays expression="feliz">
      {answer.polished ? (
        <>
          {praise(turn)} Fica ainda melhor assim: <strong lang={language}>{answer.polished}</strong>
        </>
      ) : (
        keepTalking(turn)
      )}
    </TucaSays>
  );
}

export function ActStage({ script, stage, onItem, onDetail, onNext }: StageProps<StageOf<'act'>>) {
  const { cover, ink } = getLessonTypeTheme(script.tag);
  const [answers, setAnswers] = useState<AcceptedAnswer[]>([]);
  const index = answers.length;
  const turn = stage.turns[index];
  const npc = script.cast.find((c) => c.id === (turn?.speaker ?? stage.speaker));
  const { speak, stop, isLoading } = useAudio(getSceneVoice(script.language, npc?.name));
  const { miss, done } = useFirstTry(onItem);
  const total = stage.turns.length;

  useEffect(
    () => onDetail(`Fala ${Math.min(index + 1, total)} de ${total}`),
    [index, onDetail, total],
  );

  // The other person speaks as soon as it is their turn; the learner answers right below.
  useEffect(() => {
    if (!turn) return;
    void speak(turn.cue, script.language);
    return stop;
  }, [turn, script.language, speak, stop]);

  const context = useMemo(
    () =>
      stage.turns.slice(0, index).flatMap((t, i) => {
        const speaker = script.cast.find((c) => c.id === (t.speaker ?? stage.speaker));
        return [`${speaker?.name}: ${t.cue}`, `Aluno: ${answers[i].said}`];
      }),
    [stage.turns, stage.speaker, script.cast, index, answers],
  );
  const models = useMemo(() => (turn ? [turn.model, ...turn.alsoOk] : []), [turn]);

  const accept = useCallback(
    (answer: AcceptedAnswer) => {
      if (!turn) return;
      done(turn.id);
      setAnswers((now) => [...now, answer]);
    },
    [turn, done],
  );
  const refuse = useCallback((said: string) => turn && miss(turn.id, said), [turn, miss]);

  function giveUp() {
    miss(turn.id);
    accept({ said: turn.model, helped: true });
  }

  return (
    <div className={STAGE}>
      <StageTitle sub={stage.setup} optional={!!turn}>
        {stage.title}
      </StageTitle>

      {turn ? (
        <div key={turn.id} className="animate-rise flex flex-1 flex-col justify-center gap-3.5">
          <Bubble name={npc?.name ?? stage.speaker} face={npc?.image} side="left">
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p
                  lang={script.language}
                  className="text-text-primary text-[18px] leading-snug font-semibold"
                >
                  {turn.cue}
                </p>
                <p className="text-text-secondary mt-0.5 text-[15px]">{turn.cuePt}</p>
              </div>
              <SoundButton
                label="Ouvir de novo"
                color={cover}
                size={44}
                loading={isLoading}
                onClick={() => void speak(turn.cue, script.language)}
              />
            </div>
          </Bubble>
          <Bubble name="Sua vez" side="right" dashed accent={ink}>
            <p className="text-text-primary text-[17px] leading-snug">{turn.task}</p>
          </Bubble>
          {answers.length > 0 && (
            <Praise answer={answers[index - 1]} language={script.language} turn={index} />
          )}
          <SpokenAnswer
            language={script.language}
            task={turn.task}
            models={models}
            criteria={`Precisa ter: ${turn.mustHave.join('; ')}. Também valem: ${turn.alsoOk.join(' / ')}. Aceite outras formas naturais de dizer a mesma coisa.`}
            promptLine={turn.cue}
            context={context}
            help={turn.help}
            color={cover}
            onAccept={accept}
            onRefuse={refuse}
            onGiveUp={giveUp}
          />
        </div>
      ) : (
        <>
          <h2 className="text-text-primary text-[17px] font-bold">O que você disse</h2>
          <ul className="flex flex-col gap-2.5">
            {answers.map((answer, i) => (
              <li
                key={stage.turns[i].id}
                lang={script.language}
                className="text-text-primary flex items-start gap-2 text-[17px] leading-snug font-semibold"
              >
                <Check
                  size={19}
                  strokeWidth={3}
                  className="text-success mt-0.5 shrink-0"
                  aria-hidden
                />
                {answer.polished ?? answer.said}
              </li>
            ))}
          </ul>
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
