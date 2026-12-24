'use client';

import { useEffect, useRef, useState } from 'react';
import type { TucaExpression, TucaMotion } from '@/components/mascot/Tuca';

export type TucaLine = { text: string; expression: TucaExpression };

/**
 * Tuca's lines on a page where people work: he only says the next one when touched.
 * `tips` must have at least one line. `fixedLine` replaces them while it is set.
 */
export function useTucaTips(tips: readonly TucaLine[], fixedLine?: TucaLine) {
  const [index, setIndex] = useState(0);
  const [jumping, setJumping] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const poke = () => {
    setIndex((i) => i + 1);
    setJumping(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setJumping(false), 900);
  };
  const motion: TucaMotion = jumping ? 'comemorar' : 'parado';
  return { line: fixedLine ?? tips[index % tips.length]!, motion, poke };
}
