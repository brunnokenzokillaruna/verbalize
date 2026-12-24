'use client';

import type { CSSProperties, ReactNode } from 'react';
import { useAuthStore } from '@/store/authStore';
import { PASSPORT_COVERS } from '@/components/dashboard/passportCovers';
import type { SupportedLanguage } from '@/types';

function coverVars(language: SupportedLanguage): CSSProperties {
  const cover = PASSPORT_COVERS[language] ?? PASSPORT_COVERS.fr;
  return {
    '--desk-cover': cover.cover,
    '--vz-cover': cover.cover,
    '--vz-cover-deep': cover.coverDeep,
  } as CSSProperties;
}

type PassportDeskProps = {
  children: ReactNode;
  className?: string;
  /** Re-skin the app tokens (surfaces, primary, text) in passport paper and leather. */
  themed?: boolean;
  language?: SupportedLanguage;
};

/**
 * The "travel desk" the lesson sits on: warm paper-toned background, a faint
 * map grid, a flight route and a postmark. With `themed`, the shared colour tokens
 * inside are swapped for the passport palette so existing cards and buttons match.
 */
export function PassportDesk({ children, className = '', themed = true, language }: PassportDeskProps) {
  const profileLanguage = useAuthStore((s) => s.profile?.currentTargetLanguage);
  const lang = (language ?? profileLanguage ?? 'fr') as SupportedLanguage;
  return (
    <div
      className={`vz-desk relative min-h-dvh ${themed ? 'vz-passport-theme' : ''} ${className}`}
      style={coverVars(lang)}
    >
      <style dangerouslySetInnerHTML={{ __html: DESK_CSS }} />
      <div className="vz-desk-art" aria-hidden="true">
        <svg className="vz-desk-route" viewBox="0 0 400 220" fill="none">
          <path d="M8 200 C 90 40, 250 10, 392 70" strokeDasharray="2 9" strokeLinecap="round" strokeWidth="2.2" />
          <path d="M378 58 l16 12 -19 2 z" strokeWidth="0" className="vz-desk-plane" />
        </svg>
        <svg className="vz-desk-postmark" viewBox="0 0 160 160" fill="none">
          <circle cx="80" cy="80" r="74" strokeWidth="2" />
          <circle cx="80" cy="80" r="62" strokeWidth="1.2" />
          <path d="M8 66 H152 M8 80 H152 M8 94 H152" strokeWidth="1.6" />
        </svg>
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}

const DESK_CSS = `
.vz-desk {
  --desk-base: color-mix(in srgb, var(--desk-cover) 5%, var(--color-neutro-100));
  --desk-base-2: color-mix(in srgb, var(--desk-cover) 9%, var(--color-neutro-200));
  --desk-line: color-mix(in srgb, var(--desk-cover) 7%, transparent);
  --desk-art: color-mix(in srgb, var(--desk-cover) 18%, transparent);
  background-color: var(--desk-base);
  background-image:
    radial-gradient(60% 45% at 50% 38%, color-mix(in srgb, var(--desk-cover) 10%, transparent), transparent 70%),
    radial-gradient(130% 90% at 50% 0%, transparent 55%, color-mix(in srgb, var(--color-gold-dark) 10%, transparent) 100%),
    linear-gradient(180deg, var(--desk-base) 0%, var(--desk-base-2) 100%);
  background-attachment: fixed;
  transition: background-color 400ms;
}
.dark .vz-desk {
  --desk-base: var(--color-neutro-950);
  --desk-base-2: var(--color-azul-950);
  --desk-line: color-mix(in srgb, var(--color-gold) 5%, transparent);
  --desk-art: color-mix(in srgb, var(--color-gold) 13%, transparent);
  background-image:
    radial-gradient(60% 45% at 50% 38%, color-mix(in srgb, var(--desk-cover) 38%, transparent), transparent 70%),
    linear-gradient(180deg, var(--desk-base) 0%, var(--desk-base-2) 100%);
}
.vz-desk-art { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.vz-desk-art::before {
  content: ''; position: absolute; inset: 0;
  background-image:
    linear-gradient(var(--desk-line) 1px, transparent 1px),
    linear-gradient(90deg, var(--desk-line) 1px, transparent 1px);
  background-size: 64px 64px;
  background-position: center top;
  -webkit-mask-image: radial-gradient(75% 70% at 50% 40%, var(--color-preto) 30%, transparent 100%);
  mask-image: radial-gradient(75% 70% at 50% 40%, var(--color-preto) 30%, transparent 100%);
}
.vz-desk-route, .vz-desk-postmark { position: absolute; stroke: var(--desk-art); display: none; }
.vz-desk-plane { fill: var(--desk-art); }
.vz-desk-route { top: 14px; right: 3%; width: min(36vw, 420px); }
.vz-desk-postmark { bottom: 28px; left: 3%; width: 150px; transform: rotate(-14deg); }
@media (min-width: 900px) { .vz-desk-route, .vz-desk-postmark { display: block; } }

/* Passport palette for the shared tokens: paper surfaces and the cover colour as primary.
   Everything points at tokens from app/globals.css (Brazilian flag palette). */
.vz-passport-theme {
  --color-bg: var(--color-paper-2);
  --color-surface: var(--color-paper);
  --color-surface-raised: color-mix(in srgb, var(--vz-cover) 6%, var(--color-paper-2));
  --color-primary: var(--vz-cover);
  --color-primary-dark: var(--vz-cover-deep);
  --color-primary-light: color-mix(in srgb, var(--vz-cover) 10%, var(--color-paper));
  --color-border: color-mix(in srgb, var(--vz-cover) 14%, var(--color-neutro-200));
  --color-border-strong: color-mix(in srgb, var(--vz-cover) 22%, var(--color-neutro-300));
  --color-bridge-bg: var(--color-surface-raised);
  --vz-paper: var(--color-paper);
  --vz-paper-2: var(--color-paper-2);
  --vz-guilloche: color-mix(in srgb, var(--vz-cover) 8%, transparent);
  --vz-gold: var(--color-gold-dark);
  color: var(--color-text-primary);
}
.dark .vz-passport-theme {
  --color-bg: var(--color-paper-2);
  --color-surface: var(--color-paper);
  --color-surface-raised: color-mix(in srgb, var(--vz-cover) 18%, var(--color-paper));
  --color-primary: color-mix(in srgb, var(--vz-cover), var(--color-light) 30%);
  --color-primary-dark: color-mix(in srgb, var(--vz-cover), var(--color-light) 50%);
  --color-primary-light: color-mix(in srgb, var(--vz-cover) 40%, var(--color-paper));
  --color-border: color-mix(in srgb, var(--vz-cover) 25%, var(--color-neutro-700));
  --color-border-strong: color-mix(in srgb, var(--vz-cover) 30%, var(--color-neutro-600));
  --vz-guilloche: color-mix(in srgb, var(--color-gold) 6%, transparent);
  --vz-gold: var(--color-gold);
}

/* Tabs: the chosen one is stamped in leather */
.vz-passport-theme [role='tablist'] { background-color: var(--color-surface-raised); border-color: var(--color-border); }
.vz-passport-theme [role='tablist'] [role='tab'][aria-selected='true'] {
  background: linear-gradient(160deg, var(--vz-cover) 0%, var(--vz-cover-deep) 100%);
  color: var(--color-on-cover); border-color: transparent; box-shadow: 0 2px 0 var(--vz-cover-deep);
}
.dark .vz-passport-theme [role='tablist'] [role='tab'][aria-selected='true'] {
  background: color-mix(in srgb, var(--vz-cover), var(--color-light) 22%); box-shadow: none;
}

@media (prefers-reduced-motion: reduce) { .vz-desk { transition: none; } }
`;
