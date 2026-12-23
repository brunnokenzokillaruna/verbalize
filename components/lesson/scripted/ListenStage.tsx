'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Loader2, Pause, Play } from 'lucide-react';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import type { StageOf } from '@/lib/lessonScripts/schema';
import type { StageProps } from './types';
import { FOCUS_RING, NextBar, OptionButton, TucaSays } from './ui';

const BARS = Array.from(
  { length: 40 },
  (_, i) => 22 + Math.abs(Math.sin(i * 1.7) * 48 + Math.sin(i * 0.6) * 30),
);

/** Item id of the "which words did you hear" question, for the lesson checks. */
const HEARD_ITEM = 'ouvir';

export function ListenStage({
  script,
  stage,
  audio,
  onItem,
  onNext,
}: StageProps<StageOf<'listen'>>) {
  const { play } = useSoundEffects();
  const [picked, setPicked] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  const missing = stage.answers.filter((a) => !picked.includes(a));
  const extra = picked.filter((p) => !stage.answers.includes(p));
  const allRight = missing.length === 0 && extra.length === 0;
  const heard = audio.lineIndex < 0 ? 0 : (audio.lineIndex + 1) / script.dialogue.length;

  function toggle(option: string) {
    setPicked((now) => (now.includes(option) ? now.filter((o) => o !== option) : [...now, option]));
  }

  function check() {
    setChecked(true);
    play(allRight ? 'correct' : 'incorrect');
    onItem({ itemId: HEARD_ITEM, firstTry: allRight });
  }

  return (
    <div className="flex flex-col gap-6">
      <section
        className="text-branco overflow-hidden rounded-3xl text-center"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--type-cover-red) 30%, var(--color-preto))',
        }}
      >
        <div className="relative aspect-[4/3] w-full sm:aspect-[21/9]">
          <Image
            src={stage.image}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 848px, 100vw"
            className="object-cover object-[50%_35%]"
          />
        </div>
        <div className="flex flex-col items-center gap-5 px-5 pt-5 pb-6">
          <div>
            <h1 className="font-display text-[26px] leading-tight font-bold">{stage.title}</h1>
            <p className="mx-auto mt-1 max-w-md text-[15px] opacity-85">{stage.subtitle}</p>
          </div>
          <div
            className="flex h-12 w-full max-w-sm items-center justify-center gap-[3px]"
            aria-hidden
          >
            {BARS.map((height, i) => (
              <span
                key={i}
                className="w-1 rounded-full transition-colors duration-300"
                style={{
                  height: `${Math.min(height, 100)}%`,
                  backgroundColor:
                    i / BARS.length < heard
                      ? 'var(--color-amarelo-400)'
                      : 'rgb(255 255 255 / 0.32)',
                }}
              />
            ))}
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => audio.play({ slow: true })}
              disabled={audio.isLoading}
              className={`border-branco/50 min-h-11 rounded-full border px-5 text-[15px] font-semibold disabled:opacity-60 ${FOCUS_RING}`}
            >
              Ouvir devagar
            </button>
            <button
              type="button"
              onClick={() => (audio.isPlaying ? audio.stop() : audio.play())}
              disabled={audio.isLoading}
              aria-label={audio.isPlaying ? 'Parar a cena' : 'Ouvir a cena'}
              className={`bg-branco grid h-16 w-16 place-items-center rounded-full ${FOCUS_RING}`}
              style={{ color: 'var(--type-cover-red)' }}
            >
              {audio.isLoading ? (
                <Loader2 size={28} className="animate-spin" />
              ) : audio.isPlaying ? (
                <Pause size={28} fill="currentColor" />
              ) : (
                <Play size={28} fill="currentColor" className="ml-1" />
              )}
            </button>
          </div>
          {audio.failed && (
            <p role="alert" className="text-[15px]">
              O áudio não carregou. Toque no botão para tentar de novo, ou siga e leia o diálogo.
            </p>
          )}
        </div>
      </section>

      <fieldset className="flex flex-col gap-3">
        <legend className="text-text-primary mb-3 text-[18px] font-bold">{stage.prompt}</legend>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {stage.options.map((option) => {
            const isPicked = picked.includes(option);
            const isAnswer = stage.answers.includes(option);
            const state = !checked
              ? isPicked
                ? 'selected'
                : 'idle'
              : isAnswer
                ? 'right'
                : isPicked
                  ? 'wrong'
                  : 'idle';
            return (
              <OptionButton
                key={option}
                lang={script.language}
                state={state}
                pressed={isPicked}
                disabled={checked}
                onClick={() => toggle(option)}
              >
                {option}
              </OptionButton>
            );
          })}
        </div>
      </fieldset>

      {checked && (
        <TucaSays expression={allRight ? 'feliz' : 'quase'}>
          {allRight
            ? 'Ouvido afiado! Você pegou todas.'
            : [
                missing.length > 0 && `Faltou: ${missing.join(', ')}.`,
                extra.length > 0 && `Não apareceu: ${extra.join(', ')}.`,
              ]
                .filter(Boolean)
                .join(' ')}
        </TucaSays>
      )}

      {checked || audio.failed ? (
        <NextBar label={stage.cta} onClick={onNext} />
      ) : (
        <NextBar
          label="Conferir"
          onClick={check}
          disabledLabel={picked.length === 0 ? 'Ouça e marque as palavras' : null}
        />
      )}
    </div>
  );
}
