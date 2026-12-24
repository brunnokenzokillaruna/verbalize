import type { ReactNode } from 'react';

/** A line-drawn seal, slightly turned, in the current colour. */
export function OutlineStamp({
  size,
  rotate,
  children,
}: {
  size: number;
  rotate: number;
  children: ReactNode;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      {children}
    </svg>
  );
}
