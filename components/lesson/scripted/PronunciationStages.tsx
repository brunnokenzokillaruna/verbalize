'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2, Play, Volume2 } from 'lucide-react';
import { useAudio } from '@/hooks/useAudio';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { splitMarks, withoutMarks } from '@/lib/lessonScripts/marks';
import type { StageOf } from '@/lib/lessonScripts/schema';
import { praise } from '@/lib/tucaFalas';
import { useLessonStore } from '@/store/lessonStore';
import { MicRow } from './MicRow';
import { MouthDrawing } from './MouthDrawing';
import { STAGE } from './LessonFrame';
import { getLessonTypeTheme } from './theme';
import type { StageProps } from './types';
import { useSteps } from './useSteps';
import { useVoiceTake, type HeardWord } from './useVoiceTake';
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

const SLOW = 0.7;

export function ContrastStage({
  script,
  stage,
  onItem,
  onDetail,
  onNext,
}: StageProps<StageOf<'contrast'>>) {
  const { cover } = getLessonTypeTheme(script.tag);
  const { play } = useSoundEffects();
  const { speak, isLoading } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  const [picked, setPicked] = useState<number | null>(null);
  const [heard, setHeard] = useState(false);
  const { item, index, isLast, solved, setSolved, next } = useSteps(
    stage.items,
    'Som',
    onDetail,
    onNext,
  );
  const target = item.options[item.answer];
  const right = picked === item.answer;

  function listen() {
    setHeard(true);
    void speak(target.word, script.language);
  }

  function pick(i: number) {
    if (solved) return void speak(item.options[i].word, script.language);
    const isRight = i === item.answer;
    setPicked(i);
    setSolved(true);
    play(isRight ? 'correct' : 'incorrect');
    onItem({ itemId: item.id, firstTry: isRight });
  }

  return (
    <div className={STAGE}>
      <StageTitle sub={stage.subtitle}>{stage.title}</StageTitle>
      <button
        type="button"
        onClick={listen}
        disabled={isLoading}
        aria-label="Ouvir a palavra"
        className={`text-branco mx-auto grid h-24 w-24 shrink-0 place-items-center rounded-full shadow-lg ${FOCUS_RING}`}
        style={{ backgroundColor: cover }}
      >
        {isLoading ? (
          <Loader2 size={44} className="animate-spin" />
        ) : (
          <Play size={46} fill="currentColor" className="ml-1.5" />
        )}
      </button>
      <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-3">
        {item.options.map((option, i) => (
          <OptionButton
            key={option.word}
            className="min-h-28"
            disabled={!heard && !solved}
            state={!solved ? 'idle' : i === item.answer ? 'right' : picked === i ? 'wrong' : 'idle'}
            onClick={() => pick(i)}
          >
            <span lang={script.language} className="font-display block text-[30px] font-bold">
              {option.word}
            </span>
            <span className="text-text-secondary block text-[15px] font-normal">{option.pt}</span>
          </OptionButton>
        ))}
      </div>
      {solved && (
        <TucaSays expression={right ? 'feliz' : 'quase'}>
          <strong>
            {right ? praise(index) : 'Quase! Era'} <span lang={script.language}>{target.word}</span>.
          </strong>{' '}
          {right ? 'Toque nas duas palavras para comparar.' : stage.hint}
        </TucaSays>
      )}
      <NextBar
        label={isLast ? stage.cta : 'Próximo som'}
        disabledLabel={solved ? null : heard ? 'Qual das duas foi?' : 'Toque para ouvir'}
        onClick={() => {
          setPicked(null);
          setHeard(false);
          next();
        }}
      />
    </div>
  );
}

