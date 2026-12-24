'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Tuca, type TucaMotion } from '@/components/mascot/Tuca';
import type { PassportScene } from '@/lib/passportScenes';
import { buildDashboardLines, celebrationLine, type DashboardLinesInput, type TucaLine } from '@/lib/tucaFalas';

type TucaLinesInput = DashboardLinesInput & {
  /** A lição que acabou de ganhar o carimbo: o Tuca comemora. */
  celebrating: boolean;
};

/** Tempo que cada frase fica na tela. */
const LINE_MS = 9000;
/** Quanto tempo ele "fala" depois de trocar de frase. */
const TALK_MS = 1600;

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
      buildDashboardLines(
        { firstName, currentStreak, totalLessonsCompleted, nextLessonTitle, lessonsDone, lessonsTotal },
        new Date(),
      ),
    [firstName, currentStreak, totalLessonsCompleted, nextLessonTitle, lessonsDone, lessonsTotal],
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

  const line: TucaLine = celebrating
    ? celebrationLine(lessonsDone)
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
