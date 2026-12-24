'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Volume2 } from 'lucide-react';
import { useAudio } from '@/hooks/useAudio';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import type { StageOf } from '@/lib/lessonScripts/schema';
import { praise } from '@/lib/tucaFalas';
import { ChoiceQuestion } from './ChoiceQuestion';
import { FreePrompt, type FreeAnswer } from './FreePrompt';
import { STAGE } from './LessonFrame';
import { Picture, PictureLayout } from './Picture';
import { getLessonTypeTheme } from './theme';
import type { StageProps } from './types';
import { useFirstTry } from './useFirstTry';
import { useSteps } from './useSteps';
import { FOCUS_RING, NextBar, OptionButton, SoundButton, StageTitle, TucaSays } from './ui';
import { getSceneVoice } from './voices';

export function HunchStage({ script, stage, onItem, onNext }: StageProps<StageOf<'hunch'>>) {
  const { cover } = getLessonTypeTheme(script.tag);
  const { speak, isLoading } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  const { miss, done } = useFirstTry(onItem);
  const [solved, setSolved] = useState(false);
  const [missed, setMissed] = useState(false);
  const { item } = stage;

  return (
    <div className={STAGE}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <StageTitle sub={stage.literal}>{stage.title}</StageTitle>
        </div>
        <SoundButton
          label={`Ouvir ${stage.expression}`}
          color={cover}
          loading={isLoading}
          onClick={() => void speak(stage.expression, script.language)}
        />
      </div>
      <PictureLayout picture={<Picture src={stage.image} />}>
        <h2 className="text-text-primary text-[19px] font-bold">{item.question}</h2>
        <ChoiceQuestion
          options={item.options}
          answer={item.answer}
          solved={solved}
          onRight={() => {
            done(item.id);
            setSolved(true);
          }}
          onWrong={() => {
            miss(item.id);
            setMissed(true);
          }}
        />
        {(solved || missed) && (
          <TucaSays expression={solved ? 'feliz' : 'pensativo'}>
            {solved ? item.right : item.hint}
          </TucaSays>
        )}
      </PictureLayout>
      <NextBar
        label={stage.cta}
        disabledLabel={solved ? null : 'Dê o seu palpite'}
        onClick={onNext}
      />
    </div>
  );
}

export function OriginStage({ script, stage, onNext }: StageProps<StageOf<'origin'>>) {
  const { cover, ink } = getLessonTypeTheme(script.tag);
  const { play } = useSoundEffects();
  const { speak } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  const [seen, setSeen] = useState<number[]>([]);
  const [current, setCurrent] = useState<number | null>(null);
  const card = current === null ? null : stage.cards[current];
  const left = stage.cards.length - seen.length;

  return (
    <div className={STAGE}>
      <StageTitle sub={stage.subtitle}>{stage.title}</StageTitle>
      <ul className="grid auto-rows-fr grid-cols-2 gap-2.5">
        {stage.cards.map((c, i) => (
          <li key={c.phrase} className="flex">
            <button
              type="button"
              aria-pressed={current === i}
              onClick={() => {
                if (current !== i) play('tap');
                setCurrent(i);
                setSeen((now) => (now.includes(i) ? now : [...now, i]));
                void speak(c.phrase, script.language);
              }}
              className={`flex min-h-16 w-full items-center justify-between gap-2 rounded-2xl border-2 px-3.5 py-2.5 text-left transition-colors ${
                seen.includes(i) ? 'bg-surface text-text-primary' : 'text-branco border-transparent'
              } ${FOCUS_RING}`}
              style={
                seen.includes(i)
                  ? { borderColor: current === i ? ink : 'var(--color-border)' }
                  : { backgroundColor: cover }
              }
            >
              <span
                lang={script.language}
                className="font-display text-[18px] leading-tight font-bold"
              >
                {c.phrase}
              </span>
              <Volume2 size={18} className="shrink-0" aria-label="Ouvir" />
            </button>
          </li>
        ))}
      </ul>
      {card && (
        <section
          key={card.phrase}
          aria-live="polite"
          className="border-border bg-surface text-text-primary animate-pop flex flex-col gap-2.5 rounded-2xl border px-5 py-4"
        >
          <p className="text-[16px]">
            Ao pé da letra
            <strong className="block text-[21px] leading-tight" style={{ color: ink }}>
              “{card.literal}”
            </strong>
          </p>
          <p className="text-[16px]">
            Quer dizer
            <strong className="block text-[21px] leading-tight">{card.meaning}</strong>
          </p>
        </section>
      )}
      {card && (
        <TucaSays key={`tuca-${card.phrase}`} expression="feliz" tone="info">
          {card.story}
        </TucaSays>
      )}
      <NextBar
        label={stage.cta}
        disabledLabel={
          left > 0 ? (left === 1 ? 'Falta virar 1 carta' : `Faltam virar ${left} cartas`) : null
        }
        onClick={onNext}
      />
    </div>
  );
}

