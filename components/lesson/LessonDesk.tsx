import type { ReactNode } from 'react';
import { PassportDesk } from '@/components/ui/PassportDesk';
import { paintedThemeCss } from '@/components/ui/paintedTheme';
import type { SupportedLanguage } from '@/types';

type LessonDeskProps = {
  children: ReactNode;
  language?: SupportedLanguage;
};

/**
 * Where a lesson happens: one page of the painted passport. On a phone the paper
 * fills the screen; on wider screens it lies on the blue painted table.
 * It also swaps the shared colour tokens for the paints of the dashboard.
 */
export function LessonDesk({ children, language }: LessonDeskProps) {
  return (
    <PassportDesk language={language} className="lesson-desk">
      <style dangerouslySetInnerHTML={{ __html: LESSON_CSS }} />
      <div className="lesson-sheet">{children}</div>
    </PassportDesk>
  );
}

const LESSON_CSS = `
${paintedThemeCss('.vz-desk.lesson-desk')}
.vz-desk.lesson-desk {
  --lesson-w: 1040px;
  --lesson-paper: linear-gradient(180deg, var(--color-creme-50), var(--color-creme-100) 60%);

  color: var(--color-text-primary);
  background: var(--color-jeans-500) url(/dashboard/mesa.webp) center / cover fixed;
}
.dark .vz-desk.lesson-desk {
  --lesson-dark: color-mix(in srgb, var(--color-jeans-900) 62%, var(--color-tinta-900));
  --lesson-paper: linear-gradient(180deg, var(--lesson-dark), var(--color-tinta-900));

  background-image: linear-gradient(color-mix(in srgb, var(--color-tinta-950) 74%, transparent) 0 0), url(/dashboard/mesa.webp);
}
.lesson-desk > .vz-desk-art { display: none; }

.lesson-sheet { position: relative; max-width: var(--lesson-w); min-height: 100dvh; margin-inline: auto; background: var(--lesson-paper); }
@media (min-width: 1100px) {
  .lesson-sheet { box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-shadow) 10%, transparent), 0 0 44px color-mix(in srgb, var(--color-shadow) 42%, transparent); }
}

/* Action bar pinned to the bottom, as wide as the paper */
.lesson-bar { max-width: var(--lesson-w, none); margin-inline: auto; }

/* Leather strip at the top of the page, sewn with gold thread */
.lesson-strap {
  color: var(--color-creme-50);
  background: linear-gradient(150deg, color-mix(in srgb, var(--vz-cover, var(--color-cover)), var(--color-light) 10%), var(--vz-cover, var(--color-cover)) 45%, var(--vz-cover-deep, var(--color-cover-deep)));
  box-shadow: 0 6px 14px -8px color-mix(in srgb, var(--color-shadow) 60%, transparent);
}
.lesson-strap::after {
  content: ''; position: absolute; inset: auto 0 4px; height: 1.5px; pointer-events: none; opacity: 0.55;
  background: repeating-linear-gradient(90deg, var(--color-ocre-400) 0 9px, transparent 9px 16px);
}

/* Opening: the painting of the theme, then the paper laid over its lower edge */
.lesson-scene { position: relative; display: flex; align-items: flex-end; overflow: hidden; }
.lesson-scene > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.dark .lesson-scene > img { filter: brightness(0.62) saturate(0.9); }
.lesson-scene-stamp { --stamp-w: clamp(84px, 15dvh, 132px); position: absolute; right: clamp(20px, 6%, 64px); bottom: clamp(38px, 7dvh, 72px); transform: rotate(5deg); animation: lesson-stamp-in 420ms cubic-bezier(0.23, 1, 0.32, 1) 160ms both; }
@keyframes lesson-stamp-in { from { opacity: 0; transform: rotate(12deg) scale(1.12); } }
.lesson-scene-tuca { position: relative; margin-left: clamp(10px, 5%, 56px); }
.lesson-scene-tuca .tuca { display: block; width: auto; height: clamp(120px, 27dvh, 236px); }
.lesson-paper-over { position: relative; margin-top: -20px; border-radius: 24px 24px 0 0; background: var(--lesson-paper); }
@media (prefers-reduced-motion: reduce) { .lesson-scene-stamp { animation-name: fade-in; } }
`;
