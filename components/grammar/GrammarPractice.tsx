'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronRight, RotateCcw } from 'lucide-react';
import { ChoiceQuestion } from '@/components/lesson/scripted/ChoiceQuestion';
import { Tuca } from '@/components/mascot/Tuca';
import { fillGap } from '@/lib/lessonScripts/fillGap';
import type { GrammarPracticeItem } from '@/lib/grammarGuide/schema';
import { GrammarText } from './GrammarText';

type GrammarPracticeProps = {
  items: GrammarPracticeItem[];
  onSpeak: (text: string) => void;
  /** Leaves the practice at its end. */
  onDone: () => void;
};

/** One gap at a time, with a clue after a mistake and the reason after the right answer. */
export function GrammarPractice({ items, onSpeak, onDone }: GrammarPracticeProps) {
  const [index, setIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const [missed, setMissed] = useState<string[]>([]);
  const nextRef = useRef<HTMLButtonElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const item = items[index];

  const hinted = !!item && missed.includes(item.id);

  // The clue and the button appear below the options: bring them into view on phones.
  useEffect(() => {
    const target = solved ? nextRef.current : hinted ? tipRef.current : null;
    target?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [solved, hinted]);

  if (!item) {
    const right = items.length - missed.length;
    return (
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <Tuca size={128} expression="animado" motion="comemorar" />
        <h3 className="vb-title">
          {right} de {items.length} de primeira
        </h3>
        <p className="gr-text max-w-xs">
          {missed.length === 0
            ? 'Nenhum tropeço! Essa regra já é sua.'
            : 'Quer tentar de novo? A segunda volta costuma ser bem mais fácil.'}
        </p>
        <div className="flex w-full max-w-xs gap-2.5">
          <button
            type="button"
            className="pp-ghost-btn"
            onClick={() => {
              setIndex(0);
              setMissed([]);
            }}
          >
            <RotateCcw size={17} aria-hidden="true" />
            Refazer
          </button>
          <button type="button" className="pp-cta" onClick={onDone}>
            Ver outro assunto
          </button>
        </div>
      </div>
    );
  }

  const [before, after] = item.sentence.split('___');
  return (
    <div className="flex flex-col gap-4">
      <p className="gr-count">
        Frase {index + 1} de {items.length}
      </p>
      <div>
        <p lang="fr" className="gr-gap">
          {solved ? (
            fillGap(item.sentence, item.answer)
          ) : (
            <>
              {before}
              <span className="gr-blank" role="img" aria-label="espaço para completar" />
              {after}
            </>
          )}
        </p>
        <p className="gr-pt">{item.pt}</p>
      </div>
      <ChoiceQuestion
        key={item.id}
        lang="fr"
        options={item.options}
        answer={item.options.indexOf(item.answer)}
        solved={solved}
        onRight={() => {
          setSolved(true);
          onSpeak(fillGap(item.sentence, item.answer));
        }}
        onWrong={() => setMissed((now) => (now.includes(item.id) ? now : [...now, item.id]))}
      />
      <div ref={tipRef} role="status">
        {(solved || hinted) && (
          <div className="gr-tip" data-tone={solved ? 'good' : 'almost'}>
            <Tuca
              variant="cabeca"
              size={56}
              expression={solved ? 'feliz' : 'quase'}
              motion="nenhum"
              className="shrink-0"
            />
            <p>
              <GrammarText>{solved ? item.right : item.hint}</GrammarText>
            </p>
          </div>
        )}
      </div>
      {solved && (
        <button
          ref={nextRef}
          type="button"
          className="pp-cta inline-flex flex-none items-center justify-center gap-1.5"
          onClick={() => {
            setSolved(false);
            setIndex(index + 1);
          }}
        >
          {index === items.length - 1 ? 'Ver resultado' : 'Próxima frase'}
          <ChevronRight size={20} strokeWidth={2.4} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
