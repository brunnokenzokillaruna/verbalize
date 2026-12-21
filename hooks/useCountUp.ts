'use client';

import { useEffect, useRef, useState } from 'react';

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Counts a number up from where it was (0 on first show) to `target`.
 * Jumps straight to the value when reduced motion is on.
 */
export function useCountUp(target: number, { duration = 900, delay = 0 }: { duration?: number; delay?: number } = {}): number {
  const [value, setValue] = useState(0);
  const fromRef = useRef(0);
  const shownRef = useRef(0);

  useEffect(() => {
    if (!Number.isFinite(target)) return;
    if (prefersReducedMotion() || duration <= 0) {
      fromRef.current = target;
      shownRef.current = target;
      setValue(target);
      return;
    }
    const from = fromRef.current;
    if (from === target) {
      setValue(target);
      return;
    }
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / duration);
      const next = Math.round(from + (target - from) * easeOutCubic(t));
      shownRef.current = next;
      setValue(next);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
      }
    };
    const timer = window.setTimeout(() => {
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      // Resume from what is on screen if the target changes mid-count.
      fromRef.current = shownRef.current;
    };
  }, [target, duration, delay]);

  return value;
}
