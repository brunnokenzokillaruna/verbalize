'use client';

import { useEffect, useRef, useState } from 'react';
import { Tuca, type TucaExpression, type TucaMotion } from '@/components/mascot/Tuca';

type LandingLine = {
  title: string;
  text: string;
  /** The title is a foreign word, spelled the same in French and in English. */
  isWord?: boolean;
  expression?: TucaExpression;
};

/** Words a Portuguese speaker already half knows, with a push between them for who is still in doubt. */
const LINES: readonly LandingLine[] = [
  { title: 'possible', text: 'É “possível” em francês. Viu? Você já sabia!', isWord: true, expression: 'animado' },
  { title: 'nation', text: 'É “nação”. Quase todo “-ção” vira “-tion”. Que presente!', isWord: true },
  { title: 'Medo de errar?', text: 'Aqui a gente erra, ri e tenta de novo. Eu vou com você!', expression: 'piscadinha' },
  { title: 'restaurant', text: 'É “restaurante”. De fome você já não passa!', isWord: true, expression: 'piscadinha' },
  { title: 'important', text: 'É “importante”, só que sem o “e”. Fácil, né?', isWord: true },
  { title: 'Sem tempo?', text: 'Uma lição curtinha por dia já leva você longe.', expression: 'feliz' },
  { title: 'culture', text: 'É “cultura”. Mais uma que você ganhou de graça!', isWord: true, expression: 'animado' },
];
const GREETING: LandingLine = {
  title: 'Oi! Eu sou o Tuca.',
  text: 'Vem comigo? Você já sabe mais do que imagina.',
  expression: 'animado',
};

const WORD_MS = 5500;
const TALK_MS = 1500;
const JUMP_MS = 900;

/** Tuca proves the headline: the words he says are nearly Portuguese. A tap brings the next line. */
export function LandingTuca() {
  // -1 is the greeting
  const [index, setIndex] = useState(-1);
  const [motion, setMotion] = useState<TucaMotion>('acenar');
  const motionTimer = useRef(0);

  const act = (next: TucaMotion, ms: number) => {
    setMotion(next);
    window.clearTimeout(motionTimer.current);
    motionTimer.current = window.setTimeout(() => setMotion('parado'), ms);
  };

  useEffect(() => {
    // With reduced motion the words only change on tap
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setTimeout(() => {
      if (document.visibilityState === 'visible') act('falar', TALK_MS);
      setIndex((i) => i + 1);
    }, WORD_MS);
    return () => window.clearTimeout(id);
  }, [index]);

  useEffect(() => () => window.clearTimeout(motionTimer.current), []);

  const poke = () => {
    setIndex((i) => i + 1);
    act('comemorar', JUMP_MS);
  };

  const line = index < 0 ? GREETING : LINES[index % LINES.length]!;

  return (
    <div className="ld-cast">
      <button type="button" className="ld-tuca" onClick={poke} aria-label="Outra frase do Tuca">
        <Tuca expression={motion === 'comemorar' ? 'animado' : (line.expression ?? 'feliz')} motion={motion} />
      </button>
      <p key={index} className="ld-bubble">
        <b lang={line.isWord ? 'fr' : undefined}>{line.title}</b>
        <span>{line.text}</span>
      </p>
    </div>
  );
}
