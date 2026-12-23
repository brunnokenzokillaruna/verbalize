'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { useAudio } from '@/hooks/useAudio';
import type { StageOf } from '@/lib/lessonScripts/schema';
import { Bubble } from './Bubble';
import { SpokenAnswer, type AcceptedAnswer } from './SpokenAnswer';
import { getLessonTypeTheme } from './theme';
import type { StageProps } from './types';
import { useFirstTry } from './useFirstTry';
import { NextBar, SoundButton, StageTitle, TucaSays } from './ui';
import { getSceneVoice } from './voices';

export function ActStage({ script, stage, onItem, onDetail, onNext }: StageProps<StageOf<'act'>>) {
  const { cover, ink } = getLessonTypeTheme(script.tag);
  const npc = script.cast.find((c) => c.id === stage.speaker);
  const { speak, stop, isLoading } = useAudio(getSceneVoice(script.language, npc?.name));
  const { miss, done } = useFirstTry(onItem);
  const [answers, setAnswers] = useState<AcceptedAnswer[]>([]);
  const turnRef = useRef<HTMLDivElement>(null);

  const index = answers.length;
  const turn = stage.turns[index];
  const total = stage.turns.length;

  useEffect(
    () => onDetail(`Fala ${Math.min(index + 1, total)} de ${total}`),
    [index, onDetail, total],
  );

  // The waiter speaks as soon as it is his turn; the learner answers right below.
  useEffect(() => {
    if (!turn) return;
    void speak(turn.cue, script.language);
    if (index > 0) {
      const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      turnRef.current?.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' });
    }
    return stop;
  }, [turn, index, script.language, speak, stop]);

  const context = useMemo(
    () =>
      stage.turns
        .slice(0, index)
        .flatMap((t, i) => [`${npc?.name}: ${t.cue}`, `Aluno: ${answers[i].said}`]),
    [stage.turns, index, npc?.name, answers],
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
    accept({ said: turn.model });
  }

  return (
    <div className="flex flex-col gap-5">
      <StageTitle sub={stage.setup}>{stage.title}</StageTitle>

      {stage.turns.slice(0, index + 1).map((t, i) => (
        <div key={t.id} className="flex flex-col gap-3" ref={i === index ? turnRef : undefined}>
          <Bubble name={npc?.name ?? stage.speaker} face={npc?.image} side="left">
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p lang={script.language} className="text-text-primary text-[17px] font-semibold">
                  {t.cue}
                </p>
                <p className="text-text-secondary mt-0.5 text-[15px]">{t.cuePt}</p>
              </div>
              {i === index && (
                <SoundButton
                  label="Ouvir de novo"
                  color={cover}
                  size={44}
                  loading={isLoading}
                  onClick={() => void speak(t.cue, script.language)}
                />
              )}
            </div>
          </Bubble>
          {answers[i] ? (
            <Bubble name="Você" side="right">
              <p
                lang={script.language}
                className="text-text-primary flex items-start gap-2 text-[17px] font-semibold"
              >
                <Check
                  size={19}
                  strokeWidth={3}
                  className="text-success mt-1 shrink-0"
                  aria-hidden
                />
                {answers[i].said}
              </p>
              {answers[i].polished && (
                <p className="text-text-secondary mt-1 text-[15px]">
                  Fica ainda melhor assim: <span lang={script.language}>{answers[i].polished}</span>
                </p>
              )}
            </Bubble>
          ) : (
            <Bubble name="Sua vez" side="right" dashed accent={ink}>
              <p className="text-text-primary text-[17px]">{t.task}</p>
            </Bubble>
          )}
        </div>
      ))}

      {turn ? (
        <SpokenAnswer
          key={turn.id}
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
      ) : (
        <TucaSays expression="animado">{stage.done}</TucaSays>
      )}

      <NextBar
        label={stage.cta}
        disabledLabel={turn ? `Responda para continuar (${index + 1} de ${total})` : null}
        onClick={onNext}
      />
    </div>
  );
}
