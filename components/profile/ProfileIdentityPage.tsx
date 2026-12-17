'use client';

import { useMemo, type CSSProperties } from 'react';
import { ArrowLeftRight, Check } from 'lucide-react';
import { PASSPORT_COVERS } from '@/components/dashboard/passportCovers';
import { getEffectiveStreak } from '@/lib/stats';
import { getPassportProgress, type PassportProgress } from '@/lib/curriculum/passportThemes';
import type { SupportedLanguage, UserDocument } from '@/types';

const LANGUAGES: Array<{ lang: SupportedLanguage; name: string; countryCode: string }> = [
  { lang: 'fr', name: 'Francês', countryCode: 'fr' },
  { lang: 'en', name: 'Inglês', countryCode: 'us' },
];

function mrzText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '<');
}

function mrzLine(value: string, length = 36): string {
  return mrzText(value).padEnd(length, '<').slice(0, length);
}

function toDate(value: unknown): Date | null {
  if (!value) return null;
  const v = value as { toDate?: () => Date; seconds?: number };
  if (typeof v.toDate === 'function') return v.toDate();
  if (typeof v.seconds === 'number') return new Date(v.seconds * 1000);
  const d = new Date(value as string);
  return Number.isNaN(d.getTime()) ? null : d;
}

type ProfileIdentityPageProps = {
  profile: UserDocument;
  onOpenLanguageSheet: () => void;
};

/** The profile's summary drawn as a passport data page: holder, visas and MRZ. */
export function ProfileIdentityPage({ profile, onOpenLanguageSheet }: ProfileIdentityPageProps) {
  const language = profile.currentTargetLanguage;
  const cover = PASSPORT_COVERS[language] ?? PASSPORT_COVERS.fr;
  const streak = getEffectiveStreak(profile);
  const name = profile.name?.trim() || 'Viajante';
  const initials = name
    .split(/\s+/)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const passports = useMemo(
    () => LANGUAGES.map((meta) => ({ ...meta, progress: getPassportProgress(meta.lang, profile.lessonProgress) })),
    [profile.lessonProgress],
  );
  const current = passports.find((p) => p.lang === language) ?? passports[0]!;

  const since = toDate(profile.createdAt);
  const sinceLabel = since
    ? since.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }).replace('.', '').replace(' de ', ' ')
    : '—';

  const [first, ...rest] = name.split(/\s+/);
  const mrz1 = mrzLine(`P<${cover.code}${mrzText(rest.join(' ') || first || '')}<<${mrzText(first || '')}`);
  const mrz2 = mrzLine(
    `VZ${String(current.progress.lessonsDone).padStart(4, '0')}<${current.progress.level}<T${String(
      current.progress.themesDone,
    ).padStart(2, '0')}<S${String(streak).padStart(3, '0')}<${language.toUpperCase()}`,
  );

  return (
    <section
      className="pid animate-slide-up-spring"
      style={{ '--pid-cover': cover.cover, '--pid-cover-deep': cover.coverDeep } as CSSProperties}
      aria-label="Página de identificação"
    >
      <style dangerouslySetInnerHTML={{ __html: PID_CSS }} />

      <header className="flex items-center justify-between gap-3">
        <p className="pid-eyebrow">Página de identificação</p>
        <button
          type="button"
          onClick={onOpenLanguageSheet}
          className="pid-chip"
          aria-label="Trocar idioma"
          title="Trocar idioma"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://flagcdn.com/w40/${current.countryCode}.png`} alt="" className="h-3.5 w-auto rounded-[2px]" />
          <span>{current.name}</span>
          <ArrowLeftRight size={12} strokeWidth={2.6} aria-hidden="true" />
        </button>
      </header>

      <div className="pid-holder">
        <div className="pid-photo" aria-hidden="true">
          <span className="pid-initials">{initials}</span>
          <span className="pid-photo-stamp">Verbalize</span>
        </div>

        <dl className="pid-fields">
          <div className="pid-field pid-field-wide">
            <dt>Nome</dt>
            <dd className="pid-name">{name}</dd>
          </div>
          <div className="pid-field">
            <dt>Nível atual</dt>
            <dd>{current.progress.level}</dd>
          </div>
          <div className="pid-field">
            <dt>Membro desde</dt>
            <dd>{sinceLabel}</dd>
          </div>
          <div className="pid-field">
            <dt>Sequência</dt>
            <dd>
              {streak} {streak === 1 ? 'dia' : 'dias'}
            </dd>
          </div>
          <div className="pid-field">
            <dt>Lições</dt>
            <dd>{profile.totalLessonsCompleted ?? 0}</dd>
          </div>
        </dl>
      </div>

      <div className="pid-visas">
        <p className="pid-eyebrow">Vistos</p>
        <ul className="flex flex-col gap-2.5">
          {passports.map((p) => (
            <li key={p.lang}>
              <VisaRow
                name={p.name}
                countryCode={p.countryCode}
                progress={p.progress}
                isCurrent={p.lang === language}
                onSwitch={onOpenLanguageSheet}
              />
            </li>
          ))}
        </ul>
      </div>

      <div className="pid-mrz" aria-hidden="true">
        <span>{mrz1}</span>
        <span>{mrz2}</span>
      </div>
    </section>
  );
}

