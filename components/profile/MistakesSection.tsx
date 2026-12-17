'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Check, ChevronRight, Loader2 } from 'lucide-react';
import { getUserMistakes } from '@/services/firestore';
import { LanguageFlag } from '@/components/LanguageFlag';
import { MistakeListSheet } from '@/components/mistakes/MistakeListSheet';
import { MISTAKE_THEME } from '@/components/mistakes/mistakeTheme';
import { SectionHeading } from '@/components/profile/SectionHeading';
import type { LessonMistakeDocument, SupportedLanguage } from '@/types';

const LANGUAGE_NAMES: Record<SupportedLanguage, string> = { fr: 'Francês', en: 'Inglês' };

export function MistakesSection({
  uid,
  language,
  onCountChange,
}: {
  uid: string;
  /** Language in use: its mistakes are shown first. */
  language: SupportedLanguage;
  onCountChange?: (count: number) => void;
}) {
  const router = useRouter();
  const [allMistakes, setAllMistakes] = useState<LessonMistakeDocument[]>([]);
  const [viewLanguage, setViewLanguage] = useState<SupportedLanguage>(language);
  const [mistakesLoading, setMistakesLoading] = useState(true);
  const [showList, setShowList] = useState(false);

  useEffect(() => {
    setMistakesLoading(true);
    getUserMistakes(uid)
      .then((list) => {
        setAllMistakes(list);
        setMistakesLoading(false);
      })
      .catch(() => {
        setAllMistakes([]);
        setMistakesLoading(false);
      });
  }, [uid]);

  useEffect(() => setViewLanguage(language), [language]);

  const counts = {
    fr: allMistakes.filter((m) => m.language === 'fr').length,
    en: allMistakes.filter((m) => m.language === 'en').length,
  } satisfies Record<SupportedLanguage, number>;
  const mistakes = allMistakes.filter((m) => m.language === viewLanguage);

  const currentLanguageCount = counts[language];
  useEffect(() => {
    if (!mistakesLoading) onCountChange?.(currentLanguageCount);
  }, [mistakesLoading, currentLanguageCount, onCountChange]);

  const otherLanguage: SupportedLanguage = viewLanguage === 'fr' ? 'en' : 'fr';
  const languageSwitch =
    counts[otherLanguage] > 0 ? (
      <div className="flex gap-1.5" role="group" aria-label="Erros por idioma">
        {(['fr', 'en'] as const).map((lang) => {
          const active = viewLanguage === lang;
          return (
            <button
              key={lang}
              type="button"
              aria-pressed={active}
              onClick={() => setViewLanguage(lang)}
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              style={{
                borderColor: active ? 'var(--color-primary)' : 'var(--color-border)',
                backgroundColor: active ? 'var(--color-primary-light)' : 'var(--color-surface)',
                color: active ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              }}
            >
              <LanguageFlag language={lang} size="xs" />
              {LANGUAGE_NAMES[lang]} · {counts[lang]}
            </button>
          );
        })}
      </div>
    ) : null;

  function startReview(mistake: LessonMistakeDocument) {
    if (mistake.id) router.push(`/review?id=${mistake.id}`);
  }

  const heading = (
    <SectionHeading
      id="mistakes-heading"
      title="Erros para revisar"
      description={
        mistakesLoading
          ? 'Carregando…'
          : mistakes.length === 0
            ? `Nada pendente em ${LANGUAGE_NAMES[viewLanguage].toLowerCase()}.`
            : `${mistakes.length} ${mistakes.length === 1 ? 'erro' : 'erros'} de lições em ${LANGUAGE_NAMES[viewLanguage].toLowerCase()}. Revisar fixa a regra.`
      }
    />
  );

  if (mistakesLoading) {
    return (
      <section className="flex flex-col gap-3" aria-labelledby="mistakes-heading" aria-busy="true">
        {heading}
        <div className="flex items-center gap-2.5 py-2">
          <Loader2 size={16} className="animate-spin text-text-muted" />
          <span className="text-sm text-text-muted">Carregando revisões…</span>
        </div>
      </section>
    );
  }

  if (mistakes.length === 0) {
    return (
      <section className="flex flex-col gap-3" aria-labelledby="mistakes-heading">
        {heading}
        {languageSwitch}
        <div
          className="flex items-center gap-3 rounded-2xl px-4 py-3.5 border animate-slide-up-spring"
          style={{
            borderColor: 'color-mix(in srgb, var(--color-success) 25%, transparent)',
            backgroundColor: 'var(--color-success-bg)',
          }}
        >
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white"
            style={{ backgroundColor: 'var(--color-success)' }}
            aria-hidden="true"
          >
            <Check size={15} strokeWidth={3} />
          </span>
          <p className="text-sm text-text-primary">
            <strong className="font-bold">Tudo revisado.</strong>{' '}
            <span className="text-text-secondary">Os erros das próximas lições aparecem aqui.</span>
          </p>
        </div>
      </section>
    );
  }

  const next = mistakes[0];

  return (
    <section className="flex flex-col gap-3" aria-labelledby="mistakes-heading">
      {heading}
      {languageSwitch}
      <div
        className="relative overflow-hidden rounded-2xl border bg-surface p-4 sm:p-5 flex flex-col gap-3.5 animate-slide-up-spring"
        style={{ borderColor: 'var(--color-border)' }}
      >
        <span
          className="absolute inset-y-0 left-0 w-1"
          style={{ backgroundColor: MISTAKE_THEME.accent }}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="text-xs font-semibold text-text-muted">Próximo da fila</p>
          <p className="mt-1 text-[15px] font-bold leading-snug text-text-primary line-clamp-2">
            {next.grammarFocus}
          </p>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-text-muted">
            <LanguageFlag language={next.language} size="xs" />
            Nível {next.level}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <button
            type="button"
            onClick={() => startReview(next)}
            className="flex items-center justify-center gap-1.5 rounded-xl px-5 py-3 text-sm font-bold transition-all active:translate-y-[1px] cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error"
            style={{
              color: MISTAKE_THEME.accent,
              borderColor: `color-mix(in srgb, ${MISTAKE_THEME.accent} 45%, transparent)`,
              backgroundColor: 'var(--color-error-bg)',
              boxShadow: `0 2px 0 color-mix(in srgb, ${MISTAKE_THEME.accent} 30%, transparent)`,
            }}
          >
            Revisar agora
            <ChevronRight size={16} />
          </button>
          {mistakes.length > 1 && (
            <button
              type="button"
              onClick={() => setShowList(true)}
              className="rounded-xl px-4 py-3 text-sm font-semibold text-text-secondary hover:text-text-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Ver todos ({mistakes.length})
            </button>
          )}
        </div>
      </div>

      {showList && (
        <MistakeListSheet
          mistakes={mistakes}
          onSelect={(m) => {
            setShowList(false);
            startReview(m);
          }}
          onClose={() => setShowList(false)}
        />
      )}
    </section>
  );
}