export function RegisterStage({
  script,
  stage,
  onItem,
  onDetail,
  onNext,
}: StageProps<StageOf<'register'>>) {
  const { cover } = getLessonTypeTheme(script.tag);
  const { play } = useSoundEffects();
  const { speak, isLoading } = useAudio(getSceneVoice(script.language, 'Camille'));
  const [picked, setPicked] = useState<boolean | null>(null);
  const [scaling, setScaling] = useState(false);
  const { item, index, isLast, solved, setSolved, next } = useSteps(
    stage.items,
    'Situação',
    onDetail,
    onNext,
  );
  const right = picked === item.fits;

  function pick(fits: boolean) {
    const isRight = fits === item.fits;
    setPicked(fits);
    setSolved(true);
    play(isRight ? 'correct' : 'incorrect');
    onItem({ itemId: item.id, firstTry: isRight });
  }

  const state = (fits: boolean) =>
    !solved ? 'idle' : fits === item.fits ? 'right' : picked === fits ? 'wrong' : 'idle';

  if (scaling) {
    return (
      <div className={STAGE}>
        <StageTitle>
          {`Do mais ${stage.scale.from.toLowerCase()} ao mais ${stage.scale.to.toLowerCase()}`}
        </StageTitle>
        <section aria-label={`Do mais ${stage.scale.from} ao mais ${stage.scale.to}`}>
          <div className="text-text-primary flex justify-between text-[15px] font-bold">
            <span>{stage.scale.from}</span>
            <span>{stage.scale.to}</span>
          </div>
          <ul className="mt-2 flex flex-col gap-3">
            {stage.scale.marks.map((mark) => (
              <li key={mark.phrase}>
                <div
                  className="relative h-2.5 rounded-full"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${cover} 25%, var(--color-surface))`,
                  }}
                  aria-hidden
                >
                  <span
                    className="border-surface absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px]"
                    style={{ left: `${mark.at}%`, backgroundColor: cover }}
                  />
                </div>
                <p lang={script.language} className="text-text-primary mt-1.5 text-[15px]">
                  {mark.phrase}
                </p>
              </li>
            ))}
          </ul>
        </section>
        <TucaSays expression="feliz" tone="info">
          Na dúvida, vá pela forma mais educada. Gentileza nunca atrapalha!
        </TucaSays>
        <NextBar label={stage.cta} onClick={onNext} />
      </div>
    );
  }

  return (
    <div className={STAGE}>
      <StageTitle sub={stage.subtitle}>{stage.title}</StageTitle>
      <section className="text-branco rounded-3xl p-4" style={{ backgroundColor: cover }}>
        <p className="px-1 text-[16px] font-bold">{item.to}</p>
        <div className="bg-surface mt-3 flex items-center gap-3 rounded-2xl px-4 py-4">
          <div className="min-w-0 flex-1">
            <p lang={script.language} className="text-text-primary text-[20px] font-bold">
              {item.says}
            </p>
            <p className="text-text-secondary text-[15px]">{item.pt}</p>
          </div>
          <SoundButton
            label="Ouvir a frase"
            size={44}
            color={cover}
            loading={isLoading}
            onClick={() => void speak(item.says, script.language)}
          />
        </div>
      </section>
      <div className="grid grid-cols-2 gap-3">
        <OptionButton
          className="min-h-16"
          state={state(true)}
          disabled={solved}
          onClick={() => pick(true)}
        >
          Pode usar
        </OptionButton>
        <OptionButton
          className="min-h-16"
          state={state(false)}
          disabled={solved}
          onClick={() => pick(false)}
        >
          Melhor não
        </OptionButton>
      </div>
      {solved && (
        <TucaSays expression={right ? 'feliz' : 'quase'}>
          <strong>{right ? praise(index) : item.fits ? 'Pode usar, sim.' : 'Melhor não.'}</strong>{' '}
          {item.explain}
        </TucaSays>
      )}
      <NextBar
        label={isLast ? 'Ver as frases lado a lado' : 'Próxima situação'}
        disabledLabel={solved ? null : 'Dá para falar assim?'}
        onClick={() => {
          if (isLast) return setScaling(true);
          setPicked(null);
          next();
        }}
      />
    </div>
  );
}

export function ChatStage({
  script,
  stage,
  onItem,
  onDetail,
  onNext,
}: StageProps<StageOf<'chat'>>) {
  const { cover } = getLessonTypeTheme(script.tag);
  const { miss, done } = useFirstTry(onItem);
  const contact = script.cast.find((c) => c.name === stage.contact);
  const { speak } = useAudio(getSceneVoice(script.language, stage.contact));
  const [sent, setSent] = useState<string[]>([]);
  const [missed, setMissed] = useState(false);
  const [polished, setPolished] = useState<string | undefined>();
  const history = useRef<HTMLOListElement>(null);
  const messages = [...stage.turns, stage.last];
  const total = messages.length;
  const index = sent.length;
  const turn = stage.turns[index];
  const finished = index === total;

  useEffect(
    () => onDetail(`Mensagem ${Math.min(index + 1, total)} de ${total}`),
    [index, total, onDetail],
  );
  useEffect(() => {
    if (history.current) history.current.scrollTop = history.current.scrollHeight;
  }, [index, missed]);

  const answerLast = useCallback((answer: FreeAnswer) => {
    setPolished(answer.polished);
    setSent((now) => [...now, answer.said]);
  }, []);

  return (
    <div className={STAGE}>
      <section className="border-border flex min-h-44 flex-1 flex-col overflow-hidden rounded-3xl border">
        <header className="bg-surface border-border flex items-center gap-3 border-b px-4 py-2">
          {contact && (
            <Image
              src={contact.image}
              alt=""
              width={44}
              height={44}
              className="h-11 w-11 rounded-full object-cover"
            />
          )}
          <div>
            <h1 className="text-text-primary text-[17px] leading-tight font-bold">
              {stage.contact}
            </h1>
            <p className="text-text-secondary text-[15px] leading-tight">{stage.about}</p>
          </div>
        </header>
        <ol
          ref={history}
          className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-3 py-3 sm:px-5 [&>:first-child]:mt-auto"
          style={{ backgroundColor: `color-mix(in srgb, ${cover} 14%, var(--color-bg))` }}
        >
          {messages.slice(0, index + 1).map((m, i) => (
            <li key={m.incoming} className="flex shrink-0 flex-col gap-2.5">
              <button
                type="button"
                onClick={() => void speak(m.incoming, script.language)}
                className={`bg-surface animate-pop flex max-w-[85%] items-center gap-3 self-start rounded-2xl rounded-bl-sm px-3.5 py-2 text-left ${FOCUS_RING}`}
              >
                <span>
                  <span
                    lang={script.language}
                    className="text-text-primary block text-[17px] leading-snug"
                  >
                    {m.incoming}
                  </span>
                  <span className="text-text-secondary block text-[15px]">{m.incomingPt}</span>
                </span>
                <Volume2 size={18} className="text-text-secondary shrink-0" aria-label="Ouvir" />
              </button>
              {i < index && (
                <p
                  lang={script.language}
                  className="text-branco animate-pop max-w-[85%] self-end rounded-2xl rounded-br-sm px-3.5 py-2 text-[17px] leading-snug"
                  style={{ backgroundColor: cover }}
                >
                  {sent[i]}
                </p>
              )}
            </li>
          ))}
        </ol>
      </section>
      <div className="flex shrink-0 flex-col gap-3">
        {finished ? (
          <TucaSays expression="animado">
            {polished && (
              <span className="mb-1 block">
                Boa! Fica ainda melhor assim: <strong lang={script.language}>{polished}</strong>
              </span>
            )}
            {stage.done}
          </TucaSays>
        ) : turn ? (
          <>
            <h2 className="text-text-primary text-[18px] font-bold">O que você responde?</h2>
            <ChoiceQuestion
              key={turn.id}
              options={turn.options}
              answer={turn.answer}
              solved={false}
              lang={script.language}
              onRight={() => {
                done(turn.id);
                setMissed(false);
                setSent((now) => [...now, turn.options[turn.answer]]);
              }}
              onWrong={() => {
                miss(turn.id);
                setMissed(true);
              }}
            />
            {missed && <TucaSays expression="quase">{turn.hint}</TucaSays>}
          </>
        ) : (
          <>
            <h2 className="text-text-primary text-[18px] font-bold">{stage.last.prompt.task}</h2>
            <FreePrompt
              id={stage.last.prompt.id}
              prompt={stage.last.prompt}
              language={script.language}
              color={cover}
              miss={miss}
              done={done}
              onAnswer={answerLast}
            />
          </>
        )}
      </div>
      <NextBar
        label={stage.cta}
        disabledLabel={finished ? null : 'Responda à mensagem'}
        onClick={onNext}
      />
    </div>
  );
}
