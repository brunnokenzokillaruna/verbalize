'use client';

import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Check, Loader2, X } from 'lucide-react';
import type { ProficiencyLevel, SupportedLanguage, UserDocument } from '@/types';
import { getLessonsForLanguage } from '@/lib/curriculum';
import { resolveFrontierLessonId } from '@/lib/curriculum/lessonProgress';
import { getPendingCatchUp } from '@/lib/curriculum/passportThemes';
import { PASSPORT_COVERS } from '@/components/dashboard/PassportSpread';
import { useFocusTrap } from '@/hooks/useFocusTrap';

interface LanguageSwitcherSheetProps {
  currentTargetLanguage: SupportedLanguage;
  lessonProgress: UserDocument['lessonProgress'];
  catchUpLessons: UserDocument['catchUpLessons'];
  switchingLang: boolean;
  /** Language being opened while the switch is saved (shows the card's spinner). */
  pendingLanguage: SupportedLanguage | null;
  onSwitchLanguage: (lang: SupportedLanguage) => void;
  onClose: () => void;
}

const LANGUAGES: Array<{ lang: SupportedLanguage; countryCode: string; name: string; native: string }> = [
  { lang: 'fr', countryCode: 'fr', name: 'Francês', native: 'Français' },
  { lang: 'en', countryCode: 'us', name: 'Inglês', native: 'English (US)' },
];

/**
 * Language picker styled as a choice between passport covers — one booklet per
 * language, showing the learner's level and progress in each.
 */
