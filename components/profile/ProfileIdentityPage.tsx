'use client';

import { useMemo, type CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeftRight, Check, ChevronRight, Play } from 'lucide-react';
import { PASSPORT_COVERS } from '@/components/dashboard/passportCovers';
import { CollapsibleSection } from '@/components/ui/CollapsibleSection';
import { getEffectiveStreak } from '@/lib/stats';
import { getLessonsForLanguage } from '@/lib/curriculum';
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

function usePassports({ lessonProgress, catchUpLessons }: UserDocument) {
  return useMemo(
    () => LANGUAGES.map((meta) => ({ ...meta, progress: getPassportProgress(meta.lang, lessonProgress, catchUpLessons) })),
    [lessonProgress, catchUpLessons],
  );
}

function coverVars(language: SupportedLanguage): CSSProperties {
  const cover = PASSPORT_COVERS[language] ?? PASSPORT_COVERS.fr;
  return { '--pid-cover': cover.cover, '--pid-cover-deep': cover.coverDeep } as CSSProperties;
}

type IdentityProps = {
  profile: UserDocument;
  onOpenLanguageSheet: () => void;
};

/**
 * Top of the profile: the holder (photo, name, where they are), three key
 * numbers and the one action that matters most, continuing the course.
 */
export function ProfileIdentityCard({ profile, onOpenLanguageSheet }: IdentityProps) {
  const router = useRouter();
  const language = profile.currentTargetLanguage;
  const passports = usePassports(profile);
  const current = passports.find((p) => p.lang === language) ?? passports[0]!;
  const progress = current.progress;
  const streak = getEffectiveStreak(profile);
  const name = profile.name?.trim() || 'Viajante';
  const initials = name
    .split(/\s+/)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const since = toDate(profile.createdAt);
  const sinceLabel = since
    ? since.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
    : null;

  const nextLesson = getLessonsForLanguage(language)[progress.lessonsDone];
  const nextTitle = nextLesson
    ? nextLesson.uiTitle || nextLesson.grammarFocus.split(' — ')[0]
    : null;

  return (
    <section className="pid pid-card animate-slide-up-spring" style={coverVars(language)} aria-labelledby="pid-name">
      <style dangerouslySetInnerHTML={{ __html: PID_CSS }} />

      <div className="flex items-center justify-between gap-3">
        <p className="pid-eyebrow">Identificação</p>
        <button type="button" onClick={onOpenLanguageSheet} className="pid-chip" title="Trocar idioma">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://flagcdn.com/w40/${current.countryCode}.png`} alt="" className="h-3.5 w-auto rounded-[2px]" />
          <span>{current.name}</span>
          <ArrowLeftRight size={12} strokeWidth={2.6} aria-hidden="true" />
          <span className="sr-only">: trocar idioma</span>
        </button>
      </div>

      <div className="pid-holder">
        <div className="pid-photo" aria-hidden="true">
          <span className="pid-initials">{initials}</span>
          <span className="pid-photo-stamp">Verbalize</span>
        </div>
        <div className="min-w-0 flex-1">
          <h2 id="pid-name" className="pid-name">{name}</h2>
          <p className="pid-where">
            {current.name} · Nível {progress.level}
          </p>
          {progress.currentTheme && (
            <p className="pid-theme">
              Tema {progress.currentTheme.number}: {progress.currentTheme.name}
            </p>
          )}
          {sinceLabel && <p className="pid-since">Viajando desde {sinceLabel}</p>}
        </div>
      </div>

      <dl className="pid-stats">
        <div>
          <dt>{streak === 1 ? 'dia seguido' : 'dias seguidos'}</dt>
          <dd>{streak}</dd>
        </div>
        <div>
          <dt>{profile.totalLessonsCompleted === 1 ? 'lição feita' : 'lições feitas'}</dt>
          <dd>{profile.totalLessonsCompleted ?? 0}</dd>
        </div>
        <div>
          <dt>temas</dt>
          <dd>
            {progress.themesDone}
            <span className="pid-stat-of">/{progress.themesTotal}</span>
          </dd>
        </div>
      </dl>

      {nextTitle && (
        <button type="button" onClick={() => router.push('/lesson')} className="pid-cta">
          <span className="pid-cta-icon" aria-hidden="true">
            <Play size={16} fill="currentColor" />
          </span>
          <span className="min-w-0 flex-1 text-left">
            <span className="block text-[15px] font-bold leading-tight">Continuar o curso</span>
            <span className="block truncate text-[12.5px] font-medium opacity-80 mt-0.5">Próxima lição: {nextTitle}</span>
          </span>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      )}
    </section>
  );
}

/** One visa per language: level, current theme and stamped themes. */
export function ProfileVisas({ profile, onOpenLanguageSheet }: IdentityProps) {
  const language = profile.currentTargetLanguage;
  const passports = usePassports(profile);
  const summary = passports
    .map((p) => `${p.name} ${p.progress.level} · ${p.progress.lessonsDone}/${p.progress.lessonsTotal}`)
    .join('  ·  ');
  return (
    <CollapsibleSection
      className="pid"
      title="Seus vistos"
      description="Seu progresso fica salvo em cada idioma. Toque no outro visto para trocar."
      summary={summary}
    >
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
    </CollapsibleSection>
  );
}