export function MouthStage({ script, stage, onNext }: StageProps<StageOf<'mouth'>>) {
  const { cover } = getLessonTypeTheme(script.tag);
  const { speak } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  const [view, setView] = useState<'mouths' | 'trick' | 'spellings'>('mouths');
  const hasSpellings = stage.spellings.length > 0;
  if (view === 'spellings') return <SpellingsView script={script} stage={stage} onNext={onNext} />;
  if (view === 'trick') {
    return (
      <div className={STAGE}>
        <StageTitle sub="Faça agora, em voz alta. Repita até o som sair fácil.">
          {stage.trickTitle}
        </StageTitle>
        <div className="mx-auto w-40 sm:w-52">
          <MouthDrawing tongue="front" nasal={stage.nasal} />
        </div>
        <ol
          className="text-branco flex flex-col gap-3 rounded-3xl px-5 py-4"
          style={{ backgroundColor: cover }}
        >
          {stage.trick.map((step, i) => (
            <li key={step} className="flex items-center gap-3 text-[17px]">
              <span className="bg-branco text-preto grid h-7 w-7 shrink-0 place-items-center rounded-full text-[15px] font-bold">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        <NextBar
          label={hasSpellings ? 'Ver como se escreve' : stage.cta}
          onClick={() => (hasSpellings ? setView('spellings') : onNext())}
        />
      </div>
    );
  }
  return (
    <div className={STAGE}>
      <StageTitle sub={stage.subtitle}>{stage.title}</StageTitle>
      <div className="grid grid-cols-2 gap-3">
        {stage.sounds.map((s) => (
          <button
            key={s.word}
            type="button"
            onClick={() => void speak(s.word, script.language)}
            className={`text-text-primary flex flex-col items-center overflow-hidden rounded-3xl px-2 pt-2 pb-3 ${FOCUS_RING}`}
            style={{
              backgroundColor: `color-mix(in srgb, ${
                s.tongue === 'front' ? cover : 'var(--type-cover-blue)'
              } 14%, var(--color-surface))`,
            }}
          >
            <MouthDrawing tongue={s.tongue} nasal={stage.nasal} />
            <span className="mt-1 flex items-center gap-2">
              <span lang={script.language} className="font-display text-[28px] font-bold">
                {s.word}
              </span>
              <Volume2 size={20} aria-label="Ouvir" />
            </span>
            <span className="text-[16px] font-semibold">{s.caption}</span>
          </button>
        ))}
      </div>
      <NextBar label="Aprender o truque" onClick={() => setView('trick')} />
    </div>
  );
}

function SpellingsView({
  script,
  stage,
  onNext,
}: Pick<StageProps<StageOf<'mouth'>>, 'script' | 'stage' | 'onNext'>) {
  const { speak } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  return (
    <div className={STAGE}>
      <StageTitle
        sub={stage.spellingsSub ?? 'Cada combinação tem o seu som. Toque nas palavras para ouvir.'}
      >
        {stage.spellingsTitle ?? 'Como ler cada combinação'}
      </StageTitle>
      <ul className="border-border bg-surface divide-y divide-[var(--color-border)] rounded-2xl border">
        {stage.spellings.map((s) => (
          <li
            key={s.letters}
            className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-x-3 px-4 py-1 sm:grid-cols-[5rem_minmax(0,1fr)_auto]"
          >
            <strong lang={script.language} className="text-text-primary text-[20px]">
              {s.letters}
            </strong>
            <span className="text-text-primary text-[16px]">{s.sound}</span>
            <span className="col-start-2 flex flex-wrap gap-x-4 sm:col-start-3">
              {s.words.map((word) => (
                <button
                  key={word}
                  type="button"
                  onClick={() => void speak(word, script.language)}
                  className={`text-text-primary inline-flex min-h-8 items-center gap-1.5 rounded-lg text-[16px] font-semibold ${FOCUS_RING}`}
                >
                  <Volume2 size={16} aria-label="Ouvir" />
                  <span lang={script.language}>{word}</span>
                </button>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <NextBar label={stage.cta} onClick={onNext} />
    </div>
  );
}

function Marked({ text, markClass }: { text: string; markClass: string }) {
  return splitMarks(text).map((piece, i) =>
    piece.marked ? (
      <span key={i} className={markClass}>
        {piece.text}
      </span>
    ) : (
      piece.text
    ),
  );
}

function HeardWords({ words, language }: { words: HeardWord[]; language: string }) {
  return (
    <ul className="flex flex-wrap justify-center gap-2" aria-label="Palavras que eu entendi">
      {words.map((w, i) => (
        <li
          key={i}
          className={`text-text-primary rounded-xl border px-3 py-1.5 text-center ${
            w.understood ? 'border-success bg-success-bg' : 'border-warning-border bg-warning-bg'
          }`}
        >
          <span lang={language} className="block text-[17px] font-bold">
            {w.word}
          </span>
          <span className="block text-[14px]">{w.understood ? 'Entendi' : 'Não entendi'}</span>
        </li>
      ))}
    </ul>
  );
}

/** The learner's take on one sentence: native voice, own voice, and the words that got through. */
function VoiceTake({
  id,
  text,
  script,
  color,
  onItem,
  onReady,
}: {
  id: string;
  text: string;
  color: string;
  onReady: () => void;
} & Pick<StageProps<StageOf<'record'>>, 'script' | 'onItem'>) {
  const sentence = withoutMarks(text);
  const speakingDisabled = useLessonStore((s) => s.speakingDisabled);
  const { play } = useSoundEffects();
  const { speak, stop, isLoading } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  const onTake = useCallback(
    (all: boolean | null) => {
      if (all !== null) {
        play(all ? 'correct' : 'tap');
        onItem({ itemId: id, firstTry: all });
      }
      onReady();
    },
    [id, onItem, onReady, play],
  );
  const take = useVoiceTake(script.language, sentence, onTake);
  const canRecord = take.isSupported && !speakingDisabled;
  const recording = take.phase === 'recording';
  const busy = take.phase === 'starting' || take.phase === 'checking';
  const missed = take.words?.filter((w) => !w.understood) ?? [];

  useEffect(() => {
    if (!canRecord) onReady();
  }, [canRecord, onReady]);

  const listenButton = (
    <button
      type="button"
      className={`${QUIET_BUTTON} inline-flex items-center justify-center gap-1.5`}
      disabled={isLoading || recording}
      onClick={() => void speak(sentence, script.language)}
    >
      <Volume2 size={18} aria-hidden /> Ouvir
    </button>
  );
  const slowButton = (
    <button
      type="button"
      className={QUIET_BUTTON}
      disabled={isLoading || recording}
      onClick={() => void speak(sentence, script.language, SLOW)}
    >
      Devagar
    </button>
  );

  return (
    <div className="flex flex-col gap-3">
      {canRecord ? (
        <MicRow
          label={recording ? 'Parar de gravar' : 'Gravar a minha voz'}
          status={
            take.phase === 'checking'
              ? 'Conferindo…'
              : recording
                ? 'Gravando. Toque para terminar'
                : take.hasTake
                  ? 'Gravar de novo'
                  : 'Toque e fale'
          }
          color={color}
          busy={busy}
          recording={recording}
          onToggle={() => {
            stop();
            void take.toggle();
          }}
          left={
            <>
              {listenButton}
              {slowButton}
            </>
          }
          right={
            take.hasTake ? (
              <button
                type="button"
                className={`${QUIET_BUTTON} inline-flex items-center justify-center gap-1.5`}
                disabled={recording || busy}
                onClick={() => {
                  stop();
                  take.playMine();
                }}
              >
                <Play size={16} aria-hidden /> Minha voz
              </button>
            ) : (
              <button type="button" className={QUIET_BUTTON} disabled={recording} onClick={onReady}>
                Agora não posso
              </button>
            )
          }
        />
      ) : (
        <>
          <div className={BUTTON_PAIR}>
            {listenButton}
            {slowButton}
          </div>
          <p className="text-text-secondary text-center text-[15px]">
            Sem microfone agora: ouça e repita em voz alta.
          </p>
        </>
      )}
      {take.error && (
        <TucaSays expression="quase">
          <span role="alert">{take.error}</span>
        </TucaSays>
      )}
      {take.words && (
        <>
          <HeardWords words={take.words} language={script.language} />
          <TucaSays expression={missed.length === 0 ? 'animado' : 'quase'}>
            {missed.length === 0
              ? 'Entendi todas as palavras! Agora compare as duas vozes e repare no som.'
              : 'Está no caminho! Compare as duas vozes e grave de novo. Se preferir, pode seguir.'}
          </TucaSays>
        </>
      )}
    </div>
  );
}

export function RecordStage({
  script,
  stage,
  onItem,
  onDetail,
  onNext,
}: StageProps<StageOf<'record'>>) {
  const { cover, ink } = getLessonTypeTheme(script.tag);
  const { item, index, isLast, solved, setSolved, next } = useSteps(
    stage.items,
    'Frase',
    onDetail,
    onNext,
  );
  const ready = useCallback(() => setSolved(true), [setSolved]);

  return (
    <div className={STAGE}>
      <StageTitle>{stage.title}</StageTitle>
      <TucaSays key={`tip-${item.id}`} expression="feliz" tone="info">
        {index === 0 && `${stage.subtitle} `}
        {item.tip}
      </TucaSays>
      <section
        className="flex flex-col justify-center rounded-3xl px-5 py-5 text-center sm:py-8"
        style={{ backgroundColor: `color-mix(in srgb, ${cover} 12%, var(--color-surface))` }}
      >
        <p
          lang={script.language}
          className="font-display text-text-primary text-[26px] leading-snug font-bold text-balance"
        >
          <span style={{ '--mark': ink } as React.CSSProperties}>
            <Marked
              text={item.text}
              markClass="text-[var(--mark)] underline decoration-[3px] underline-offset-4"
            />
          </span>
        </p>
        <p className="text-text-secondary mt-1 text-[16px]">{item.pt}</p>
      </section>
      <VoiceTake
        key={item.id}
        id={item.id}
        text={item.text}
        script={script}
        color={cover}
        onItem={onItem}
        onReady={ready}
      />
      <NextBar
        label={isLast ? stage.cta : 'Próxima frase'}
        disabledLabel={solved ? null : 'Grave para continuar'}
        onClick={next}
      />
    </div>
  );
}

export function TwisterStage({ script, stage, onItem, onNext }: StageProps<StageOf<'twister'>>) {
  const { cover } = getLessonTypeTheme(script.tag);
  const [solved, setSolved] = useState(false);
  const ready = useCallback(() => setSolved(true), []);
  return (
    <div className={STAGE}>
      <section
        className="text-branco rounded-3xl px-5 py-6 text-center sm:py-10"
        style={{ backgroundColor: `color-mix(in srgb, ${cover} 72%, var(--color-preto))` }}
      >
        <h1 className="font-display text-[20px] font-bold">{stage.title}</h1>
        <p
          lang={script.language}
          className="font-display short:text-[28px] mt-2 text-[32px] leading-tight font-bold text-balance sm:text-[42px]"
        >
          <Marked text={stage.text} markClass="text-ocre-400" />
        </p>
        <p className="mt-2 text-[16px] opacity-90">{stage.pt}</p>
      </section>
      <TucaSays expression="animado" tone="info">
        {stage.subtitle} {stage.tip}
      </TucaSays>
      <VoiceTake
        id={stage.id}
        text={stage.text}
        script={script}
        color={cover}
        onItem={onItem}
        onReady={ready}
      />
      <NextBar
        label={stage.cta}
        disabledLabel={solved ? null : 'Grave para continuar'}
        onClick={onNext}
      />
    </div>
  );
}
