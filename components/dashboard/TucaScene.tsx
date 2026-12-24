'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Tuca, type TucaExpression, type TucaMotion } from '@/components/mascot/Tuca';
import type { PassportScene } from '@/lib/passportScenes';

type TucaLinesInput = {
  firstName: string;
  currentStreak: number;
  totalLessonsCompleted: number;
  /** Título da próxima lição do passaporte. */
  nextLessonTitle?: string;
  lessonsDone: number;
  lessonsTotal: number;
  /** A lição que acabou de ganhar o carimbo: o Tuca comemora. */
  celebrating: boolean;
};

type Line = { text: string; expression: TucaExpression };

/** Tempo que cada frase fica na tela. */
const LINE_MS = 9000;
/** Quanto tempo ele "fala" depois de trocar de frase. */
const TALK_MS = 1600;

const TIPS: Line[] = [
  { text: 'Dica: repita as frases em voz alta, mesmo baixinho. Ajuda a fixar.', expression: 'feliz' },
  { text: 'Errou? Faz parte. É errando que a gente descobre o que falta.', expression: 'piscadinha' },
  { text: 'Travou numa explicação? Toque em "Dúvida" durante a lição.', expression: 'feliz' },
  { text: 'Dez minutos por dia rendem mais do que uma hora só no domingo.', expression: 'pensativo' },
];

function buildLines(p: TucaLinesInput): Line[] {
  const name = p.firstName || 'viajante';
  const lines: Line[] = [];

  if (!p.totalLessonsCompleted) {
    lines.push({ text: `Oi, ${name}! Eu sou o Tuca. Vamos começar sua primeira lição?`, expression: 'animado' });
  } else if (p.currentStreak >= 2) {
    lines.push({ text: `${p.currentStreak} dias seguidos, ${name}! Bora manter a sequência hoje?`, expression: 'animado' });
  } else if (p.currentStreak === 1) {
    lines.push({ text: `Bom começo, ${name}! Volte amanhã para a sequência crescer.`, expression: 'feliz' });
  } else {
    lines.push({ text: `Que bom te ver, ${name}! Uma lição hoje já recomeça a sequência.`, expression: 'feliz' });
  }
  if (p.nextLessonTitle) {
    lines.push({ text: `Próxima parada: ${p.nextLessonTitle}. Vamos nessa?`, expression: 'animado' });
  }
  if (p.lessonsDone > 0 && p.lessonsTotal > 0) {
    lines.push({
      text: `Você já fez ${p.lessonsDone} de ${p.lessonsTotal} lições. Cada selo conta!`,
      expression: 'piscadinha',
    });
  }
  return [...lines, ...TIPS];
}

/** A fala do Tuca: troca sozinha a cada alguns segundos, ou quando a pessoa toca nele. */
export function useTucaLines({
  firstName,
  currentStreak,
  totalLessonsCompleted,
  nextLessonTitle,
  lessonsDone,
  lessonsTotal,
  celebrating,
}: TucaLinesInput) {
  const lines = useMemo(
    () =>
      buildLines({ firstName, currentStreak, totalLessonsCompleted, nextLessonTitle, lessonsDone, lessonsTotal, celebrating }),
    [firstName, currentStreak, totalLessonsCompleted, nextLessonTitle, lessonsDone, lessonsTotal, celebrating],
  );
  const [index, setIndex] = useState(0);
  const [talking, setTalking] = useState(true);
  const [jumping, setJumping] = useState(false);
  const jumpTimer = useRef(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') setIndex((i) => i + 1);
    }, LINE_MS);
    return () => window.clearInterval(id);
  }, [index]);

  useEffect(() => {
    setTalking(true);
    const id = window.setTimeout(() => setTalking(false), TALK_MS);
    return () => window.clearTimeout(id);
  }, [index]);

  useEffect(() => () => window.clearTimeout(jumpTimer.current), []);

  const poke = () => {
    setIndex((i) => i + 1);
    setJumping(true);
    window.clearTimeout(jumpTimer.current);
    jumpTimer.current = window.setTimeout(() => setJumping(false), 900);
  };

  const line: Line = celebrating
    ? { text: 'Mais um selo carimbado! Que orgulho.', expression: 'animado' }
    : lines[index % lines.length]!;
  const motion: TucaMotion = celebrating || jumping ? 'comemorar' : talking ? 'falar' : 'parado';
  return { line, motion, poke };
}

type TucaSceneProps = ReturnType<typeof useTucaLines> & { scene: PassportScene };

/** A pintura do tema, com o Tuca dentro dela. */
export function TucaScene({ scene, line, motion, poke }: TucaSceneProps) {
  return (
    <div className="pp-scene">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="pp-scene-art" src={scene.src} alt="" draggable={false} style={{ objectPosition: `${scene.focus} 60%` }} />
      <div className="pp-scene-cast">
        <button type="button" onClick={poke} className="pp-tuca" aria-label="Outra frase do Tuca">
          <Tuca expression={line.expression} motion={motion} />
        </button>
        <p key={line.text} className="pp-bubble">
          {line.text}
        </p>
      </div>
    </div>
  );
}
