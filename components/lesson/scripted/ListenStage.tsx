'use client';

import { useState } from 'react';
import { Loader2, Pause, Play } from 'lucide-react';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import type { StageOf } from '@/lib/lessonScripts/schema';
import { STAGE } from './LessonFrame';
import { Picture } from './Picture';
import type { StageProps } from './types';
import { FOCUS_RING, NextBar, OptionButton, StageTitle, TucaSays } from './ui';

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
  const [marking, setMarking] = useState(false);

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

  const player = (big: boolean) => (
    <button
      type="button"
      onClick={() => (audio.isPlaying ? audio.stop() : audio.play())}
      disabled={audio.isLoading}
      aria-label={audio.isPlaying ? 'Parar a cena' : 'Ouvir a cena'}
      className={`bg-branco grid shrink-0 place-items-center rounded-full ${big ? 'h-16 w-16' : 'h-12 w-12'} ${FOCUS_RING}`}
      style={{ color: 'var(--type-cover-red)' }}
    >
      {audio.isLoading ? (
        <Loader2 size={big ? 28 : 22} className="animate-spin" />
      ) : audio.isPlaying ? (
        <Pause size={big ? 28 : 22} fill="currentColor" />
      ) : (
        <Play size={big ? 28 : 22} fill="currentColor" className="ml-0.5" />
      )}
    </button>
  );
  const slowButton = (
    <button
      type="button"
      onClick={() => audio.play({ slow: true })}
      disabled={audio.isLoading}
      className={`border-branco/50 min-h-11 shrink-0 rounded-full border px-4 text-[15px] font-semibold disabled:opacity-60 ${FOCUS_RING}`}
    >
      Devagar
    </button>
  );
  const wave = (
    <div className="flex h-9 min-w-0 flex-1 items-center gap-[2px] overflow-hidden" aria-hidden>
      {BARS.map((height, i) => (
        <span
          key={i}
          className="min-w-px flex-1 rounded-full transition-colors duration-300"
          style={{
            height: `${Math.min(height, 100)}%`,
            backgroundColor:
              i / BARS.length < heard ? 'var(--color-ocre-400)' : 'rgb(255 255 255 / 0.32)',
          }}
        />
      ))}
    </div>
  );
  const dark = {
    backgroundColor: 'color-mix(in srgb, var(--type-cover-red) 30%, var(--color-preto))',
  };
  const failed = audio.failed && (
    <TucaSays expression="quase">
      Ih, o áudio não carregou. Toque no botão para tentar de novo, ou siga e leia o diálogo.
    </TucaSays>
  );

  // First only the scene, then only the question: nothing competes with listening.
  if (!marking) {
    return (
      <div className={STAGE}>
        <StageTitle sub={stage.subtitle}>{stage.title}</StageTitle>
        <section
          className="text-branco flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl"
          style={dark}
        >
          <Picture src={stage.image} />
          <div className="flex items-center gap-3 px-4 py-4">
            {player(true)}
            {wave}
            {slowButton}
          </div>
        </section>
        {failed}
        <NextBar label="Marcar o que ouvi" onClick={() => setMarking(true)} />
      </div>
    );
  }

  return (
    <div className={STAGE}>
      <section
        className="text-branco flex items-center gap-3 rounded-2xl px-3 py-2.5"
        style={dark}
        aria-label="Ouvir a cena de novo"
      >
        {player(false)}
        {wave}
        {slowButton}
      </section>
      <StageTitle>{stage.prompt}</StageTitle>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3" role="group">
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
              className="min-h-14 text-[17px]"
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
      <TucaSays expression="feliz" tone="info">
        O que você pescou? Marque tudo o que ouviu. Pode repetir a cena à vontade!
      </TucaSays>
      {failed}

      {checked && (
        <TucaSays expression={allRight ? 'feliz' : 'quase'}>
          {allRight
            ? 'Que ouvido! Você pegou todas.'
            : [
                'Quase!',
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
          disabledLabel={picked.length === 0 ? 'Marque as palavras' : null}
        />
      )}
    </div>
  );
}