function VisaRow({
  name,
  countryCode,
  progress,
  isCurrent,
  onSwitch,
}: {
  name: string;
  countryCode: string;
  progress: PassportProgress;
  isCurrent: boolean;
  onSwitch: () => void;
}) {
  const cover = PASSPORT_COVERS[progress.language];
  const pct = progress.lessonsTotal > 0 ? Math.round((progress.lessonsDone / progress.lessonsTotal) * 100) : 0;
  const themeLine = progress.currentTheme
    ? `Tema ${progress.currentTheme.number}: ${progress.currentTheme.name}`
    : 'Curso concluído';

  const body = (
    <>
      <span className="pid-visa-seal" style={{ '--seal': cover.cover } as CSSProperties}>
        <span className="pid-visa-seal-cap">Nível</span>
        <span className="pid-visa-seal-level">{progress.started ? progress.level : '—'}</span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://flagcdn.com/w40/${countryCode}.png`} alt="" className="h-3 w-auto rounded-[2px]" />
          <span className="pid-visa-name">{name}</span>
          {isCurrent && (
            <span className="pid-visa-badge">
              <Check size={10} strokeWidth={3.2} aria-hidden="true" />
              Em uso
            </span>
          )}
        </span>
        <span className="pid-visa-theme">
          {progress.started ? themeLine : 'Ainda não começou'}
        </span>
        <span className="pid-visa-bar" aria-hidden="true">
          <span style={{ width: `${Math.max(pct, progress.started ? 2 : 0)}%`, '--bar': cover.cover } as CSSProperties} />
        </span>
        <span className="pid-visa-meta">
          <strong>{progress.themesDone}</strong> de {progress.themesTotal} temas carimbados ·{' '}
          {progress.lessonsDone} de {progress.lessonsTotal} lições
        </span>
      </span>
    </>
  );

  if (isCurrent) {
    return <div className="pid-visa is-current">{body}</div>;
  }
  return (
    <button
      type="button"
      onClick={onSwitch}
      className="pid-visa"
      aria-label={`${name}: ${progress.themesDone} de ${progress.themesTotal} temas. Trocar para ${name}`}
    >
      {body}
    </button>
  );
}