export function LanguageSwitcherSheet({
  currentTargetLanguage,
  lessonProgress,
  catchUpLessons,
  switchingLang,
  pendingLanguage,
  onSwitchLanguage,
  onClose,
}: LanguageSwitcherSheetProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !switchingLang) onClose();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose, switchingLang]);

  const passports = useMemo(
    () =>
      LANGUAGES.map((meta) => {
        const lessons = getLessonsForLanguage(meta.lang);
        const frontierId = resolveFrontierLessonId(meta.lang, lessonProgress?.[meta.lang]);
        const index = Math.max(0, lessons.findIndex((l) => l.id === frontierId));
        const level = (lessons[index]?.level ?? 'A1') as ProficiencyLevel;
        const done = index - getPendingCatchUp(lessons, index, catchUpLessons).size;
        const pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
        return { ...meta, done, total: lessons.length, level, pct, started: index > 0 };
      }),
    [lessonProgress, catchUpLessons],
  );

  if (typeof document === 'undefined') return null;

  // Portal to <body>: the dashboard's animated wrapper creates a stacking
  // context that would otherwise keep the sheet under the mobile BottomNav.
  return createPortal(
    <div
      className="lsw-backdrop fixed inset-0 z-[70] flex items-end justify-center md:items-center animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget && !switchingLang) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lsw-title"
        className="lsw-panel w-full max-w-xl animate-slide-up"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full md:hidden" style={{ backgroundColor: 'var(--color-border-strong)' }} />

        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="lsw-eyebrow">Seus passaportes</p>
            <h2 id="lsw-title" className="lsw-title">
              Qual idioma você quer praticar?
            </h2>
            <p className="lsw-sub">Seu progresso fica salvo em cada passaporte.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={switchingLang}
            aria-label="Fechar"
            className="lsw-close"
          >
            <X size={18} strokeWidth={2.4} />
          </button>
        </header>

        <ul className="lsw-grid">
          {passports.map((p) => {
            const cover = PASSPORT_COVERS[p.lang];
            const isCurrent = p.lang === currentTargetLanguage;
            const isPending = pendingLanguage === p.lang;
            return (
              <li key={p.lang}>
                <button
                  type="button"
                  disabled={switchingLang}
                  aria-current={isCurrent ? 'true' : undefined}
                  aria-label={`${p.name}: nível ${p.level}, ${p.done} de ${p.total} lições${isCurrent ? ' (em uso)' : ''}`}
                  onClick={() => (isCurrent ? onClose() : onSwitchLanguage(p.lang))}
                  className={`lsw-cover ${isCurrent ? 'is-current' : ''}`}
                  style={{ '--c': cover.cover, '--cd': cover.coverDeep } as CSSProperties}
                >
                  <span className="lsw-foil-frame" aria-hidden="true" />

                  <span className="lsw-cover-top">
                    <span className="lsw-foil-text">Passaporte</span>
                    {isCurrent ? (
                      <span className="lsw-badge">
                        <Check size={11} strokeWidth={3.2} aria-hidden="true" />
                        Em uso
                      </span>
                    ) : (
                      <span className="lsw-code">{cover.code}</span>
                    )}
                  </span>

                  <span className="lsw-emblem" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`https://flagcdn.com/w80/${p.countryCode}.png`} alt="" />
                  </span>

                  <span className="lsw-lang">{p.name}</span>
                  <span className="lsw-native">{p.native}</span>

                  <span className="lsw-stats">
                    <span className="lsw-level">
                      <span className="lsw-level-cap">Nível</span>
                      {p.level}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="lsw-progress-row">
                        <span>{p.started ? `${p.done}/${p.total} lições` : 'Comece do zero'}</span>
                        <span className="lsw-pct">{p.pct}%</span>
                      </span>
                      <span className="lsw-track">
                        <span style={{ width: `${Math.max(p.pct, p.started ? 2 : 0)}%` }} />
                      </span>
                    </span>
                  </span>

                  <span className="lsw-action">
                    {isPending ? (
                      <>
                        <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                        Abrindo passaporte…
                      </>
                    ) : isCurrent ? (
                      'Continuar aqui'
                    ) : p.started ? (
                      'Abrir este passaporte'
                    ) : (
                      'Começar este idioma'
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <style>{LSW_CSS}</style>
    </div>,
    document.body,
  );
}

const LSW_CSS = `
.lsw-backdrop { background: color-mix(in srgb, var(--color-shadow) 55%, transparent); backdrop-filter: blur(6px); }
.lsw-panel {
  background: var(--color-surface); color: var(--color-text-primary);
  border-radius: 28px 28px 0 0; padding: 14px 20px calc(24px + env(safe-area-inset-bottom, 0px));
  box-shadow: 0 -12px 48px color-mix(in srgb, var(--color-shadow) 25%, transparent); max-height: 92dvh; overflow-y: auto;
}
@media (min-width: 768px) { .lsw-panel { border-radius: 28px; padding: 28px; margin: 0 1rem; } }
.lsw-eyebrow { font-size: 10px; font-weight: 800; letter-spacing: 0.18em; text-transform: uppercase; color: var(--color-text-muted); }
.lsw-title {
  margin-top: 4px; font-family: var(--font-display, 'Fraunces', Georgia, serif);
  font-size: clamp(1.35rem, 4vw, 1.6rem); font-weight: 700; line-height: 1.15; text-wrap: balance;
}
.lsw-sub { margin-top: 6px; font-size: 14px; color: var(--color-text-secondary); }
.lsw-close {
  display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; flex-shrink: 0;
  border-radius: 9999px; border: 1.5px solid var(--color-border); color: var(--color-text-secondary); cursor: pointer;
  transition: background 150ms;
}
.lsw-close:hover:not(:disabled) { background: var(--color-surface-raised); }
.lsw-close:focus-visible { outline: 2px solid var(--color-gold); outline-offset: 2px; }
.lsw-grid { margin-top: 20px; display: grid; gap: 14px; grid-template-columns: 1fr; }
@media (min-width: 560px) { .lsw-grid { grid-template-columns: 1fr 1fr; } }

/* Passport cover card */
.lsw-cover {
  position: relative; width: 100%; display: flex; flex-direction: column; align-items: center; text-align: center;
  padding: 18px 18px 16px; border-radius: 10px 18px 18px 10px; cursor: pointer; color: var(--color-on-cover); overflow: hidden;
  background:
    radial-gradient(120% 80% at 20% 0%, color-mix(in srgb, var(--color-light) 10%, transparent), transparent 60%),
    linear-gradient(160deg, var(--c) 0%, var(--cd) 100%);
  box-shadow: inset 8px 0 10px -8px color-mix(in srgb, var(--color-shadow) 60%, transparent), 0 3px 0 var(--cd), 0 14px 28px -16px color-mix(in srgb, var(--color-shadow) 60%, transparent);
  transition: transform 180ms cubic-bezier(0.16,1,0.3,1), box-shadow 180ms;
}
.lsw-cover::before {
  /* leather grain */
  content: ''; position: absolute; inset: 0; pointer-events: none; opacity: 0.35;
  background-image: repeating-radial-gradient(circle at 30% 40%, color-mix(in srgb, var(--color-light) 5%, transparent) 0 1px, transparent 1px 3px);
}
.lsw-cover:hover:not(:disabled) { transform: translateY(-3px) rotate(-0.6deg); box-shadow: inset 8px 0 10px -8px color-mix(in srgb, var(--color-shadow) 60%, transparent), 0 5px 0 var(--cd), 0 22px 36px -18px color-mix(in srgb, var(--color-shadow) 65%, transparent); }
.lsw-cover:active:not(:disabled) { transform: translateY(1px); }
.lsw-cover:disabled { cursor: progress; }
.lsw-cover:disabled:not(.is-pending) { filter: saturate(0.9); }
.lsw-cover:focus-visible { outline: 3px solid var(--color-gold); outline-offset: 3px; }
.lsw-cover.is-current { box-shadow: inset 8px 0 10px -8px color-mix(in srgb, var(--color-shadow) 60%, transparent), 0 3px 0 var(--cd), 0 0 0 3px var(--color-gold), 0 14px 28px -16px color-mix(in srgb, var(--color-shadow) 60%, transparent); }
.lsw-foil-frame { position: absolute; inset: 8px 8px 8px 12px; border: 1px solid color-mix(in srgb, var(--color-gold) 45%, transparent); border-radius: 6px 12px 12px 6px; pointer-events: none; }
.lsw-cover-top { position: relative; width: 100%; display: flex; align-items: center; justify-content: space-between; padding: 0 4px; }
.lsw-foil-text { font-size: 10px; font-weight: 800; letter-spacing: 0.28em; text-transform: uppercase; color: var(--color-gold); }
.lsw-code { font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 11px; letter-spacing: 0.12em; color: color-mix(in srgb, var(--color-gold) 80%, transparent); }
.lsw-badge {
  display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border-radius: 9999px;
  background: var(--color-gold); color: var(--color-surface); font-size: 10px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase;
}
.lsw-emblem {
  position: relative; margin-top: 14px; width: 64px; height: 64px; border-radius: 9999px; display: flex; align-items: center; justify-content: center;
  border: 1.5px solid color-mix(in srgb, var(--color-gold) 80%, transparent); box-shadow: inset 0 0 0 4px color-mix(in srgb, var(--color-shadow) 12%, transparent), inset 0 0 0 5px color-mix(in srgb, var(--color-gold) 45%, transparent);
}
.lsw-emblem img { width: 34px; height: 34px; object-fit: cover; border-radius: 9999px; box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-gold) 60%, transparent); }
.lsw-lang { position: relative; margin-top: 10px; font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 1.45rem; font-weight: 700; line-height: 1.1; color: var(--color-gold-light); }
.lsw-native { position: relative; font-size: 12px; font-style: italic; color: color-mix(in srgb, var(--color-on-cover) 70%, transparent); }
.lsw-stats {
  position: relative; margin-top: 14px; width: 100%; display: flex; align-items: center; gap: 12px; text-align: left;
  padding: 10px 12px; border-radius: 12px; background: color-mix(in srgb, var(--color-shadow) 18%, transparent); border: 1px solid color-mix(in srgb, var(--color-gold) 25%, transparent);
}
.lsw-level {
  display: flex; flex-direction: column; align-items: center; justify-content: center; width: 46px; height: 46px; flex-shrink: 0;
  border-radius: 9999px; border: 1.5px solid var(--color-gold); color: var(--color-gold-light);
  font-family: var(--font-display, 'Fraunces', Georgia, serif); font-size: 17px; font-weight: 800; line-height: 1;
}
.lsw-level-cap { font-family: var(--font-body, 'DM Sans', system-ui, sans-serif); font-size: 7.5px; font-weight: 800; letter-spacing: 0.18em; text-transform: uppercase; margin-bottom: 2px; color: color-mix(in srgb, var(--color-gold) 85%, transparent); }
.lsw-progress-row { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; font-weight: 600; color: color-mix(in srgb, var(--color-on-cover) 85%, transparent); }
.lsw-pct { font-weight: 800; color: var(--color-gold-light); }
.lsw-track { display: block; margin-top: 6px; height: 6px; border-radius: 9999px; background: color-mix(in srgb, var(--color-on-cover) 15%, transparent); overflow: hidden; }
.lsw-track span { display: block; height: 100%; border-radius: inherit; background: var(--color-gold); }
.lsw-action {
  position: relative; margin-top: 14px; width: 100%; min-height: 44px; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  border-radius: 12px; font-size: 12px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase;
  background: var(--color-gold); color: var(--color-surface); box-shadow: 0 2px 0 var(--color-gold-dark);
}
.lsw-cover.is-current .lsw-action { background: transparent; color: var(--color-gold-light); box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--color-gold) 60%, transparent); }
@media (max-width: 559px) {
  .lsw-cover { padding: 14px 16px 14px; }
  .lsw-emblem { margin-top: 8px; width: 52px; height: 52px; }
  .lsw-emblem img { width: 28px; height: 28px; }
  .lsw-lang { margin-top: 6px; font-size: 1.3rem; }
  .lsw-stats, .lsw-action { margin-top: 10px; }
}
@media (prefers-reduced-motion: reduce) { .lsw-cover { transition: none; } }
`;
