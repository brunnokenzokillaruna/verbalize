'use client';

import { useState } from 'react';
import { fillGap } from '@/lib/lessonScripts/fillGap';
import { OptionButton, TucaSays } from './ui';

/** A sentence with one gap. Wrong options stay marked until the right one is found. */
export function GapQuestion({
  item,
  language,
  onRight,
  onWrong,
}: {
  item: { sentence: string; pt: string; options: string[]; answer: string; hint: string };
  language: string;
  onRight: (sentence: string) => void;
  onWrong: () => void;
}) {
  const [wrong, setWrong] = useState<string[]>([]);
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p lang={language} className="text-text-primary text-[22px] font-bold">
          {item.sentence}
        </p>
        <p className="text-text-secondary text-[16px]">{item.pt}</p>
      </div>
      <div className="grid grid-cols-3 gap-2.5">
        {item.options.map((option) => (
          <OptionButton
            key={option}
            lang={language}
            className="px-1.5"
            state={wrong.includes(option) ? 'wrong' : 'idle'}
            disabled={wrong.includes(option)}
            onClick={() => {
              if (option === item.answer) return onRight(fillGap(item.sentence, option));
              setWrong((now) => [...now, option]);
              onWrong();
            }}
          >
            {option}
          </OptionButton>
        ))}
      </div>
      {wrong.length > 0 && <TucaSays expression="quase">{item.hint}</TucaSays>}
    </div>
  );
}
