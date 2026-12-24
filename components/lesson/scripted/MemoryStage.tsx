'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Ticket } from 'lucide-react';
import { useAudio } from '@/hooks/useAudio';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import type { StageOf } from '@/lib/lessonScripts/schema';
import { praise } from '@/lib/tucaFalas';
import { STAGE } from './LessonFrame';
import { getLessonTypeTheme } from './theme';
import type { StageProps } from './types';
import { useFirstTry } from './useFirstTry';
import { FOCUS_RING, NextBar, OptionButton, StageTitle, TucaSays } from './ui';
import { getSceneVoice } from './voices';

interface Card {
  key: string;
  word: string;
  /** Null on the card that shows the word. */
  image: string | null;
  pt: string;
}

function shuffled<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function MemoryStage(props: StageProps<StageOf<'memory'>>) {
  const [round, setRound] = useState<'cards' | 'articles'>('cards');
  const { articles } = props.stage;
  return round === 'articles' && articles ? (
    <ArticlesRound {...props} articles={articles} />
  ) : (
    <CardsRound {...props} onNext={articles ? () => setRound('articles') : props.onNext} />
  );
}

function CardsRound({ script, stage, onDetail, onNext }: StageProps<StageOf<'memory'>>) {
  const { cover } = getLessonTypeTheme(script.tag);
  const { play } = useSoundEffects();
  const { speak } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  const [cards] = useState<Card[]>(() =>
    shuffled(
      (script.scene?.objects ?? [])
        .filter((o) => !stage.words || stage.words.includes(o.word))
        .flatMap((o) => [
          { key: `${o.word}-image`, word: o.word, image: o.image, pt: o.pt },
          { key: `${o.word}-word`, word: o.word, image: null, pt: o.pt },
        ]),
    ),
  );
  const [open, setOpen] = useState<Card[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const total = cards.length / 2;

  useEffect(
    () => onDetail(`${matched.length} de ${total} pares`),
    [matched.length, total, onDetail],
  );

  // Two different cards stay up just long enough to be remembered.
  useEffect(() => {
    if (open.length < 2) return;
    const timer = window.setTimeout(() => setOpen([]), 1100);
    return () => window.clearTimeout(timer);
  }, [open]);

  function flip(card: Card) {
    if (matched.includes(card.word) || open.some((c) => c.key === card.key)) return;
    // A third tap turns the previous pair back down at once: no waiting.
    if (open.length !== 1) {
      play('tap');
      setOpen([card]);
      return;
    }
    if (open[0].word === card.word) {
      play('correct');
      void speak(card.word, script.language);
      setMatched([...matched, card.word]);
      setOpen([]);
    } else {
      play('tap');
      setOpen([open[0], card]);
    }
  }

  return (
    <div className={STAGE}>
      <StageTitle>{stage.title}</StageTitle>
      <div className="mx-auto flex w-full max-w-md flex-wrap justify-center gap-2.5 md:max-w-2xl">
        {cards.map((card, i) => {
          const done = matched.includes(card.word);
          const up = done || open.some((c) => c.key === card.key);
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => flip(card)}
              aria-label={
                up
                  ? card.image
                    ? `Imagem: ${card.pt}`
                    : card.word
                  : `Carta ${i + 1}, virada para baixo`
              }
              className={`relative grid aspect-[4/5] w-[calc((100%-1.875rem)/4)] place-items-center rounded-xl border-2 border-b-4 p-1 transition-colors md:w-[calc((100%-2.5rem)/5)] ${
                done
                  ? `border-success ${card.image ? 'bg-branco' : 'bg-success-bg'}`
                  : up
                    ? `border-verb ${card.image ? 'bg-branco' : 'bg-surface'}`
                    : 'border-transparent'
              } ${FOCUS_RING}`}
              style={
                up ? undefined : { backgroundColor: cover, borderBottomColor: 'rgb(0 0 0 / 0.28)' }
              }
            >
              {!up ? (
                <Ticket size={30} className="text-branco/55" aria-hidden />
              ) : card.image ? (
                <Image src={card.image} alt="" fill sizes="160px" className="object-contain p-2" />
              ) : (
                <span
                  lang={script.language}
                  className="text-text-primary text-center text-[13px] leading-tight font-bold min-[380px]:text-[15px] sm:text-[18px]"
                >
                  {card.word}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <TucaSays expression={matched.length === total ? 'animado' : 'pensativo'}>
        {matched.length === total
          ? stage.articles
            ? 'Que memória! Achou todos os pares. Agora vêm os artigos.'
            : 'Que memória! Achou todos os pares. Agora, só de ouvido.'
          : matched.length === total - 1
            ? 'Só falta um par!'
            : 'Vire duas cartas: uma imagem e a palavra dela.'}
      </TucaSays>
      <NextBar
        label={stage.articles ? 'Continuar' : stage.cta}
        disabledLabel={matched.length < total ? `Ache os ${total} pares` : null}
        onClick={onNext}
      />
    </div>
  );
}

function ArticlesRound({
  script,
  stage,
  articles,
  onItem,
  onDetail,
  onNext,
}: StageProps<StageOf<'memory'>> & {
  articles: NonNullable<StageOf<'memory'>['articles']>;
}) {
  const { play } = useSoundEffects();
  const { speak } = useAudio(getSceneVoice(script.language, script.cast[0]?.name));
  const { miss, done } = useFirstTry(onItem);
  const { items, options, title } = articles;
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const item = items[index];
  const isLast = index === items.length - 1;
  const joined = item.answer.endsWith("'")
    ? `${item.answer}${item.noun}`
    : `${item.answer} ${item.noun}`;

  useEffect(
    () => onDetail(`Artigo ${index + 1} de ${items.length}`),
    [index, items.length, onDetail],
  );

  function choose(option: string) {
    if (option === item.answer) {
      play('correct');
      setSolved(true);
      done(item.id);
      void speak(joined, script.language);
    } else {
      play('incorrect');
      miss(item.id);
      setWrong((now) => [...now, option]);
    }
  }

  function next() {
    if (isLast) return onNext();
    setIndex(index + 1);
    setWrong([]);
    setSolved(false);
  }

  return (
    <div className={STAGE}>
      <StageTitle>{title}</StageTitle>
      <p
        lang={script.language}
        className="text-text-primary py-4 text-center text-[34px] font-bold"
      >
        {solved ? joined : `___ ${item.noun}`}
      </p>
      <div className="grid grid-cols-3 gap-2.5">
        {options.map((option) => (
          <OptionButton
            key={option}
            lang={script.language}
            className="text-[20px]"
            state={
              solved && option === item.answer ? 'right' : wrong.includes(option) ? 'wrong' : 'idle'
            }
            disabled={solved || wrong.includes(option)}
            onClick={() => choose(option)}
          >
            {option}
          </OptionButton>
        ))}
      </div>
      {(solved || wrong.length > 0) && (
        <TucaSays expression={solved ? 'feliz' : 'quase'}>
          {solved
            ? item.answer.endsWith("'")
              ? `${praise(index)} Antes de vogal ou de h mudo, le e la viram l'.`
              : `${praise(index)} É ${joined}.`
            : 'Quase! Feche os olhos e lembre do rótulo que estava na cena.'}
        </TucaSays>
      )}
      <NextBar
        label={isLast ? stage.cta : 'Próxima'}
        disabledLabel={solved ? null : 'Escolha o artigo'}
        onClick={next}
      />
    </div>
  );
}