const PID_CSS = `
.pid { display: flex; flex-direction: column; gap: 18px; }
.pid-eyebrow {
  font-size: 10px; font-weight: 800; letter-spacing: 0.2em; text-transform: uppercase;
  color: var(--color-text-muted);
}
.pid-chip {
  display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px; border-radius: 999px;
  font-size: 12px; font-weight: 700; color: var(--color-text-primary);
  background: var(--color-surface); border: 1px solid var(--color-border-strong);
  box-shadow: 0 2px 0 var(--color-border-strong); cursor: pointer; transition: transform 120ms;
}
.pid-chip:active { transform: translateY(1px); box-shadow: 0 1px 0 var(--color-border-strong); }
.pid-chip:focus-visible, .pid-visa:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }

.pid-holder { display: flex; gap: 16px; align-items: flex-start; }
.pid-photo {
  position: relative; flex-shrink: 0; width: 88px; height: 108px; border-radius: 10px;
  display: grid; place-items: center; overflow: hidden;
  background: linear-gradient(160deg, var(--pid-cover) 0%, var(--pid-cover-deep) 100%);
  box-shadow: 0 0 0 3px var(--vz-paper, #F5EEDC), 0 0 0 4px color-mix(in srgb, #D4B25A 70%, transparent), 0 8px 18px -10px rgba(0,0,0,0.55);
}
.pid-initials { font-family: var(--font-display, Fraunces, Georgia, serif); font-size: 34px; font-weight: 700; color: #F3E7C3; letter-spacing: -0.02em; }
.pid-photo-stamp {
  position: absolute; right: -14px; bottom: 10px; transform: rotate(-24deg);
  padding: 2px 16px; font-size: 8px; font-weight: 900; letter-spacing: 0.22em; text-transform: uppercase;
  color: #D4B25A; border-top: 1px solid rgba(212,178,90,0.6); border-bottom: 1px solid rgba(212,178,90,0.6);
}
.pid-fields { flex: 1; min-width: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 10px 14px; }
.pid-field { min-width: 0; }
.pid-field-wide { grid-column: 1 / -1; }
.pid-field dt { font-size: 9px; font-weight: 800; letter-spacing: 0.16em; text-transform: uppercase; color: var(--color-text-muted); }
.pid-field dd { margin-top: 2px; font-size: 14px; font-weight: 700; color: var(--color-text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pid-field dd.pid-name { font-family: var(--font-display, Fraunces, Georgia, serif); font-size: 20px; line-height: 1.15; }
@media (min-width: 640px) {
  .pid-photo { width: 104px; height: 128px; }
  .pid-fields { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}

.pid-visas { display: flex; flex-direction: column; gap: 10px; padding-top: 14px; border-top: 1px dashed var(--color-border-strong); }
.pid-visa {
  width: 100%; display: flex; align-items: center; gap: 14px; text-align: left;
  padding: 12px 14px; border-radius: 14px; border: 1px solid var(--color-border);
  background: var(--color-surface); cursor: pointer; transition: transform 120ms, border-color 120ms;
}
button.pid-visa:hover { border-color: var(--color-border-strong); }
button.pid-visa:active { transform: scale(0.99); }
.pid-visa.is-current { cursor: default; border-color: color-mix(in srgb, var(--color-primary) 45%, var(--color-border)); box-shadow: 0 2px 0 color-mix(in srgb, var(--color-primary) 30%, transparent); }
.pid-visa-seal {
  flex-shrink: 0; width: 54px; height: 54px; border-radius: 999px; display: flex; flex-direction: column;
  align-items: center; justify-content: center; transform: rotate(-8deg);
  color: var(--seal); border: 2px solid var(--seal); box-shadow: inset 0 0 0 3px var(--color-surface), inset 0 0 0 4px color-mix(in srgb, var(--seal) 60%, transparent);
}
.dark .pid-visa-seal { color: color-mix(in srgb, var(--seal), #fff 55%); border-color: color-mix(in srgb, var(--seal), #fff 45%); }
.pid-visa-seal-cap { font-size: 7px; font-weight: 900; letter-spacing: 0.18em; text-transform: uppercase; }
.pid-visa-seal-level { font-family: var(--font-display, Fraunces, Georgia, serif); font-size: 18px; font-weight: 800; line-height: 1; }
.pid-visa-name { font-size: 14px; font-weight: 800; color: var(--color-text-primary); }
.pid-visa-badge {
  display: inline-flex; align-items: center; gap: 3px; padding: 2px 7px; border-radius: 999px;
  font-size: 10px; font-weight: 800; color: #F3E7C3; background: var(--color-primary);
}
.pid-visa-theme { display: block; margin-top: 3px; font-size: 12px; color: var(--color-text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pid-visa-bar { display: block; margin-top: 8px; height: 6px; border-radius: 999px; background: var(--color-surface-raised); overflow: hidden; }
.pid-visa-bar > span { display: block; height: 100%; border-radius: 999px; background: var(--bar); }
.dark .pid-visa-bar > span { background: color-mix(in srgb, var(--bar), #fff 50%); }
.pid-visa-meta { display: block; margin-top: 6px; font-size: 11px; color: var(--color-text-muted); }
.pid-visa-meta strong { color: var(--color-text-primary); }

.pid-mrz {
  display: flex; flex-direction: column; gap: 2px; padding: 10px 12px; border-radius: 10px;
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-size: 11px; letter-spacing: 0.14em;
  color: color-mix(in srgb, var(--color-text-primary) 70%, transparent);
  background: color-mix(in srgb, var(--color-surface-raised) 70%, transparent);
  overflow: hidden; white-space: nowrap;
}
@media (min-width: 640px) { .pid-mrz { font-size: 13px; letter-spacing: 0.2em; } }
@media (prefers-reduced-motion: reduce) { .pid-chip, .pid-visa { transition: none; } }
`;
