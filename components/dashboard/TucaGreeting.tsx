'use client';

import { useEffect, useMemo, useState } from 'react';
import { Tuca, type TucaExpression } from '@/components/mascot/Tuca';

type TucaGreetingProps = {
  firstName: string;
  currentStreak: number;
  totalLessonsCompleted: number;
  /** Título da próxima lição do passaporte. */
  nextLessonTitle?: string;
  lessonsDone: number;
  lessonsTotal: number;
};

type Line = { text: string; expression: TucaExpression };

/** Tempo que cada frase fica na tela. */
const LINE_MS = 9000;
/** Quanto tempo ele "fala" depois de trocar de frase. */
const TALK_MS = 1600;

const TIPS: Line[] = [
  { text: 'Dica: repita as frases em voz alta, mesmo baixinho. Ajuda a fixar.', expression: 'feliz' },
  { text: 'Errou? Faz parte. É errando que a gente descobre o que falta.', expression: 'piscadinha' },
  { text: 'Travou numa explicação? Toque em "Dúvida" durante a lição e eu te ajudo.', expression: 'feliz' },
  { text: 'Dez minutos por dia rendem mais do que uma hora só no domingo.', expression: 'pensativo' },
];

function buildLines(p: TucaGreetingProps): Line[] {
  const name = p.firstName || 'viajante';
  const lines: Line[] = [];

  if (!p.totalLessonsCompleted) {
    lines.push({ text: `Oi, ${name}! Eu sou o Tuca. Vamos começar sua primeira lição?`, expression: 'animado' });
  } else if (p.currentStreak >= 2) {
    lines.push({ text: `${p.currentStreak} dias seguidos, ${name}! Bora manter a sequência hoje?`, expression: 'animado' });
  } else if (p.currentStreak === 1) {
    lines.push({ text: `Bom começo, ${name}! Volte amanhã para a sequência crescer.`, expression: 'feliz' });
  } else {
    lines.push({ text: `Que bom te ver de novo, ${name}! Uma lição hoje já recomeça a sequência.`, expression: 'feliz' });
  }

  if (p.nextLessonTitle) {
    lines.push({ text: `Próxima parada: ${p.nextLessonTitle}. Vamos nessa?`, expression: 'animado' });
  }
  if (p.lessonsDone > 0 && p.lessonsTotal > 0) {
    lines.push({
      text: `Você já fez ${p.lessonsDone} de ${p.lessonsTotal} lições. Cada carimbo conta!`,
      expression: 'piscadinha',
    });
  }
  return [...lines, ...TIPS];
}

/**
 * O Tuca no painel. Troca de frase sozinho a cada alguns segundos (ou com um toque nele).
 * Em telas largas fica de corpo inteiro ao lado do passaporte; nas demais, numa linha acima.
 */
export function TucaGreeting(props: TucaGreetingProps) {
  const lines = useMemo(() => buildLines(props), [props]);
  const [index, setIndex] = useState(0);
  const [talking, setTalking] = useState(true);
  const line = lines[index % lines.length];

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

  const next = () => setIndex((i) => i + 1);
  const motion = talking ? 'falar' : 'parado';

  const bubble = (
    <p key={index} className="tuca-fala animate-fade-in">
      {line.text}
    </p>
  );

  return (
    <>
      {/* Telas estreitas: linha compacta acima do passaporte */}
      <div className="tuca-linha flex items-center gap-2.5 px-4 pt-3 sm:px-1">
        <button type="button" onClick={next} className="shrink-0 cursor-pointer" aria-label="Outra frase do Tuca">
          <Tuca variant="cabeca" size={52} expression={line.expression} motion={motion} />
        </button>
        {bubble}
      </div>

      {/* Telas largas: corpo inteiro ao lado do passaporte */}
      <aside className="tuca-lado" aria-label="Tuca">
        {bubble}
        <button type="button" onClick={next} className="cursor-pointer" aria-label="Outra frase do Tuca">
          <Tuca size={170} expression={line.expression} motion={motion} />
        </button>
      </aside>

      <style
        dangerouslySetInnerHTML={{
          __html: `
        .tuca-fala {
          position: relative; min-width: 0; margin: 0;
          border: 1px solid var(--color-border); background: var(--color-surface);
          border-radius: 16px; border-bottom-left-radius: 6px;
          padding: 8px 14px; font-size: 14px; font-weight: 600; line-height: 1.35;
          color: var(--color-text-primary); box-shadow: 0 1px 3px color-mix(in srgb, var(--color-shadow) 8%, transparent);
        }
        .tuca-lado { display: none; }
        @media (min-width: 1700px) {
          .tuca-linha { display: none; }
          .tuca-lado {
            display: flex; flex-direction: column; align-items: center; gap: 6px;
            position: absolute; right: calc(100% + 8px); bottom: 32px; width: 200px;
          }
          .tuca-lado .tuca-fala { border-radius: 16px; border-bottom-right-radius: 6px; font-size: 15px; padding: 10px 14px; }
        }
      `,
        }}
      />
    </>
  );
}
