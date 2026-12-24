'use client';

import { useEffect, useState } from 'react';

/** Goes through the items of a stage one by one, and names the current one in the header. */
export function useSteps<T>(
  items: T[],
  noun: string,
  onDetail: (detail: string | undefined) => void,
  onNext: () => void,
) {
  const [index, setIndex] = useState(0);
  const [solved, setSolved] = useState(false);
  const total = items.length;
  const isLast = index === total - 1;

  useEffect(() => onDetail(`${noun} ${index + 1} de ${total}`), [noun, index, total, onDetail]);

  function next() {
    if (isLast) return onNext();
    setIndex(index + 1);
    setSolved(false);
  }

  return { item: items[index], index, isLast, solved, setSolved, next };
}
