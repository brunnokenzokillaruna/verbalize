import { Lock } from 'lucide-react';
import type { LessonTag } from '@/types';
import { stampRotation, type StampStatus, type StopKind } from '@/components/dashboard/lessonStampConfig';

/** Gouache ground of each stamp. A lesson type keeps the hue of its ink elsewhere in the app. */
export const STAMP_PAINT: Record<LessonTag | StopKind, string> = {
  VOC: 'var(--paint-blue)',
  DIAL: 'var(--paint-red)',
  GRAM: 'var(--paint-green)',
  PRON: 'var(--paint-violet)',
  EXPR: 'var(--paint-orange)',
  REVIEW: 'var(--paint-slate)',
  VERB: 'var(--paint-teal)',
  MISS: 'var(--paint-magenta)',
  CULT: 'var(--paint-sienna)',
  music: 'var(--paint-jade)',
  podcast: 'var(--paint-rose)',
  video: 'var(--paint-wine)',
};

type PostageStampProps = {
  tag: LessonTag | StopKind;
  /** `soon`: not made yet, a pale print with no lock. */
  status: StampStatus | 'soon';
  /** Optional stops have no number. */
  lessonNumber?: number;
  /** Keeps each stamp's tilt the same between visits. */
  seed: string;
  selected?: boolean;
  /** The lesson was just finished: the postmark slams onto the stamp. */
  justStamped?: boolean;
};

/**
 * A lesson or optional stop as a painted postage stamp. Finished ones carry a postmark, locked
 * ones are a pale print waiting for ink. Its width comes from `--stamp-w`.
 */
export function PostageStamp({ tag, status, lessonNumber, seed, selected, justStamped }: PostageStampProps) {
  const tilt = selected ? -2 : status === 'completed' ? stampRotation(seed) / 2 : 0;
  const pale = status === 'locked' || status === 'soon';
  return (
    <span className={`ps ps-${pale ? 'locked' : status} ${selected ? 'is-selected' : ''}`} style={{ transform: `rotate(${tilt}deg)` }}>
      <span className="ps-paper">
        <span className="ps-art" style={{ backgroundColor: pale ? undefined : STAMP_PAINT[tag] }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/dashboard/selos/${tag.toLowerCase()}.webp`} alt="" draggable={false} />
        </span>
      </span>
      {/* Outside the masked paper: inside it, some graphics cards drop or flicker the digits */}
      {lessonNumber !== undefined && <span className="ps-number">{lessonNumber}</span>}
      {status === 'locked' && (
        <span className="ps-lock">
          <Lock size={13} strokeWidth={2.6} aria-hidden="true" />
        </span>
      )}
      {status === 'completed' && (
        <span className="ps-postmark">
          <svg
            viewBox="0 0 100 70"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            aria-hidden="true"
            className={justStamped ? 'animate-stamp-slam' : undefined}
            style={justStamped ? { animationDelay: '500ms' } : undefined}
          >
            <circle cx="35" cy="35" r="30" />
            <circle cx="35" cy="35" r="23" strokeWidth="1.5" />
            <path d="M24 35l8 8 15-16" strokeWidth="5" strokeLinejoin="round" />
            <path d="M66 20q7-5 14 0t14 0M69 31q7-5 13 0t13 0M69 42q7-5 13 0t13 0M65 53q7-5 15 0t14 0" strokeWidth="2.4" className="ps-waves" />
          </svg>
        </span>
      )}
    </span>
  );
}

export const POSTAGE_STAMP_CSS = `
.ps { position: relative; display: block; width: var(--stamp-w, 100px); transition: transform 220ms cubic-bezier(0.23, 1, 0.32, 1); }
/* Gold frame behind the chosen stamp */
.ps::before {
  content: ''; position: absolute; inset: -6px; border-radius: 9px; background: var(--color-ocre-400);
  box-shadow: 0 8px 14px -6px color-mix(in srgb, var(--color-shadow) 45%, transparent);
  opacity: 0; transform: scale(0.94); transition: opacity 160ms ease, transform 220ms cubic-bezier(0.23, 1, 0.32, 1);
}
.ps.is-selected::before { opacity: 1; transform: scale(1); }
.ps-paper {
  --hole: 7px;
  position: relative; display: block; aspect-ratio: 1 / 1.12; padding: 9%; background: var(--color-creme-50);
  -webkit-mask:
    radial-gradient(circle, transparent 2.4px, var(--color-preto) 2.9px) round calc(var(--hole) / -2) calc(var(--hole) / -2) / var(--hole) var(--hole),
    conic-gradient(var(--color-preto) 0 0) center / calc(100% - 7px) calc(100% - 7px) no-repeat;
  mask:
    radial-gradient(circle, transparent 2.4px, var(--color-preto) 2.9px) round calc(var(--hole) / -2) calc(var(--hole) / -2) / var(--hole) var(--hole),
    conic-gradient(var(--color-preto) 0 0) center / calc(100% - 7px) calc(100% - 7px) no-repeat;
}
.ps-completed, .ps-current, .ps-new { filter: drop-shadow(0 2px 3px color-mix(in srgb, var(--color-shadow) 24%, transparent)); }
.ps-art { position: relative; display: grid; place-items: center; height: 100%; overflow: hidden; border-radius: 2px; background: var(--color-creme-200); }
.ps-art img { width: 76%; height: 76%; object-fit: contain; transition: transform 260ms cubic-bezier(0.23, 1, 0.32, 1); }
.ps-number {
  position: absolute; right: 14%; bottom: 8.9%; font-family: var(--font-display, 'Fraunces', Georgia, serif);
  font-size: calc(var(--stamp-w, 100px) * 0.14); font-weight: 800; color: var(--color-creme-50);
}
.ps-locked .ps-paper { background: color-mix(in srgb, var(--color-creme-50) 60%, var(--color-creme-200)); }
.ps-locked .ps-art img { opacity: 0.32; filter: grayscale(1) sepia(0.35); }
.ps-locked .ps-number { color: color-mix(in srgb, var(--color-tinta-900) 55%, var(--color-creme-200)); }
.dark .ps-locked { opacity: 0.5; }
.ps-lock {
  position: absolute; left: 50%; top: 50%; display: grid; place-items: center; width: 28px; height: 28px; border-radius: 9999px;
  transform: translate(-50%, -50%); background: var(--color-creme-50); color: color-mix(in srgb, var(--color-tinta-900) 70%, var(--color-creme-200));
  box-shadow: 0 1px 3px color-mix(in srgb, var(--color-shadow) 22%, transparent);
}
.ps-postmark { position: absolute; right: -20%; top: -9%; width: 74%; transform: rotate(-12deg); color: var(--color-tinta-900); opacity: 0.86; }
/* The waves run off the stamp onto the page, which is dark at night */
.dark .ps-waves { stroke: color-mix(in srgb, var(--color-creme-100) 60%, var(--color-tinta-900)); }
@media (hover: hover) and (pointer: fine) {
  .pp-slot:hover .ps-art img { transform: scale(1.07) rotate(-2deg); }
}
@media (prefers-reduced-motion: reduce) { .ps, .ps::before, .ps-art img { transition: none; } }
`;