/** Machine-readable zone of the passport: a closing decoration for the page. */
export function ProfileMrz({ profile }: { profile: UserDocument }) {
  const language = profile.currentTargetLanguage;
  const cover = PASSPORT_COVERS[language] ?? PASSPORT_COVERS.fr;
  const progress = getPassportProgress(language, profile.lessonProgress, profile.catchUpLessons);
  const streak = getEffectiveStreak(profile);
  const name = profile.name?.trim() || 'Viajante';
  const [first, ...rest] = name.split(/\s+/);
  const mrz1 = mrzLine(`P<${cover.code}${mrzText(rest.join(' ') || first || '')}<<${mrzText(first || '')}`);
  const mrz2 = mrzLine(
    `VZ${String(progress.lessonsDone).padStart(4, '0')}<${progress.level}<T${String(progress.themesDone).padStart(2, '0')}<S${String(streak).padStart(3, '0')}<${language.toUpperCase()}`,
  );
  return (
    <div className="pid-mrz" aria-hidden="true">
      <span>{mrz1}</span>
      <span>{mrz2}</span>
    </div>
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
      <span className="pid-visa-seal" style={{ '--seal': cover.cover } as CSSProperties} aria-hidden="true">
        <span className="pid-visa-seal-cap">Nível</span>
        <span className="pid-visa-seal-level">{progress.started ? progress.level : '—'}</span>
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://flagcdn.com/w40/${countryCode}.png`} alt="" className="h-3 w-auto rounded-[2px]" />
          <span className="pid-visa-name">{name}</span>
          {isCurrent ? (
            <span className="pid-visa-badge">
              <Check size={10} strokeWidth={3.2} aria-hidden="true" />
              Em uso
            </span>
          ) : (
            <span className="pid-visa-switch">Trocar</span>
          )}
        </span>
        <span className="pid-visa-theme">{progress.started ? themeLine : 'Ainda não começou'}</span>
        <span className="pid-visa-bar" aria-hidden="true">
          <span style={{ width: `${Math.max(pct, progress.started ? 2 : 0)}%`, '--bar': cover.cover } as CSSProperties} />
        </span>
        <span className="pid-visa-meta">
          {progress.themesDone} de {progress.themesTotal} temas · {progress.lessonsDone} de {progress.lessonsTotal} lições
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
      aria-label={`${name}: nível ${progress.level}, ${progress.themesDone} de ${progress.themesTotal} temas. Trocar para ${name}`}
    >
      {body}
    </button>
  );
}

