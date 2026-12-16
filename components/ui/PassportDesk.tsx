'use client';

import type { CSSProperties, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { LanguageFlag } from '@/components/LanguageFlag';
import { PASSPORT_COVERS } from '@/components/dashboard/passportCovers';
import type { SupportedLanguage } from '@/types';

const LANGUAGE_NAMES: Record<SupportedLanguage, string> = { fr: 'Francês', en: 'Inglês' };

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
 * The "travel desk" every main page sits on: warm paper-toned background, a faint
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

type PassportPageHeaderProps = {
  title: string;
  subtitle?: string;
  Icon: LucideIcon;
  language: SupportedLanguage;
  /** Optional control on the right (e.g. a button). */
  aside?: ReactNode;
  /** Max-width classes, to line up with the page's content column. */
  widthClass?: string;
};

/** Page heading in the passport style: a stamped emblem, eyebrow and serif title. */
export function PassportPageHeader({
  title,
  subtitle,
  Icon,
  language,
  aside,
  widthClass = 'max-w-lg md:max-w-2xl lg:max-w-4xl',
}: PassportPageHeaderProps) {
  return (
    <header className={`vz-page-head mx-auto w-full ${widthClass} px-4 sm:px-5 pt-6 pb-4 md:pt-9 md:pb-6`}>
      <div className="flex items-center gap-3.5 sm:gap-4">
        <span className="vz-head-emblem grid shrink-0 place-items-center rounded-full" aria-hidden="true">
          <Icon size={22} strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-text-muted">
            <span>Passaporte</span>
            <span aria-hidden="true">·</span>
            <LanguageFlag language={language} size="xs" />
            <span>{LANGUAGE_NAMES[language]}</span>
          </p>
          <h1 className="mt-1 font-display text-[26px] sm:text-[30px] font-bold leading-[1.05] tracking-tight text-text-primary">
            {title}
          </h1>
          {subtitle && <p className="mt-1.5 text-[13px] sm:text-sm leading-snug text-text-secondary">{subtitle}</p>}
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </div>
      <div className="vz-head-rule mt-4 md:mt-5" aria-hidden="true">
        <span />
      </div>
    </header>
  );
}

type PassportSheetProps = {
  children: ReactNode;
  className?: string;
  /** Classes for the inner paper (padding, layout). */
  innerClassName?: string;
};

/** A passport page: paper with guilloche lines, held in the leather cover. */
export function PassportSheet({ children, className = '', innerClassName = '' }: PassportSheetProps) {
  return (
    <div className={`vz-sheet mx-auto w-full max-w-lg md:max-w-2xl lg:max-w-4xl ${className}`}>
      <div className={`vz-sheet-paper ${innerClassName}`}>{children}</div>
    </div>
  );
}

const DESK_CSS = `
.vz-desk {
  --desk-base: #ECE3CF;
  --desk-base-2: #E3D7BD;
  --desk-line: rgba(110, 86, 50, 0.07);
  --desk-art: rgba(110, 86, 50, 0.16);
  background-color: var(--desk-base);
  background-image:
    radial-gradient(60% 45% at 50% 38%, color-mix(in srgb, var(--desk-cover) 10%, transparent), transparent 70%),
    radial-gradient(130% 90% at 50% 0%, transparent 55%, rgba(80, 60, 30, 0.10) 100%),
    linear-gradient(180deg, var(--desk-base) 0%, var(--desk-base-2) 100%);
  background-attachment: fixed;
  transition: background-color 400ms;
}
.dark .vz-desk {
  --desk-base: #12151E;
  --desk-base-2: #0D1017;
  --desk-line: rgba(212, 178, 90, 0.05);
  --desk-art: rgba(212, 178, 90, 0.13);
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
  -webkit-mask-image: radial-gradient(75% 70% at 50% 40%, #000 30%, transparent 100%);
  mask-image: radial-gradient(75% 70% at 50% 40%, #000 30%, transparent 100%);
}
.vz-desk-route, .vz-desk-postmark { position: absolute; stroke: var(--desk-art); display: none; }
.vz-desk-plane { fill: var(--desk-art); }
.vz-desk-route { top: 14px; right: 3%; width: min(36vw, 420px); }
.vz-desk-postmark { bottom: 28px; left: 3%; width: 150px; transform: rotate(-14deg); }
@media (min-width: 900px) { .vz-desk-route, .vz-desk-postmark { display: block; } }

/* Passport palette for the shared tokens, so existing cards follow the new look */
.vz-passport-theme {
  --color-bg: #F5EEDC;
  --color-bg-rgb: 245, 238, 220;
  --color-surface: #FBF7EC;
  --color-surface-raised: #EFE6D0;
  --color-primary: var(--vz-cover);
  --color-primary-dark: var(--vz-cover-deep);
  --color-primary-light: color-mix(in srgb, var(--vz-cover) 10%, #FBF7EC);
  --color-text-primary: #24212A;
  --color-text-secondary: #57515D;
  --color-text-muted: #857C6F;
  --color-border: #E2D6BB;
  --color-border-strong: #CDBF9F;
  /* Accents in passport-stamp inks: no neon purple, blue or red */
  --color-verb: #8A6A12;
  --color-vocab: #B4532A;
  --color-success: #3F7A55;
  --color-error: #A8322D;
  --color-warning: #A8651B;
  --color-bridge: #7A7064;
  --color-success-bg: color-mix(in srgb, #3F7A55 13%, #FBF7EC);
  --color-error-bg: color-mix(in srgb, #A8322D 11%, #FBF7EC);
  --color-warning-bg: color-mix(in srgb, #A8651B 12%, #FBF7EC);
  --color-warning-border: color-mix(in srgb, #A8651B 35%, #FBF7EC);
  --color-vocab-bg: color-mix(in srgb, #B4532A 12%, #FBF7EC);
  --color-verb-bg: color-mix(in srgb, #8A6A12 13%, #FBF7EC);
  --color-bridge-bg: #EFE6D0;
  --vz-paper: #F5EEDC;
  --vz-paper-2: #EEE3C8;
  --vz-guilloche: rgba(120, 96, 60, 0.07);
  --vz-gold: #A88412;
  color: var(--color-text-primary);
}
.dark .vz-passport-theme {
  --color-bg: #1D2331;
  --color-bg-rgb: 29, 35, 49;
  --color-surface: #232A3A;
  --color-surface-raised: #2B3345;
  --color-primary: color-mix(in srgb, var(--vz-cover), #ffffff 30%);
  --color-primary-dark: var(--vz-cover);
  --color-primary-light: color-mix(in srgb, var(--vz-cover) 45%, #1D2331);
  --color-text-primary: #EFE8D6;
  --color-text-secondary: #BDB5A5;
  --color-text-muted: #8E8777;
  --color-border: #333B4D;
  --color-border-strong: #465066;
  --color-verb: #D4B25A;
  --color-vocab: #E08A5E;
  --color-success: #7FBF95;
  --color-error: #E07A6E;
  --color-warning: #E0A45A;
  --color-bridge: #A89F8F;
  --color-success-bg: color-mix(in srgb, #7FBF95 16%, #232A3A);
  --color-error-bg: color-mix(in srgb, #E07A6E 16%, #232A3A);
  --color-warning-bg: color-mix(in srgb, #E0A45A 14%, #232A3A);
  --color-warning-border: color-mix(in srgb, #E0A45A 35%, #232A3A);
  --color-vocab-bg: color-mix(in srgb, #E08A5E 14%, #232A3A);
  --color-verb-bg: color-mix(in srgb, #D4B25A 15%, #232A3A);
  --color-bridge-bg: #2B3345;
  --vz-paper: #1D2331;
  --vz-paper-2: #181D29;
  --vz-guilloche: rgba(212, 178, 90, 0.06);
  --vz-gold: #D4B25A;
}

/* Tabs (Revisão / Biblioteca, Resumo / Conta…): the chosen one is stamped in leather */
.vz-passport-theme [role='tablist'] { background-color: var(--color-surface-raised); border-color: var(--color-border); }
.vz-passport-theme [role='tablist'] [role='tab'][aria-selected='true'] {
  background: linear-gradient(160deg, var(--vz-cover) 0%, var(--vz-cover-deep) 100%);
  color: #F3E7C3; border-color: transparent; box-shadow: 0 2px 0 var(--vz-cover-deep);
}
.dark .vz-passport-theme [role='tablist'] [role='tab'][aria-selected='true'] {
  background: color-mix(in srgb, var(--vz-cover), #ffffff 22%); box-shadow: none;
}

/* Header */
.vz-head-emblem {
  width: 50px; height: 50px; color: #F3E7C3;
  background: linear-gradient(160deg, var(--vz-cover) 0%, var(--vz-cover-deep) 100%);
  box-shadow: 0 0 0 3px var(--desk-base), 0 0 0 4px color-mix(in srgb, #D4B25A 70%, transparent), 0 8px 16px -8px rgba(0,0,0,0.5);
}
.vz-head-rule { position: relative; height: 9px; }
.vz-head-rule::before {
  content: ''; position: absolute; left: 0; right: 0; top: 4px; height: 1px;
  background: linear-gradient(90deg, color-mix(in srgb, var(--vz-gold) 55%, transparent), color-mix(in srgb, var(--vz-gold) 18%, transparent) 70%, transparent);
}
.vz-head-rule span {
  position: absolute; left: 0; top: 0; width: 9px; height: 9px; transform: rotate(45deg);
  border: 1px solid color-mix(in srgb, var(--vz-gold) 70%, transparent); background: var(--desk-base);
}

/* Sheet: paper held in the leather cover */
.vz-sheet {
  border-radius: 22px; padding: 6px;
  background: linear-gradient(160deg, var(--vz-cover) 0%, var(--vz-cover-deep) 100%);
  box-shadow: 0 18px 40px -20px rgba(0,0,0,0.55), 0 3px 0 var(--vz-cover-deep);
}
.vz-sheet-paper {
  position: relative; border-radius: 16px;
  background-color: var(--vz-paper);
  background-image:
    repeating-radial-gradient(circle at 115% -5%, transparent 0 13px, var(--vz-guilloche) 13px 14px),
    repeating-radial-gradient(circle at -15% 105%, transparent 0 17px, var(--vz-guilloche) 17px 18px),
    linear-gradient(180deg, var(--vz-paper) 0%, var(--vz-paper-2) 100%);
}
@media (min-width: 640px) { .vz-sheet { padding: 8px; } }
@media (prefers-reduced-motion: reduce) { .vz-desk { transition: none; } }
`;
