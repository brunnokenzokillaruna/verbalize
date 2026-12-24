'use client';

import { forwardRef, type CSSProperties, type ReactNode } from 'react';
import { PASSPORT_COVERS } from '@/components/dashboard/passportCovers';
import { paintedThemeCss } from '@/components/ui/paintedTheme';
import { useLockDocumentScroll } from '@/hooks/useLockDocumentScroll';
import { useAuthStore } from '@/store/authStore';

type ReviewDeskProps = {
  /** Accessible name of the full-screen review. */
  label: string;
  /** Content of the leather strip at the top. */
  strap: ReactNode;
  /** Pinned under the content. */
  footer?: ReactNode;
  children: ReactNode;
};

/**
 * Full screen of a review or drill: one page of the passport on the painted table.
 * On phones the paper fills the screen.
 */
export const ReviewDesk = forwardRef<HTMLDivElement, ReviewDeskProps>(function ReviewDesk(
  { label, strap, footer, children },
  ref,
) {
  const language = useAuthStore((s) => s.profile?.currentTargetLanguage) ?? 'fr';
  const cover = PASSPORT_COVERS[language];
  useLockDocumentScroll();

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="rv-desk fixed inset-0 z-[70] animate-fade-in"
      style={{ '--vz-cover': cover.cover, '--vz-cover-deep': cover.coverDeep } as CSSProperties}
    >
      <style dangerouslySetInnerHTML={{ __html: REVIEW_CSS }} />
      <div className="rv-sheet">
        <header className="rv-strap">{strap}</header>
        <div className="relative flex min-h-0 flex-1 flex-col">{children}</div>
        {footer && <footer className="rv-footer">{footer}</footer>}
      </div>
    </div>
  );
});

const REVIEW_CSS = `
${paintedThemeCss('.rv-desk')}
.rv-desk {
  --color-primary: var(--vz-cover); --color-primary-dark: var(--vz-cover-deep);
  --rv-paper: linear-gradient(180deg, var(--color-creme-50), var(--color-creme-100));
  display: grid; place-items: center; height: 100dvh; color: var(--color-text-primary);
  background: var(--color-jeans-500) url(/dashboard/mesa.webp) center / cover;
}
.dark .rv-desk {
  --color-primary: var(--color-oliva-300); --color-primary-dark: color-mix(in srgb, var(--color-oliva-300) 70%, var(--color-creme-50));
  --rv-paper: linear-gradient(180deg, color-mix(in srgb, var(--color-jeans-900) 62%, var(--color-tinta-900)), var(--color-tinta-900));
  background-image: linear-gradient(color-mix(in srgb, var(--color-tinta-950) 74%, transparent) 0 0), url(/dashboard/mesa.webp);
}
.rv-sheet { display: flex; width: 100%; height: 100%; flex-direction: column; overflow: hidden; background: var(--rv-paper); }
.rv-strap {
  position: relative; flex-shrink: 0; padding: max(10px, env(safe-area-inset-top)) 12px 16px; color: var(--color-creme-50);
  background: linear-gradient(150deg, color-mix(in srgb, var(--vz-cover), var(--color-light) 10%), var(--vz-cover) 45%, var(--vz-cover-deep));
}
.rv-strap::after {
  content: ''; position: absolute; inset: auto 0 5px; height: 1.5px; pointer-events: none; opacity: 0.55;
  background: repeating-linear-gradient(90deg, var(--color-ocre-400) 0 9px, transparent 9px 16px);
}
.rv-strap-row { display: flex; align-items: center; gap: 12px; }
.rv-close { display: grid; place-items: center; width: 44px; height: 44px; flex-shrink: 0; border-radius: 9999px; cursor: pointer; transition: background-color 150ms ease, transform 140ms cubic-bezier(0.23, 1, 0.32, 1); }
.rv-close:active { transform: scale(0.94); }
.rv-close:focus-visible { outline: 3px solid var(--color-ocre-400); outline-offset: -2px; }
@media (hover: hover) and (pointer: fine) { .rv-close:hover { background: color-mix(in srgb, var(--color-creme-50) 16%, transparent); } }
.rv-track { flex: 1; height: 10px; overflow: hidden; border-radius: 9999px; background: color-mix(in srgb, var(--color-tinta-950) 38%, transparent); }
.rv-track span { display: block; height: 100%; border-radius: 9999px; background: var(--color-ocre-400); transform-origin: left; transition: transform 420ms cubic-bezier(0.23, 1, 0.32, 1); }
.rv-track .is-urgent { background: color-mix(in srgb, var(--paint-red) 62%, var(--color-creme-50)); }
.rv-count { min-width: 44px; padding-right: 6px; text-align: right; font-size: 15px; font-weight: 700; font-variant-numeric: tabular-nums; }
.rv-strap-title { flex: 1; text-align: center; font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 19px; font-weight: 700; }
.rv-footer { flex-shrink: 0; border-top: 1.5px solid var(--color-border); }

.rv-cta { display: inline-flex; width: 100%; min-height: 54px; align-items: center; justify-content: center; gap: 9px; padding: 0 20px; border-radius: 16px; cursor: pointer; font-size: 17px; font-weight: 700; background: var(--color-ocre-400); color: var(--color-tinta-900); box-shadow: 0 4px 0 var(--color-ocre-700); transition: transform 140ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 140ms cubic-bezier(0.23, 1, 0.32, 1), background-color 150ms ease; }
.rv-cta:active:not(:disabled) { transform: translateY(4px); box-shadow: 0 0 0 var(--color-ocre-700); }
.rv-cta:disabled:not(.is-forgot, .is-known) { background: var(--color-surface-raised); color: var(--color-text-muted); box-shadow: none; cursor: not-allowed; }
.rv-cta.is-forgot { background: var(--color-error-bg); color: var(--color-error); box-shadow: 0 4px 0 color-mix(in srgb, var(--color-error) 45%, var(--color-error-bg)); }
.rv-cta.is-known { background: var(--color-success); color: var(--color-on-accent); box-shadow: 0 4px 0 color-mix(in srgb, var(--color-success) 66%, var(--color-tinta-950)); }
.rv-cta.is-quiet { background: var(--color-surface-raised); color: var(--color-text-primary); box-shadow: 0 4px 0 var(--color-border-strong); }
.rv-cta:focus-visible { outline: 3px solid var(--color-ocre-700); outline-offset: 3px; }

.rv-title { font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: clamp(25px, 6vw, 31px); font-weight: 700; line-height: 1.14; letter-spacing: -0.01em; text-wrap: balance; }
.rv-text { margin-top: 6px; font-size: 16px; line-height: 1.45; color: var(--color-text-secondary); text-wrap: pretty; }
.rv-label { font-size: 14px; font-weight: 700; color: var(--color-text-secondary); }

@media (min-width: 768px) {
  .rv-sheet {
    width: min(660px, 100% - 48px); height: min(820px, 100% - 48px); border-radius: 20px;
    box-shadow: 0 0 0 8px var(--vz-cover), 0 0 0 9px var(--vz-cover-deep), 0 13px 0 5px var(--vz-cover-deep), 0 34px 54px color-mix(in srgb, var(--color-shadow) 55%, transparent);
  }
}
@media (prefers-reduced-motion: reduce) { .rv-track span { transition: none; } }
`;
