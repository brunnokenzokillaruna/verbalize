'use client';

import { useState } from 'react';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { OptionButton } from './ui';

/** Options in a column. Wrong ones stay marked until the right one is found. */
export function ChoiceQuestion({
  options,
  answer,
  solved,
  lang,
  className = '',
  onRight,
  onWrong,
}: {
  options: string[];
  answer: number;
  solved: boolean;
  lang?: string;
  className?: string;
  onRight: () => void;
  onWrong: () => void;
}) {
  const { play } = useSoundEffects();
  const [wrong, setWrong] = useState<number[]>([]);
  return (
    <div className="flex flex-col gap-2.5">
      {options.map((option, i) => (
        <OptionButton
          key={option}
          lang={lang}
          className={`text-left ${className}`}
          state={solved && i === answer ? 'right' : wrong.includes(i) ? 'wrong' : 'idle'}
          disabled={solved || wrong.includes(i)}
          onClick={() => {
            if (i === answer) {
              play('correct');
              return onRight();
            }
            play('incorrect');
            setWrong((now) => [...now, i]);
            onWrong();
          }}
        >
          {option}
        </OptionButton>
      ))}
    </div>
  );
}
