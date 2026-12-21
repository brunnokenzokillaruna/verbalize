'use client';

import { useEffect, useMemo, useState, type CSSProperties } from 'react';

const COLORS = [
  'var(--color-primary)',
  'var(--color-highlight)',
  'var(--color-info)',
  'var(--color-gold)',
  'var(--color-light)',
];

interface ConfettiProps {
  /** How many pieces fall. */
  count?: number;
  /** Milliseconds before the burst starts. */
  delay?: number;
}

/** Deterministic pseudo-random so server and client agree and every burst looks hand-thrown. */
function rand(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

/**
 * A one-off burst of confetti in the Brazilian flag colours. Pure CSS, removes
 * itself when it lands, and draws nothing when reduced motion is on.
 */
export function Confetti({ count = 42, delay = 250 }: ConfettiProps) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setDone(true), delay + 3400);
    return () => window.clearTimeout(timer);
  }, [delay]);

  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const r1 = rand(i + 1);
        const r2 = rand(i + 101);
        const r3 = rand(i + 211);
        const r4 = rand(i + 307);
        return {
          left: `${(r1 * 100).toFixed(1)}%`,
          drift: `${((r2 - 0.5) * 160).toFixed(0)}px`,
          spin: `${(360 + r3 * 720).toFixed(0)}deg`,
          delay: `${delay + Math.round(r4 * 450)}ms`,
          duration: `${2200 + Math.round(r2 * 900)}ms`,
          width: 6 + Math.round(r3 * 5),
          height: 9 + Math.round(r1 * 7),
          round: r4 > 0.72,
          color: COLORS[i % COLORS.length],
        };
      }),
    [count, delay],
  );

  if (done) return null;

  return (
    <div className="vz-confetti pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="vz-confetti-piece"
          style={
            {
              left: p.left,
              width: p.width,
              height: p.round ? p.width : p.height,
              borderRadius: p.round ? '9999px' : '2px',
              backgroundColor: p.color,
              animationDelay: p.delay,
              animationDuration: p.duration,
              '--drift': p.drift,
              '--spin': p.spin,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
