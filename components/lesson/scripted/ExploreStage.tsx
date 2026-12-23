'use client';

import { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { useAudio } from '@/hooks/useAudio';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import type { StageOf } from '@/lib/lessonScripts/schema';
import { SceneLayout, SceneView } from './SceneView';
import { getLessonTypeTheme } from './theme';
import type { StageProps } from './types';
import { NextBar, SoundButton, StageTitle, TucaSays } from './ui';
import { getSceneVoice } from './voices';

export function ExploreStage({ script, stage, onDetail, onNext }: StageProps<StageOf<'explore'>>) {
  const scene = script.scene!;
  const { cover } = getLessonTypeTheme(script.tag);
  const { play } = useSoundEffects();
  const { speak, isLoading } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  const [seen, setSeen] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const object = scene.objects.find((o) => o.word === open);
  const total = scene.objects.length;
  const left = total - seen.length;

  useEffect(() => onDetail(`${seen.length} de ${total} palavras`), [seen.length, total, onDetail]);

  return (
    <div className="flex flex-col gap-5">
      <StageTitle>{stage.title}</StageTitle>
      <SceneLayout
        scene={
          <SceneView
            scene={scene}
            language={script.language}
            color={cover}
            dots
            labelled={seen}
            onPick={(o) => {
              play('tap');
              setOpen(o.word);
              setSeen((now) => (now.includes(o.word) ? now : [...now, o.word]));
              void speak(o.word, script.language);
            }}
          />
        }
      >
        {object ? (
          <section className="flex flex-col gap-3" aria-live="polite">
            <div className="flex items-center gap-3">
              <SoundButton
                label={`Ouvir ${object.word}`}
                color={cover}
                loading={isLoading}
                onClick={() => void speak(object.word, script.language)}
              />
              <div>
                <p
                  lang={script.language}
                  className="text-text-primary text-[22px] leading-tight font-bold"
                >
                  {object.word}
                </p>
                <p className="text-text-secondary text-[16px]">{object.pt}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void speak(object.sentence, script.language)}
              className="border-border bg-surface hover:border-primary focus-visible:ring-primary flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <Volume2
                size={20}
                className="text-text-secondary shrink-0"
                aria-label="Ouvir a frase"
              />
              <span>
                <span
                  lang={script.language}
                  className="text-text-primary block text-[17px] font-semibold"
                >
                  {object.sentence}
                </span>
                <span className="text-text-secondary block text-[15px]">{object.sentencePt}</span>
              </span>
            </button>
            <p className="text-text-primary text-[16px]">{object.note}</p>
          </section>
        ) : (
          <TucaSays expression="feliz">
            Toque nos pontos da cena para descobrir as {total} palavras novas.
          </TucaSays>
        )}
      </SceneLayout>
      <NextBar
        label={stage.cta}
        disabledLabel={
          left > 0
            ? left === 1
              ? 'Falta descobrir 1 palavra'
              : `Faltam descobrir ${left} palavras`
            : null
        }
        onClick={onNext}
      />
    </div>
  );
}
