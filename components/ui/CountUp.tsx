'use client';

import { useCountUp } from '@/hooks/useCountUp';

interface CountUpProps {
  value: number;
  duration?: number;
  delay?: number;
  suffix?: string;
  className?: string;
}

/** A number that counts up when it appears or changes. Screen readers get the final value. */
export function CountUp({ value, duration, delay, suffix = '', className }: CountUpProps) {
  const shown = useCountUp(value, { duration, delay });
  return (
    <span className={`tabular-nums ${className ?? ''}`}>
      <span aria-hidden="true">
        {shown}
        {suffix}
      </span>
      <span className="sr-only">
        {value}
        {suffix}
      </span>
    </span>
  );
}
