import type { ReactNode } from 'react';
import { PassportDesk } from '@/components/ui/PassportDesk';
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
.vz-desk.lesson-desk {
  --lesson-w: 1040px;
  --lesson-paper: linear-gradient(180deg, var(--color-creme-50), var(--color-creme-100) 60%);

  --color-text-primary: var(--color-tinta-900);
  --color-text-secondary: color-mix(in srgb, var(--color-tinta-900) 80%, var(--color-creme-100));
  --color-text-muted: color-mix(in srgb, var(--color-tinta-900) 70%, var(--color-creme-100));
  --color-bg: var(--color-creme-100);
  --color-surface: color-mix(in srgb, var(--color-creme-50) 45%, var(--color-branco));
  --color-surface-raised: color-mix(in srgb, var(--color-creme-200) 55%, var(--color-creme-100));
  --color-primary-light: color-mix(in srgb, var(--color-ocre-200) 55%, var(--color-creme-50));
  --color-border: var(--color-creme-300);
  --color-border-strong: color-mix(in srgb, var(--color-tinta-900) 16%, var(--color-creme-300));
  --color-highlight: var(--color-ocre-400);
  --color-highlight-bg: var(--color-ocre-200);
  --color-vocab: color-mix(in srgb, var(--color-ocre-700) 80%, var(--color-tinta-900));
  --color-vocab-bg: color-mix(in srgb, var(--color-ocre-200) 55%, var(--color-creme-50));
  --color-warning: var(--color-vocab);
  --color-warning-bg: var(--color-vocab-bg);
  --color-warning-border: var(--color-ocre-400);
  --color-verb: var(--color-jeans-700);
  --color-verb-bg: color-mix(in srgb, var(--color-jeans-300) 32%, var(--color-creme-50));
  --color-info: var(--color-verb);
  --color-success: color-mix(in srgb, var(--color-oliva-500) 62%, var(--color-verde-700));
  --color-success-bg: color-mix(in srgb, var(--color-oliva-300) 34%, var(--color-creme-50));
  --color-success-light: var(--color-success-bg);
  --color-error: color-mix(in srgb, var(--paint-red) 55%, var(--color-vermelho-700));
  --color-error-bg: color-mix(in srgb, var(--paint-red) 15%, var(--color-creme-50));
  --color-info-bg: var(--color-verb-bg);

  /* Gouache grounds, deep enough for white text */
  --type-cover-blue: color-mix(in srgb, var(--paint-blue) 84%, var(--color-tinta-900));
  --type-cover-red: color-mix(in srgb, var(--paint-red) 84%, var(--color-tinta-900));
  --type-cover-green: var(--paint-green);
  --type-cover-teal: var(--paint-teal);
  --type-cover-orange: color-mix(in srgb, var(--paint-orange) 76%, var(--color-tinta-900));
  --type-cover-violet: var(--paint-violet);
  --type-cover-magenta: var(--paint-magenta);
  --type-cover-indigo: var(--color-jeans-700);
  --type-cover-sienna: color-mix(in srgb, var(--paint-sienna) 70%, var(--color-tinta-900));

  /* The same paints as ink on paper */
  --stamp-ink-blue: var(--type-cover-blue);
  --stamp-ink-red: var(--type-cover-red);
  --stamp-ink-green: var(--type-cover-green);
  --stamp-ink-teal: var(--type-cover-teal);
  --stamp-ink-orange: var(--type-cover-orange);
  --stamp-ink-violet: var(--type-cover-violet);
  --stamp-ink-magenta: var(--type-cover-magenta);
  --stamp-ink-sienna: var(--type-cover-sienna);
  --stamp-ink-indigo: var(--type-cover-indigo);

  color: var(--color-text-primary);
  background: var(--color-jeans-500) url(/dashboard/mesa.webp) center / cover fixed;
}
.dark .vz-desk.lesson-desk {
  --stamp-ink-blue: var(--color-jeans-300);
  --stamp-ink-indigo: var(--color-jeans-300);
  --stamp-ink-red: color-mix(in srgb, var(--paint-red) 62%, var(--color-creme-50));
  --stamp-ink-green: var(--color-oliva-300);
  --stamp-ink-teal: color-mix(in srgb, var(--paint-teal) 46%, var(--color-creme-50));
  --stamp-ink-orange: color-mix(in srgb, var(--paint-orange) 68%, var(--color-creme-50));
  --stamp-ink-violet: color-mix(in srgb, var(--paint-violet) 50%, var(--color-creme-50));
  --stamp-ink-magenta: color-mix(in srgb, var(--paint-magenta) 46%, var(--color-creme-50));
  --stamp-ink-sienna: color-mix(in srgb, var(--paint-sienna) 68%, var(--color-creme-50));

  --lesson-dark: color-mix(in srgb, var(--color-jeans-900) 62%, var(--color-tinta-900));
  --lesson-paper: linear-gradient(180deg, var(--lesson-dark), var(--color-tinta-900));

  --color-text-primary: var(--color-creme-50);
  --color-text-secondary: color-mix(in srgb, var(--color-creme-100) 82%, var(--color-tinta-900));
  --color-text-muted: color-mix(in srgb, var(--color-creme-100) 68%, var(--color-tinta-900));
  --color-bg: var(--color-tinta-900);
  --color-surface: color-mix(in srgb, var(--color-jeans-700) 46%, var(--color-tinta-900));
  --color-surface-raised: color-mix(in srgb, var(--color-jeans-700) 72%, var(--color-tinta-900));
  --color-primary: var(--color-oliva-300);
  --color-primary-dark: color-mix(in srgb, var(--color-oliva-300) 70%, var(--color-creme-50));
  --color-primary-light: color-mix(in srgb, var(--color-ocre-400) 20%, var(--color-tinta-900));
  --color-on-accent: var(--color-tinta-950);
  --color-border: color-mix(in srgb, var(--color-creme-100) 18%, var(--color-tinta-900));
  --color-border-strong: color-mix(in srgb, var(--color-creme-100) 32%, var(--color-tinta-900));
  --color-highlight-bg: color-mix(in srgb, var(--color-ocre-400) 24%, var(--color-tinta-900));
  --color-vocab: var(--color-ocre-400);
  --color-vocab-bg: color-mix(in srgb, var(--color-ocre-400) 18%, var(--color-tinta-900));
  --color-warning-border: var(--color-ocre-700);
  --color-success: color-mix(in srgb, var(--color-oliva-300) 70%, var(--color-verde-400));
  --color-success-bg: color-mix(in srgb, var(--color-oliva-500) 34%, var(--color-tinta-900));
  --color-error: var(--color-vermelho-300);
  --color-error-bg: color-mix(in srgb, var(--paint-red) 30%, var(--color-tinta-900));
  --color-verb: var(--color-jeans-300);
  --color-verb-bg: color-mix(in srgb, var(--color-jeans-500) 45%, var(--color-tinta-900));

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
