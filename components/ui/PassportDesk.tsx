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
    <header className={`vz-page-head mx-auto w-full ${widthClass} px-4 sm:px-5 pt-4 pb-3 sm:pt-6 sm:pb-4 md:pt-9 md:pb-6`}>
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
          {/* Phones skip the subtitle so the page content starts higher. */}
          {subtitle && (
            <p className="mt-1.5 hidden sm:block text-sm leading-snug text-text-secondary">{subtitle}</p>
          )}
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </div>
      <div className="vz-head-rule mt-3 sm:mt-4 md:mt-5" aria-hidden="true">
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

/* Tabs (Revisão / Biblioteca, Resumo / Conta…): the chosen one is stamped in leather */
.vz-passport-theme [role='tablist'] { background-color: var(--color-surface-raised); border-color: var(--color-border); }
.vz-passport-theme [role='tablist'] [role='tab'][aria-selected='true'] {
  background: linear-gradient(160deg, var(--vz-cover) 0%, var(--vz-cover-deep) 100%);
  color: var(--color-on-cover); border-color: transparent; box-shadow: 0 2px 0 var(--vz-cover-deep);
}
.dark .vz-passport-theme [role='tablist'] [role='tab'][aria-selected='true'] {
  background: color-mix(in srgb, var(--vz-cover), var(--color-light) 22%); box-shadow: none;
}

/* Header */
.vz-head-emblem {
  width: 50px; height: 50px; color: var(--color-on-cover);
  background: linear-gradient(160deg, var(--vz-cover) 0%, var(--vz-cover-deep) 100%);
  box-shadow: 0 0 0 3px var(--desk-base), 0 0 0 4px color-mix(in srgb, var(--color-gold) 70%, transparent), 0 8px 16px -8px color-mix(in srgb, var(--color-shadow) 50%, transparent);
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
  box-shadow: 0 18px 40px -20px color-mix(in srgb, var(--color-shadow) 55%, transparent), 0 3px 0 var(--vz-cover-deep);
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
