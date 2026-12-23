'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { useAudio } from '@/hooks/useAudio';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import type { LessonScript, StageOf } from '@/lib/lessonScripts/schema';
import { SceneLayout, SceneView } from './SceneView';
import { SpokenAnswer, type AcceptedAnswer } from './SpokenAnswer';
import { getLessonTypeTheme } from './theme';
import type { StageProps } from './types';
import { useFirstTry } from './useFirstTry';
import { NextBar, OptionButton, StageTitle, TucaSays } from './ui';
import { getSceneVoice } from './voices';

type Step = StageOf<'describe'>['steps'][number];
type StepOf<K extends Step['kind']> = Extract<Step, { kind: K }>;

export function DescribeStage({
  script,
  stage,
  onItem,
  onDetail,
  onNext,
}: StageProps<StageOf<'describe'>>) {
  const { cover } = getLessonTypeTheme(script.tag);
  const { play } = useSoundEffects();
  const { speak } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  const { miss, done } = useFirstTry(onItem);
  const [index, setIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [finished, setFinished] = useState<string[]>([]);
  const step = stage.steps[index];
  const isLast = index === stage.steps.length - 1;

  useEffect(
    () => onDetail(`Frase ${index + 1} de ${stage.steps.length}`),
    [index, onDetail, stage.steps.length],
  );

  const solve = useCallback(
    (sentence: string) => {
      setSolved(true);
      done(step.id);
      setFinished((now) => [...now, sentence]);
    },
    [done, step.id],
  );

  function answered(sentence: string) {
    play('correct');
    void speak(sentence, script.language);
    solve(sentence);
  }
  function mistaken() {
    play('incorrect');
    miss(step.id);
  }
  const refuse = useCallback((said: string) => miss(step.id, said), [miss, step.id]);

  function next() {
    if (isLast) return onNext();
    setIndex(index + 1);
    setSolved(false);
  }

  return (
    <div className="flex flex-col gap-5">
      <StageTitle>{stage.title}</StageTitle>
      <SceneLayout
        scene={<SceneView scene={script.scene!} language={script.language} color={cover} />}
      >
        {finished.length > 0 && (
          <ul className="flex flex-col gap-1.5">
            {finished.map((sentence, i) => (
              <li
                key={i}
                lang={script.language}
                className="text-success flex items-start gap-2 text-[16px] font-semibold"
              >
                <Check size={18} strokeWidth={3} className="mt-1 shrink-0" aria-hidden />
                {sentence}
              </li>
            ))}
          </ul>
        )}
        {!solved && step.kind === 'complete' && (
          <CompleteStep
            key={step.id}
            step={step}
            language={script.language}
            onRight={answered}
            onWrong={mistaken}
          />
        )}
        {!solved && step.kind === 'order' && (
          <OrderStep
            key={step.id}
            step={step}
            language={script.language}
            onRight={answered}
            onWrong={mistaken}
          />
        )}
        {!solved && step.kind === 'speak' && (
          <SpeakStep
            key={step.id}
            step={step}
            script={script}
            color={cover}
            onAccept={(a) => solve(a.said)}
            onRefuse={refuse}
            onGiveUp={() => {
              miss(step.id);
              solve(step.model.join(' '));
            }}
          />
        )}
        {solved && (
          <TucaSays expression={isLast ? 'animado' : 'feliz'}>
            {isLast ? stage.done : step.kind === 'speak' ? 'Muito bem!' : step.pt}
          </TucaSays>
        )}
      </SceneLayout>
      <NextBar
        label={isLast ? stage.cta : 'Próxima'}
        disabledLabel={
          solved
            ? null
            : step.kind === 'speak'
              ? 'Fale ou escreva para concluir'
              : 'Complete a frase'
        }
        onClick={next}
      />
    </div>
  );
}

interface StepProps<K extends Step['kind']> {
  step: StepOf<K>;
  language: string;
  onRight: (sentence: string) => void;
  onWrong: () => void;
}

function CompleteStep({ step, language, onRight, onWrong }: StepProps<'complete'>) {
  const [wrong, setWrong] = useState<string[]>([]);
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p lang={language} className="text-text-primary text-[22px] font-bold">
          {step.sentence}
        </p>
        <p className="text-text-secondary text-[16px]">{step.pt}</p>
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {step.options.map((option) => (
          <OptionButton
            key={option}
            lang={language}
            state={wrong.includes(option) ? 'wrong' : 'idle'}
            disabled={wrong.includes(option)}
            onClick={() => {
              if (option === step.answer) return onRight(step.sentence.replace('___', option));
              setWrong((now) => [...now, option]);
              onWrong();
            }}
          >
            {option}
          </OptionButton>
        ))}
      </div>
      {wrong.length > 0 && <TucaSays expression="quase">{step.hint}</TucaSays>}
    </div>
  );
}

function OrderStep({ step, language, onRight, onWrong }: StepProps<'order'>) {
  // Reversed: always a different order from the answer, and the same on every render.
  const blocks = useMemo(
    () => step.words.map((word, id) => ({ id, word })).reverse(),
    [step.words],
  );
  const [picked, setPicked] = useState<number[]>([]);
  const [missed, setMissed] = useState(false);

  function pick(id: number) {
    const now = [...picked, id];
    if (now.length < step.words.length) return setPicked(now);
    if (now.map((i) => step.words[i]).join(' ') === step.answer) return onRight(step.answer);
    setPicked([]);
    setMissed(true);
    onWrong();
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-text-primary text-[18px] font-bold">Monte a frase: {step.pt}</p>
      <div className="border-border-strong flex min-h-14 flex-wrap items-center gap-2 border-b-2 pb-2">
        {picked.map((id) => (
          <OptionButton
            key={id}
            lang={language}
            state="selected"
            onClick={() => setPicked(picked.filter((p) => p !== id))}
          >
            {step.words[id]}
          </OptionButton>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {blocks
          .filter((b) => !picked.includes(b.id))
          .map((b) => (
            <OptionButton key={b.id} lang={language} onClick={() => pick(b.id)}>
              {b.word}
            </OptionButton>
          ))}
      </div>
      {missed && <TucaSays expression="quase">{step.hint}</TucaSays>}
    </div>
  );
}

function SpeakStep({
  step,
  script,
  color,
  onAccept,
  onRefuse,
  onGiveUp,
}: {
  step: StepOf<'speak'>;
  script: LessonScript;
  color: string;
  onAccept: (answer: AcceptedAnswer) => void;
  onRefuse: (said: string) => void;
  onGiveUp: () => void;
}) {
  const models = useMemo(() => [step.model.join(' ')], [step.model]);
  const scene = script.scene!;
  return (
    <div className="flex flex-col gap-4">
      <p className="text-text-primary text-[18px] font-bold">{step.task}</p>
      <SpokenAnswer
        language={script.language}
        task={step.task}
        models={models}
        criteria={`Precisa ter: ${step.mustHave.join('; ')}. O que é verdade na cena: ${scene.facts.join('; ')}. Não existe na cena: ${scene.notInScene.join(', ')}.`}
        context={[]}
        help={step.help}
        color={color}
        onAccept={onAccept}
        onRefuse={onRefuse}
        onGiveUp={onGiveUp}
      />
    </div>
  );
}