const PID_CSS = `
.pid-card {
  display: flex; flex-direction: column; gap: 18px; padding: 18px;
  border-radius: 20px; background: var(--color-surface); border: 1px solid var(--color-border);
  box-shadow: 0 2px 0 var(--color-border), 0 14px 30px -24px color-mix(in srgb, var(--color-gold-dark) 45%, transparent);
}
@media (min-width: 640px) { .pid-card { padding: 22px 24px; } }
.pid-eyebrow {
  font-size: 10px; font-weight: 800; letter-spacing: 0.2em; text-transform: uppercase;
  color: var(--color-text-muted);
}
.pid-chip {
  display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 6px 12px; border-radius: 999px;
  font-size: 13px; font-weight: 700; color: var(--color-text-primary);
  background: var(--color-bg); border: 1px solid var(--color-border-strong);
  box-shadow: 0 2px 0 var(--color-border-strong); cursor: pointer; transition: transform 120ms;
}
.pid-chip:active { transform: translateY(1px); box-shadow: 0 1px 0 var(--color-border-strong); }
.pid-chip:focus-visible, .pid-visa:focus-visible, .pid-cta:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }

.pid-holder { display: flex; gap: 16px; align-items: center; }
.pid-photo {
  position: relative; flex-shrink: 0; width: 78px; height: 96px; border-radius: 10px;
  display: grid; place-items: center; overflow: hidden;
  background: linear-gradient(160deg, var(--pid-cover) 0%, var(--pid-cover-deep) 100%);
  box-shadow: 0 0 0 3px var(--color-surface), 0 0 0 4px color-mix(in srgb, var(--color-gold) 70%, transparent), 0 8px 18px -10px color-mix(in srgb, var(--color-shadow) 55%, transparent);
}
.pid-initials { font-family: var(--font-display, Fraunces, Georgia, serif); font-size: 30px; font-weight: 700; color: var(--color-on-cover); letter-spacing: -0.02em; }
.pid-photo-stamp {
  position: absolute; right: -14px; bottom: 9px; transform: rotate(-24deg);
  padding: 2px 16px; font-size: 7px; font-weight: 900; letter-spacing: 0.22em; text-transform: uppercase;
  color: var(--color-gold); border-top: 1px solid color-mix(in srgb, var(--color-gold) 60%, transparent); border-bottom: 1px solid color-mix(in srgb, var(--color-gold) 60%, transparent);
}
.pid-name {
  font-family: var(--font-display, Fraunces, Georgia, serif); font-size: 26px; font-weight: 700;
  line-height: 1.08; letter-spacing: -0.015em; color: var(--color-text-primary);
  overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
}
.pid-where { margin-top: 6px; font-size: 15px; font-weight: 700; color: var(--color-primary); }
.dark .pid-where { color: color-mix(in srgb, var(--color-primary), var(--color-light) 25%); }
.pid-theme { margin-top: 2px; font-size: 13px; color: var(--color-text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pid-since { margin-top: 2px; font-size: 12px; color: var(--color-text-muted); }
@media (min-width: 640px) {
  .pid-photo { width: 96px; height: 118px; }
  .pid-initials { font-size: 36px; }
  .pid-name { font-size: 32px; }
}

.pid-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-radius: 14px; background: var(--color-bg); border: 1px solid var(--color-border); }
.pid-stats > div { display: flex; flex-direction: column-reverse; align-items: center; justify-content: center; gap: 2px; padding: 12px 6px; text-align: center; }
.pid-stats > div + div { border-left: 1px dashed var(--color-border-strong); }
.pid-stats dd { font-family: var(--font-display, Fraunces, Georgia, serif); font-size: 24px; font-weight: 700; line-height: 1; color: var(--color-text-primary); font-variant-numeric: tabular-nums; }
.pid-stat-of { font-size: 14px; font-weight: 600; color: var(--color-text-muted); }
.pid-stats dt { font-size: 11.5px; font-weight: 600; color: var(--color-text-secondary); line-height: 1.2; }

.pid-cta {
  display: flex; align-items: center; gap: 12px; width: 100%; padding: 12px 14px 12px 12px; border-radius: 14px;
  color: var(--color-gold-light); background: linear-gradient(160deg, var(--pid-cover) 0%, var(--pid-cover-deep) 100%);
  box-shadow: 0 3px 0 var(--pid-cover-deep), 0 10px 20px -12px var(--pid-cover); cursor: pointer;
  transition: transform 120ms, box-shadow 120ms;
}
.pid-cta:hover { filter: brightness(1.08); }
.pid-cta:active { transform: translateY(2px); box-shadow: 0 1px 0 var(--pid-cover-deep); }
.pid-cta-icon { display: grid; place-items: center; width: 38px; height: 38px; flex-shrink: 0; border-radius: 999px; background: color-mix(in srgb, var(--color-gold-light) 16%, transparent); border: 1px solid color-mix(in srgb, var(--color-gold) 55%, transparent); color: var(--color-on-cover); }

.pid-visa {
  width: 100%; display: flex; align-items: center; gap: 14px; text-align: left;
  padding: 14px; border-radius: 16px; border: 1px solid var(--color-border);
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
.dark .pid-visa-seal { color: color-mix(in srgb, var(--seal), var(--color-light) 55%); border-color: color-mix(in srgb, var(--seal), var(--color-light) 45%); }
.pid-visa-seal-cap { font-size: 7px; font-weight: 900; letter-spacing: 0.18em; text-transform: uppercase; }
.pid-visa-seal-level { font-family: var(--font-display, Fraunces, Georgia, serif); font-size: 18px; font-weight: 800; line-height: 1; }
.pid-visa-name { font-size: 15px; font-weight: 800; color: var(--color-text-primary); }
.pid-visa-badge {
  display: inline-flex; align-items: center; gap: 3px; padding: 2px 8px; border-radius: 999px;
  font-size: 11px; font-weight: 800; color: var(--color-on-cover); background: var(--color-primary);
}
.pid-visa-switch { margin-left: auto; font-size: 12px; font-weight: 700; color: var(--color-primary); }
.dark .pid-visa-switch { color: color-mix(in srgb, var(--color-primary), var(--color-light) 30%); }
.pid-visa-theme { display: block; margin-top: 3px; font-size: 13px; color: var(--color-text-secondary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pid-visa-bar { display: block; margin-top: 9px; height: 6px; border-radius: 999px; background: var(--color-surface-raised); overflow: hidden; }
.pid-visa-bar > span { display: block; height: 100%; border-radius: 999px; background: var(--bar); }
.dark .pid-visa-bar > span { background: color-mix(in srgb, var(--bar), var(--color-light) 50%); }
.pid-visa-meta { display: block; margin-top: 6px; font-size: 12px; color: var(--color-text-muted); font-variant-numeric: tabular-nums; }

.pid-mrz {
  display: flex; flex-direction: column; gap: 2px; padding: 10px 12px; border-radius: 10px;
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace; font-size: 11px; letter-spacing: 0.14em;
  color: color-mix(in srgb, var(--color-text-primary) 45%, transparent);
  border-top: 1px dashed var(--color-border-strong);
  overflow: hidden; white-space: nowrap;
}
@media (min-width: 640px) { .pid-mrz { font-size: 13px; letter-spacing: 0.2em; } }
@media (prefers-reduced-motion: reduce) { .pid-chip, .pid-visa, .pid-cta { transition: none; } }
`;
