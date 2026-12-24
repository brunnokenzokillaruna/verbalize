'use client';

import { useRouter } from 'next/navigation';
import { Play } from 'lucide-react';
import { TucaScene } from '@/components/dashboard/TucaScene';
import { useTucaTips, type TucaLine } from '@/components/dashboard/useTucaTips';
import { getLessonsForLanguage } from '@/lib/curriculum';
import { getPassportProgress } from '@/lib/curriculum/passportThemes';
import { SCENES } from '@/lib/passportScenes';
import { getEffectiveStreak } from '@/lib/stats';
import type { UserDocument } from '@/types';

const LANGUAGE_NAMES = { fr: 'Francês', en: 'Inglês' } as const;

const TIPS: TucaLine[] = [
  { text: 'Olha só o tanto que você já andou!', expression: 'animado' },
  { text: 'Me conta do que você gosta? Eu coloco nas lições.', expression: 'feliz' },
  { text: 'Foto de passaporte nunca fica boa. A sua ficou!', expression: 'piscadinha' },
];

function toDate(value: unknown): Date | null {
  if (!value) return null;
  const v = value as { toDate?: () => Date; seconds?: number };
  if (typeof v.toDate === 'function') return v.toDate();
  if (typeof v.seconds === 'number') return new Date(v.seconds * 1000);
  const d = new Date(value as string);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Left page: whose passport this is, three numbers and the next lesson. */
export function ProfileHolderPage({ profile }: { profile: UserDocument }) {
  const router = useRouter();
  const tuca = useTucaTips(TIPS);

  const language = profile.currentTargetLanguage;
  const progress = getPassportProgress(language, profile.lessonProgress, profile.catchUpLessons);
  const streak = getEffectiveStreak(profile);
  const lessons = profile.totalLessonsCompleted ?? 0;
  const name = profile.name?.trim() || 'Viajante';
  const initials = name
    .split(/\s+/)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
  const since = toDate(profile.createdAt)?.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const next = getLessonsForLanguage(language)[progress.lessonsDone];

  return (
    <section className="vb-left" aria-labelledby="profile-name">
      <div className="vb-scene">
        <TucaScene scene={SCENES.balcao} {...tuca} />
      </div>
      <div className="vb-today">
        <div className="pf-holder">
          <span className="pf-photo" aria-hidden="true">
            {initials}
          </span>
          <div className="min-w-0">
            <h2 id="profile-name" className="pf-name">
              {name}
            </h2>
            <p className="pf-where">
              <b>
                {LANGUAGE_NAMES[language]}, nível {progress.level}
              </b>
              {since && (
                <>
                  <br />
                  Viajando desde {since}
                </>
              )}
            </p>
          </div>
        </div>

        <dl className="pf-stats">
          <div>
            <dt>{streak === 1 ? 'dia seguido' : 'dias seguidos'}</dt>
            <dd>{streak}</dd>
          </div>
          <div>
            <dt>{lessons === 1 ? 'lição feita' : 'lições feitas'}</dt>
            <dd>{lessons}</dd>
          </div>
          <div>
            <dt>de {progress.themesTotal} temas</dt>
            <dd>{progress.themesDone}</dd>
          </div>
        </dl>

        {next && (
          <>
            <p className="pf-next">
              Próxima lição: <b>{next.uiTitle || next.grammarFocus.split(' — ')[0]}</b>
            </p>
            <button type="button" onClick={() => router.push('/lesson')} className="pp-cta vb-cta">
              <Play size={17} fill="currentColor" aria-hidden="true" />
              Continuar o curso
            </button>
          </>
        )}
      </div>
    </section>
  );
}
