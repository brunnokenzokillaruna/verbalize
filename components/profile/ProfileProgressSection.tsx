'use client';

import { useState, type CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import { PASSPORT_COVERS } from '@/components/dashboard/passportCovers';
import { LanguageFlag } from '@/components/LanguageFlag';
import { MistakeListSheet } from '@/components/mistakes/MistakeListSheet';
import { getPassportProgress } from '@/lib/curriculum/passportThemes';
import { isCoursePaused } from '@/lib/pausedCourses';
import { getCumulativeProductionBreakdown, getWeeklyProductionBreakdown } from '@/lib/productionStatsHelpers';
import type { LessonMistakeDocument, SupportedLanguage, UserDocument } from '@/types';

const LANGUAGES = [
  { lang: 'fr', name: 'Francês' },
  { lang: 'en', name: 'Inglês' },
] as const;

type ProfileProgressSectionProps = {
  profile: UserDocument;
  /** Mistakes in every language; null while they load. */
  mistakes: LessonMistakeDocument[] | null;
  onOpenLanguageSheet: () => void;
};

function PaintedObject({ name }: { name: string }) {
  return (
    <span className="vb-object">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/profile/${name}.webp`} alt="" draggable={false} />
    </span>
  );
}

export function ProfileProgressSection({ profile, mistakes, onOpenLanguageSheet }: ProfileProgressSectionProps) {
  return (
    <>
      <Mistakes key={profile.currentTargetLanguage} mistakes={mistakes} language={profile.currentTargetLanguage} />
      <Passports profile={profile} onOpenLanguageSheet={onOpenLanguageSheet} />
      <Production profile={profile} />
    </>
  );
}

function Mistakes({ mistakes, language }: { mistakes: LessonMistakeDocument[] | null; language: SupportedLanguage }) {
  const router = useRouter();
  const [view, setView] = useState<SupportedLanguage>(language);
  const [showList, setShowList] = useState(false);

  const list = mistakes?.filter((m) => m.language === view) ?? [];
  const other = LANGUAGES.find((l) => l.lang !== view)!;
  const otherCount = isCoursePaused(other.lang) ? 0 : (mistakes?.filter((m) => m.language === other.lang).length ?? 0);
  const next = list[0];
  const review = (mistake: LessonMistakeDocument) => {
    if (mistake.id) router.push(`/review?id=${mistake.id}`);
  };

  return (
    <section className="pf-block" aria-labelledby="mistakes-heading" aria-busy={mistakes === null}>
      <h2 id="mistakes-heading" className="pf-title">
        {list.length === 0 ? 'Erros para rever' : `${list.length} ${list.length === 1 ? 'erro' : 'erros'} para rever`}
        {view !== language && ` em ${view === 'fr' ? 'francês' : 'inglês'}`}
      </h2>
      <div className="pf-row">
        <PaintedObject name="borracha" />
        <span className="min-w-0 flex-1" aria-live="polite">
          <span className="pf-row-main line-clamp-2">
            {mistakes === null ? 'Carregando…' : next ? next.grammarFocus : 'Tudo revisado'}
          </span>
          {mistakes !== null && (
            <span className="pf-row-sub">
              {next ? `Nível ${next.level}, o próximo da fila` : 'Os erros das próximas lições aparecem aqui.'}
            </span>
          )}
        </span>
        {next && (
          <button type="button" onClick={() => review(next)} className="pf-btn">
            Rever
          </button>
        )}
      </div>
      {(list.length > 1 || otherCount > 0) && (
        <div className="-mb-2 flex flex-wrap gap-x-5">
          {list.length > 1 && (
            <button type="button" onClick={() => setShowList(true)} className="pf-link">
              Ver todos
            </button>
          )}
          {otherCount > 0 && (
            <button type="button" onClick={() => setView(other.lang)} className="pf-link">
              {other.name} ({otherCount})
            </button>
          )}
        </div>
      )}
      {showList && (
        <MistakeListSheet
          mistakes={list}
          onSelect={(m) => {
            setShowList(false);
            review(m);
          }}
          onClose={() => setShowList(false)}
        />
      )}
    </section>
  );
}

function Passports({ profile, onOpenLanguageSheet }: { profile: UserDocument; onOpenLanguageSheet: () => void }) {
  return (
    <section className="pf-block" aria-labelledby="passports-heading">
      <h2 id="passports-heading" className="pf-title">
        Seus idiomas
      </h2>
      {LANGUAGES.map(({ lang, name }) => {
        const progress = getPassportProgress(lang, profile.lessonProgress, profile.catchUpLessons);
        const cover = PASSPORT_COVERS[lang];
        const done = progress.lessonsTotal > 0 ? progress.lessonsDone / progress.lessonsTotal : 0;
        const current = lang === profile.currentTargetLanguage;
        return (
          <div key={lang} className="pf-row">
            <span className="pf-cover" style={{ '--c': cover.cover, '--cd': cover.coverDeep } as CSSProperties}>
              <LanguageFlag language={lang} size="sm" alt="" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2.5">
                <span className="pf-row-main">
                  {name}
                  {progress.started && `, nível ${progress.level}`}
                </span>
                {current && <span className="pf-tag">Em uso</span>}
                {isCoursePaused(lang) && <span className="pf-tag is-paused">Em obras</span>}
              </span>
              <span className="pf-row-sub">
                {isCoursePaused(lang) && !progress.started
                  ? 'Volta com um curso novo'
                  : progress.started || current
                  ? `${progress.lessonsDone} de ${progress.lessonsTotal} lições`
                  : 'Ainda não começou'}
              </span>
              <span className="pf-bar" aria-hidden="true">
                <span style={{ transform: `scaleX(${progress.lessonsDone > 0 ? Math.max(done, 0.02) : 0})` }} />
              </span>
            </span>
            {!current && !isCoursePaused(lang) && (
              <button type="button" onClick={onOpenLanguageSheet} className="pf-btn is-quiet" aria-label={`Trocar para ${name}`}>
                Trocar
              </button>
            )}
          </div>
        );
      })}
    </section>
  );
}

/** Speaking and writing in the lessons: how many attempts were accepted. */
function Production({ profile }: { profile: UserDocument }) {
  const total = getCumulativeProductionBreakdown(profile);
  const week = getWeeklyProductionBreakdown(profile);
  const rows = [
    {
      object: 'microfone',
      title: 'Repetir em voz alta',
      accepted: Math.max(0, total.oralAccepted - total.oralSpontaneousAccepted),
      attempts: Math.max(0, total.oralAttempts - total.oralSpontaneousAttempts),
      week: week.oralEcho,
    },
    {
      object: 'conversa',
      title: 'Falar com suas palavras',
      accepted: total.oralSpontaneousAccepted,
      attempts: total.oralSpontaneousAttempts,
      week: week.oralSpontaneous,
    },
    {
      object: 'escrita',
      title: 'Escrever',
      accepted: total.writtenAccepted,
      attempts: total.writtenAttempts,
      week: week.written,
    },
  ];

  return (
    <section className="pf-block" aria-labelledby="production-heading">
      <h2 id="production-heading" className="pf-title">
        Suas frases
      </h2>
      <p className="pf-note">Quantas foram aceitas quando você falou ou escreveu nas lições.</p>
      {rows.map((r) => (
        <div key={r.object} className="pf-row">
          <PaintedObject name={r.object} />
          <span className="min-w-0 flex-1">
            <span className="pf-row-main">{r.title}</span>
            <span className="pf-row-sub">
              {r.attempts > 0
                ? `${r.accepted} de ${r.attempts} aceitas${r.week > 0 ? `, ${r.week} nesta semana` : ''}`
                : 'Nenhuma tentativa ainda'}
            </span>
            {r.attempts > 0 && (
              <span className="pf-bar" aria-hidden="true">
                <span style={{ transform: `scaleX(${Math.min(1, r.accepted / r.attempts)})` }} />
              </span>
            )}
          </span>
        </div>
      ))}
    </section>
  );
}
