'use client';

import { useEffect, useState } from 'react';
import { useAudio } from '@/hooks/useAudio';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import type { StageOf } from '@/lib/lessonScripts/schema';
import { praise } from '@/lib/tucaFalas';
import { SceneLayout, SceneView } from './SceneView';
import { STAGE } from './LessonFrame';
import { getLessonTypeTheme } from './theme';
import type { StageProps } from './types';
import { useFirstTry } from './useFirstTry';
import { NextBar, QUIET_BUTTON, SoundButton, StageTitle, TucaSays } from './ui';
import { getSceneVoice } from './voices';

export function ListenTapStage({
  script,
  stage,
  onItem,
  onDetail,
  onNext,
}: StageProps<StageOf<'listen-tap'>>) {
  const { cover } = getLessonTypeTheme(script.tag);
  const { play } = useSoundEffects();
  const { speak, isLoading, isPlaying } = useAudio(
    getSceneVoice(script.language, script.cast[0]?.name),
  );
  const { miss, done } = useFirstTry(onItem);
  const [index, setIndex] = useState(0);
  const [misses, setMisses] = useState(0);
  const [wrong, setWrong] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [showText, setShowText] = useState(false);
  const item = stage.items[index];
  const isLast = index === stage.items.length - 1;

  useEffect(
    () => onDetail(`Frase ${index + 1} de ${stage.items.length}`),
    [index, onDetail, stage.items.length],
  );

  useEffect(() => {
    void speak(item.audio, script.language);
  }, [item.audio, script.language, speak]);

  useEffect(() => {
    if (!wrong) return;
    const timer = window.setTimeout(() => setWrong(null), 700);
    return () => window.clearTimeout(timer);
  }, [wrong]);

  function pick(word: string) {
    if (solved) return;
    if (word === item.answer) {
      play('correct');
      setSolved(true);
      done(item.id);
    } else {
      play('incorrect');
      miss(item.id);
      setMisses((n) => n + 1);
      setWrong(word);
    }
  }

  function next() {
    if (isLast) return onNext();
    setIndex(index + 1);
    setMisses(0);
    setWrong(null);
    setSolved(false);
    setShowText(false);
  }

  const textVisible = solved || showText || misses >= 2;

  return (
    <div className={STAGE}>
      <div className="flex items-center gap-4">
        <SoundButton
          label="Ouvir a frase"
          color={cover}
          size={60}
          loading={isLoading}
          onClick={() => void speak(item.audio, script.language)}
        />
        <StageTitle sub={item.question}>{stage.title}</StageTitle>
      </div>
      <SceneLayout
        scene={
          <SceneView
            scene={script.scene!}
            language={script.language}
            color={cover}
            wrong={wrong}
            labelled={solved ? [item.answer] : []}
            onPick={(o) => pick(o.word)}
          />
        }
      >
        {textVisible ? (
          <TucaSays expression={solved ? 'feliz' : 'pensativo'}>
            <strong lang={script.language} className="block">
              {item.audio}
            </strong>
            {solved
              ? `${praise(index)} ${item.pt}`
              : 'Sem problema! Leia a frase e procure o objeto na cena.'}
          </TucaSays>
        ) : misses > 0 ? (
          <TucaSays expression="quase">
            Ainda não, mas você chega lá. Ouça de novo e pesque uma palavra conhecida.
          </TucaSays>
        ) : (
          <button
            type="button"
            className={`${QUIET_BUTTON} self-center`}
            disabled={isPlaying}
            onClick={() => {
              miss(item.id);
              setShowText(true);
            }}
          >
            Não consigo ouvir agora
          </button>
        )}
      </SceneLayout>
      <NextBar
        label={isLast ? stage.cta : 'Próxima frase'}
        disabledLabel={solved ? null : 'Toque no objeto na cena'}
        onClick={next}
      />
    </div>
  );
}
