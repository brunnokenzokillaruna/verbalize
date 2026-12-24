'use client';

import { useEffect, useRef, useState } from 'react';
import { Tuca, type TucaMotion } from '@/components/mascot/Tuca';

/** Words a Portuguese speaker already half knows, spelled the same in French and in English. */
const WORDS = [
  { word: 'possible', from: 'possível' },
  { word: 'important', from: 'importante' },
  { word: 'nation', from: 'nação' },
  { word: 'culture', from: 'cultura' },
  { word: 'restaurant', from: 'restaurante' },
] as const;

const WORD_MS = 5500;
const TALK_MS = 1500;
const JUMP_MS = 900;

/** Tuca proves the headline: each word he says is nearly Portuguese. A tap brings the next one. */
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

  const current = index < 0 ? null : WORDS[index % WORDS.length]!;

  return (
    <div className="ld-cast">
      <button type="button" className="ld-tuca" onClick={poke} aria-label="Outra palavra do Tuca">
        <Tuca expression={motion === 'comemorar' ? 'animado' : 'feliz'} motion={motion} />
      </button>
      <p key={index} className="ld-bubble">
        {current ? (
          <>
            <b lang="en">{current.word}</b>
            <span>É “{current.from}” em francês e em inglês.</span>
          </>
        ) : (
          <>
            <b>Oi! Sou o Tuca.</b>
            <span>Você já sabe mais do que imagina.</span>
          </>
        )}
      </p>
    </div>
  );
}
