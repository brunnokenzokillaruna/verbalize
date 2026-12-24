import { stampRotation } from '@/components/dashboard/lessonStampConfig';

/** The seal of a finished song: a record with a note in the middle. Drawn in the current colour. */
export function SongStamp({ size = 56, seed }: { size?: number; seed: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      aria-hidden
      style={{ transform: `rotate(${stampRotation(seed)}deg)` }}
    >
      <circle cx="50" cy="50" r="46" strokeWidth="4" />
      <circle cx="50" cy="50" r="39" strokeWidth="1.5" />
      <path
        d="M20 50a30 30 0 0 1 30-30M80 50a30 30 0 0 1-30 30"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="50" cy="50" r="22" fill="currentColor" stroke="none" />
      <g
        stroke="var(--color-branco)"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M46 59V41l14-3.5V55" />
        <circle cx="42.5" cy="59" r="3.5" fill="var(--color-branco)" />
        <circle cx="56.5" cy="55" r="3.5" fill="var(--color-branco)" />
      </g>
    </svg>
  );
}
