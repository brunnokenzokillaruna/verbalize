'use client';

import { useState } from 'react';
import { fillGap } from '@/lib/lessonScripts/fillGap';
import { OptionButton, TucaSays } from './ui';

/** One sentence with a gap, filled in place: the right answer lands where the gap was. */
export function GapCard({
  item,
  clue,
  color,
  language,
  solved,
  onRight,
  onWrong,
}: {
  item: { sentence: string; pt: string; options: string[]; answer: string; hint: string };
  /** What the sentence starts from ("le café"), when it does not show it. */
  clue: string | null;
  color: string;
  language: string;
  solved: boolean;
  onRight: (sentence: string) => void;
  onWrong: () => void;
}) {
  const [wrong, setWrong] = useState<string[]>([]);
  const [before, after] = item.sentence.split('___');
  const joins = solved && item.answer.endsWith("'");

  return (
    <div className="short:gap-3 flex flex-col gap-4">
      <section
        className="text-branco short:py-3 rounded-3xl px-5 py-4"
        style={{ backgroundColor: color }}
      >
        {clue && (
          <p className="mb-2 text-[16px]">
            Pista: <strong lang={language}>{clue}</strong>
          </p>
        )}
        <p lang={language} className="text-[24px] leading-snug font-bold">
          {before}
          {solved ? (
            <span className="bg-branco text-preto animate-pop inline-block rounded-lg px-2">
              {item.answer}
            </span>
          ) : (
            <span
              role="img"
              aria-label="lacuna"
              className="inline-block w-16 shadow-[inset_0_-3px_0_var(--color-branco)]"
            >
              &nbsp;
            </span>
          )}
          {joins ? after.trimStart() : after}
        </p>
        <p className="mt-1 text-[16px]">{item.pt}</p>
      </section>
      <div className="grid grid-cols-3 gap-2.5">
        {item.options.map((option) => {
          const right = solved && option === item.answer;
          return (
            <OptionButton
              key={option}
              lang={language}
              className="px-1.5"
              state={right ? 'right' : wrong.includes(option) ? 'wrong' : 'idle'}
              disabled={solved || wrong.includes(option)}
              onClick={() => {
                if (option === item.answer) return onRight(fillGap(item.sentence, option));
                setWrong((now) => [...now, option]);
                onWrong();
              }}
            >
              {option}
            </OptionButton>
          );
        })}
      </div>
      {!solved && wrong.length > 0 && <TucaSays expression="quase">{item.hint}</TucaSays>}
    </div>
  );
}
