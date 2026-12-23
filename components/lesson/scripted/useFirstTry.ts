'use client';

import { useCallback, useRef } from 'react';
import type { ScriptItemSignal } from '@/lib/lessonScripts/schema';

/** Turns "right / wrong" answers into one signal per item: right on the first try, or not. */
export function useFirstTry(onItem: (signal: ScriptItemSignal) => void) {
  const missed = useRef(new Map<string, string | undefined>());

  const miss = useCallback((itemId: string, refusedAnswer?: string) => {
    if (!missed.current.has(itemId)) missed.current.set(itemId, refusedAnswer?.slice(0, 200));
  }, []);

  const done = useCallback(
    (itemId: string) => {
      const refusedAnswer = missed.current.get(itemId);
      onItem({
        itemId,
        firstTry: !missed.current.has(itemId),
        ...(refusedAnswer ? { refusedAnswer } : {}),
      });
    },
    [onItem],
  );

  return { miss, done };
}
