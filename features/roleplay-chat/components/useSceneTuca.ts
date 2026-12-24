'use client';

import { useEffect, useRef, useState } from 'react';
import type { TucaExpression, TucaMotion } from '@/components/mascot/Tuca';

type Line = { text: string; expression: TucaExpression };

/** Tuca's tips before a conversation. He only changes the line when touched. */
const TIPS: Line[] = [
  { text: 'Escolha a cena e fale do seu jeito. Pode errar à vontade!', expression: 'animado' },
  { text: 'Travou? Dá para pedir ajuda no meio da conversa.', expression: 'piscadinha' },
  { text: 'Fale alto e sem pressa. O personagem espera você terminar.', expression: 'feliz' },
];

export function useSceneTuca(fixedLine?: Line) {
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
  return { line: fixedLine ?? TIPS[index % TIPS.length]!, motion, poke };
}
