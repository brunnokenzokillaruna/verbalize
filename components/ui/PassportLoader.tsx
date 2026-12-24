'use client';

import { useEffect, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { Tuca } from '@/components/mascot/Tuca';
import { Logo } from '@/components/ui/Logo';
import { PASSPORT_COVERS } from '@/components/dashboard/passportCovers';
import { readLastLanguage } from '@/lib/lastLanguage';
import { useAuthStore } from '@/store/authStore';
import type { SupportedLanguage } from '@/types';

type PassportLoaderProps = {
  /** What is being prepared, in a few words. */
  title: string;
  /** One more line, for waits that take longer. */
  detail?: string;
  /**
   * `desk`: a whole screen, on the blue painted table.
   * `page`: inside a page that already has its own background and header.
   */
  surface?: 'desk' | 'page';
};

const noopSubscribe = () => () => {};
const serverLanguage = (): SupportedLanguage => 'fr';

/** Waits often come one after the other (session, then page): only the first plays the entrance. */
const CHAIN_MS = 800;
let lastHiddenAt = 0;

/**
 * Waiting screen of the app (lessons have their own). The learner's passport lies
 * closed on the table, with Tuca looking over it, and opens as the dashboard.
 */
export function PassportLoader({ title, detail, surface = 'desk' }: PassportLoaderProps) {
  const profileLanguage = useAuthStore((s) => s.profile?.currentTargetLanguage);
  const lastLanguage = useSyncExternalStore(noopSubscribe, readLastLanguage, serverLanguage);
  const cover = PASSPORT_COVERS[profileLanguage ?? lastLanguage];
  const [continuing] = useState(() => Date.now() - lastHiddenAt < CHAIN_MS);

  useEffect(
    () => () => {
      lastHiddenAt = Date.now();
    },
    [],
  );

  return (
    <div
      className={`pl pl-${surface} ${continuing ? 'is-continuing' : ''}`}
      role="status"
      style={{ '--pl-cover': cover.cover, '--pl-cover-deep': cover.coverDeep, '--pl-foil': cover.foil } as CSSProperties}
    >
      <style dangerouslySetInnerHTML={{ __html: LOADER_CSS }} />
      <div className="pl-stage">
        <div className="pl-object" aria-hidden="true">
          <div className="pl-tuca">
            <Tuca expression="feliz" motion="parado" />
          </div>
          <div className="pl-book">
            <span className="pl-pages" />
            <span className="pl-leaf" />
            <span className="pl-leaf pl-leaf-2" />
            <span className="pl-cover">
              <span className="pl-name">Verbalize</span>
              <span className="pl-emblem">
                <Logo variant="mono" size="100%" alt="" />
              </span>
              <span className="pl-kind">Passaporte</span>
              <svg className="pl-chip" viewBox="0 0 28 18" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="1" y="1" width="26" height="16" rx="2.5" />
                <circle cx="14" cy="9" r="4" />
                <path d="M1 9h9M18 9h9" />
              </svg>
              <span className="pl-shine" />
            </span>
          </div>
        </div>
        <p className="pl-title">{title}</p>
        {detail && <p className="pl-detail">{detail}</p>}
      </div>
    </div>
  );
}

const LOADER_CSS = `
.pl { display: grid; place-items: center; padding: 24px; text-align: center; overflow: clip; }
.pl-desk {
  min-height: 100dvh; color: var(--color-creme-50);
  background: var(--color-jeans-500) url(/dashboard/mesa.webp) center / cover;
}
.dark .pl-desk {
  background-image: linear-gradient(color-mix(in srgb, var(--color-tinta-950) 74%, transparent) 0 0), url(/dashboard/mesa.webp);
}
.pl-page { min-height: 62dvh; color: var(--color-text-primary); }

/* Short waits end before anything shows, so quick pages do not flash */
.pl-stage { display: flex; flex-direction: column; align-items: center; animation: pl-in 320ms cubic-bezier(0.23, 1, 0.32, 1) 180ms both; }
@keyframes pl-in { from { opacity: 0; transform: translateY(10px); } }

.pl-object { --w: clamp(150px, 28dvh, 244px); position: relative; width: var(--w); padding-top: calc(var(--w) * 0.62); }
.pl-tuca { position: absolute; top: 0; left: 50%; width: 74%; transform: translateX(-50%); }
.pl-tuca .tuca { display: block; width: 100%; height: auto; animation: pl-peek 520ms cubic-bezier(0.23, 1, 0.32, 1) 320ms both; }
@keyframes pl-peek { from { transform: translateY(46%); } }

.pl-book { position: relative; aspect-ratio: 1 / 1.36; perspective: 1100px; }
.pl-book > span { position: absolute; border-radius: 5px 15px 15px 5px; transform-origin: left center; }
.pl-pages {
  inset: 3px -5px -6px 3px; background: linear-gradient(180deg, var(--color-creme-50), var(--color-creme-200));
  box-shadow: 0 5px 0 var(--pl-cover-deep), 0 26px 34px -14px color-mix(in srgb, var(--color-shadow) 80%, transparent);
}
.pl-leaf { inset: 2px -3px -3px 2px; background: var(--color-creme-100); box-shadow: inset 0 0 0 1px var(--color-creme-300); }
.pl-cover {
  inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: 13% 8% 9%; overflow: hidden;
  color: var(--pl-foil);
  background: linear-gradient(150deg, color-mix(in srgb, var(--pl-cover), var(--color-light) 12%), var(--pl-cover) 45%, var(--pl-cover-deep));
  box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--pl-foil) 45%, transparent), inset 11px 0 12px -8px color-mix(in srgb, var(--color-shadow) 55%, transparent);
}
.pl-name { font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: calc(var(--w) * 0.135); font-weight: 700; line-height: 1; }
.pl-emblem { width: 60%; }
.pl-kind { font-size: calc(var(--w) * 0.08); font-weight: 700; line-height: 1; }
.pl-chip { width: 15%; }

/* The wait itself: the cover lifts, two pages riffle under it, and it settles again */
.pl-cover { animation: pl-lift 2600ms cubic-bezier(0.45, 0, 0.55, 1) 900ms infinite; }
.pl-leaf { animation: pl-leaf 2600ms cubic-bezier(0.45, 0, 0.55, 1) 990ms infinite; }
.pl-leaf-2 { animation-name: pl-leaf-2; animation-delay: 1060ms; }
@keyframes pl-lift { 0%, 78%, 100% { transform: rotateY(0deg); } 36% { transform: rotateY(-30deg); } }
@keyframes pl-leaf { 0%, 78%, 100% { transform: rotateY(0deg); } 36% { transform: rotateY(-11deg); } }
@keyframes pl-leaf-2 { 0%, 78%, 100% { transform: rotateY(0deg); } 36% { transform: rotateY(-20deg); } }
.pl-shine {
  position: absolute; inset: 0;
  background: linear-gradient(105deg, transparent 38%, color-mix(in srgb, var(--color-light) 26%, transparent) 50%, transparent 62%);
  animation: pl-shine 2600ms cubic-bezier(0.45, 0, 0.55, 1) 900ms infinite both;
}
@keyframes pl-shine { 0% { transform: translateX(-100%); } 60%, 100% { transform: translateX(100%); } }

.is-continuing .pl-stage, .is-continuing .pl-tuca .tuca { animation: none; }

.pl-title { margin-top: 34px; font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 24px; font-weight: 700; line-height: 1.2; letter-spacing: -0.01em; text-wrap: balance; }
.pl-detail { max-width: 300px; margin-top: 6px; font-size: 15px; line-height: 1.4; text-wrap: balance; }
.pl-page .pl-detail { color: var(--color-text-secondary); }
.pl-page .pl-object { --w: clamp(120px, 19dvh, 160px); }
.pl-page .pl-title { font-size: 21px; }

@media (prefers-reduced-motion: reduce) {
  .pl-stage { animation-name: fade-in; }
  .pl-tuca .tuca, .pl-cover, .pl-leaf { animation: none; }
  .pl-shine { animation: none; opacity: 0; }
}
`;
