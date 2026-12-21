'use client';

import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AudioPlayerButton } from '@/components/lesson/AudioPlayerButton';
import { TENSE_GROUPS, TENSE_LABELS } from '@/app/(app)/verbs/data';
import { getTenseUsage, resolveTenseExamples } from '@/lib/verbs/tenseUsage';
import type { VerbDocument, SupportedLanguage } from '@/types';
import type { VerbTenseKey } from '@/lib/verbs/tenseKeys';
import { extractVerbOnlyForm, getConjugationAudioText } from '@/utils/conjugationHelper';

interface VerbTenseListProps {
  verb: VerbDocument;
  selectedTense: string;
  onSelectTense: (tense: string) => void;
  language: SupportedLanguage;
}

const FR_SINGULAR = new Set(['je', 'tu', 'il', 'elle', 'on']);
const EN_SINGULAR = new Set(['I', 'you', 'he', 'she', 'it']);

function splitForms(
  forms: Record<string, string>,
  language: SupportedLanguage,
): { singular: [string, string][]; plural: [string, string][] } {
  const singular: [string, string][] = [];
  const plural: [string, string][] = [];
  const singularSet = language === 'fr' ? FR_SINGULAR : EN_SINGULAR;

  for (const [pronoun, form] of Object.entries(forms)) {
    const key = language === 'fr' ? pronoun.toLowerCase() : pronoun;
    if (singularSet.has(key) || (language === 'en' && pronoun === 'I')) {
      singular.push([pronoun, form]);
    } else {
      plural.push([pronoun, form]);
    }
  }

  return { singular, plural };
}

function FormRow({ pronoun, form, language }: { pronoun: string; form: string; language: SupportedLanguage }) {
  return (
    <li className="grid grid-cols-[4.75rem_minmax(0,1fr)_auto] items-center gap-x-3 py-2">
      <span className="text-[15px] text-text-muted">{pronoun}</span>
      <span className="break-words font-display text-[19px] font-semibold leading-snug text-text-primary">
        {extractVerbOnlyForm(pronoun, form, language)}
      </span>
      <AudioPlayerButton text={getConjugationAudioText(pronoun, form, language)} language={language} size="sm" />
    </li>
  );
}

function FormGroup({ title, rows, language }: { title: string; rows: [string, string][]; language: SupportedLanguage }) {
  if (rows.length === 0) return null;
  return (
    <div>
      <h4 className="pb-1 text-[13px] font-semibold text-text-muted">{title}</h4>
      <ul className="divide-y divide-border">
        {rows.map(([pronoun, form]) => (
          <FormRow key={pronoun} pronoun={pronoun} form={form} language={language} />
        ))}
      </ul>
    </div>
  );
}

export function VerbTenseList({ verb, selectedTense, onSelectTense, language }: VerbTenseListProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  const groups = TENSE_GROUPS.map((group) => ({
    ...group,
    tenses: group.tenses.filter((t) => verb.conjugations?.[t as keyof typeof verb.conjugations]),
  })).filter((group) => group.tenses.length > 0);
  const availableTenses = groups.flatMap((group) => group.tenses);

  const activeTense = availableTenses.includes(selectedTense) ? selectedTense : availableTenses[0];

  // Moving to another tense from the bottom buttons: bring its title back into view.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const panel = panelRef.current;
    if (panel && panel.getBoundingClientRect().top < 0) {
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [activeTense]);

  if (availableTenses.length === 0 || !activeTense) return null;

  const activeIndex = availableTenses.indexOf(activeTense);
  const forms = verb.conjugations[activeTense as keyof typeof verb.conjugations];
  // The "when to use" copy always comes from the app, never from the stored verb,
  // so it can be improved without touching verbs students already generated.
  const whenToUse = getTenseUsage(activeTense as VerbTenseKey, language);
  const examples = resolveTenseExamples(
    verb.tenseGuides?.[activeTense as VerbTenseKey],
    activeTense as VerbTenseKey,
    language,
  );
  const nextTense = availableTenses[activeIndex + 1];
  const prevTense = availableTenses[activeIndex - 1];
  const formGroups = forms ? splitForms(forms, language) : null;
  const activeLabel = TENSE_LABELS[activeTense] ?? activeTense;

  return (
    <section className="flex flex-col gap-6" aria-labelledby="tense-picker-heading">
      {/* Tense picker: every tense visible at once, grouped by when it happens */}
      <div className="flex flex-col gap-3">
        <h3 id="tense-picker-heading" className="font-display text-[19px] sm:text-xl font-bold leading-tight tracking-tight text-text-primary">
          Escolha o tempo
        </h3>
        <div className="flex flex-col gap-2.5">
          {groups.map((group) => (
            <div key={group.key} className="grid grid-cols-[3.75rem_minmax(0,1fr)] sm:grid-cols-[5rem_minmax(0,1fr)] items-start gap-x-2 sm:gap-x-3" role="group" aria-label={group.label}>
              <span className="pt-2 text-[13px] font-semibold text-text-muted">{group.label}</span>
              <div className="flex flex-wrap gap-1.5">
                {group.tenses.map((tense) => {
                  const isActive = tense === activeTense;
                  return (
                    <button
                      key={tense}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => onSelectTense(tense)}
                      className={`rounded-full border px-3 py-1.5 text-[13px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        isActive
                          ? 'border-transparent'
                          : 'border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text-primary'
                      }`}
                      style={
                        isActive
                          ? {
                              color: 'var(--color-on-cover)',
                              background: 'linear-gradient(160deg, var(--color-primary) 0%, var(--color-primary-dark) 100%)',
                              boxShadow: '0 2px 0 var(--color-primary-dark)',
                            }
                          : undefined
                      }
                    >
                      {TENSE_LABELS[tense] ?? tense}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* The chosen tense */}
      <div
        ref={panelRef}
        key={activeTense}
        className="flex scroll-mt-4 flex-col gap-4 rounded-2xl border border-border bg-surface p-4 sm:p-6 animate-slide-up"
        aria-live="polite"
      >
        <div>
          <p className="text-[13px] font-semibold text-text-muted tabular-nums">
            Tempo {activeIndex + 1} de {availableTenses.length}
          </p>
          <h3 className="mt-0.5 font-display text-[26px] sm:text-[28px] font-bold leading-tight tracking-tight text-text-primary">
            {activeLabel}
          </h3>
          <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-text-secondary">{whenToUse}</p>
        </div>

        {formGroups && (
          <div className="grid grid-cols-1 gap-x-8 gap-y-3 border-t border-border pt-3 sm:grid-cols-2" aria-label={`Formas no ${activeLabel}`}>
            <FormGroup title="Singular" rows={formGroups.singular} language={language} />
            <FormGroup title="Plural" rows={formGroups.plural} language={language} />
          </div>
        )}

        {examples.length > 0 && (
          <div className="rounded-xl px-4 py-3.5" style={{ backgroundColor: 'var(--color-surface-raised)' }}>
            <h4 className="text-[13px] font-semibold text-text-muted">
              {examples.length > 1 ? 'Exemplos' : 'Exemplo'}
            </h4>
            <ul className="mt-1 divide-y divide-border">
              {examples.map(({ label, example }) => (
                <li key={label ?? example.target} className="py-2.5 first:pt-1 last:pb-0">
                  {label && (
                    <p className="text-[13px] font-bold text-text-secondary">{label}</p>
                  )}
                  <div className="mt-0.5 flex items-start gap-3">
                    <blockquote className="min-w-0 flex-1">
                      <p className="font-display text-[17px] font-semibold leading-snug text-text-primary">{example.target}</p>
                      <p className="mt-1 text-sm leading-relaxed text-text-secondary">{example.portuguese}</p>
                    </blockquote>
                    <AudioPlayerButton text={example.target} language={language} size="sm" />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Step through the tenses in order */}
      <div className="flex gap-2">
        {prevTense && (
          <button
            type="button"
            onClick={() => onSelectTense(prevTense)}
            aria-label={`Tempo anterior: ${TENSE_LABELS[prevTense] ?? prevTense}`}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-text-secondary transition-transform active:translate-y-0.5 cursor-pointer hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <ChevronLeft size={20} aria-hidden />
          </button>
        )}
        {nextTense ? (
          <button
            type="button"
            onClick={() => onSelectTense(nextTense)}
            className="flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl px-4 text-[15px] font-bold transition-transform active:translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            style={{
              color: 'var(--color-on-cover)',
              background: 'linear-gradient(160deg, var(--color-primary) 0%, var(--color-primary-dark) 100%)',
              boxShadow: '0 3px 0 var(--color-primary-dark)',
            }}
          >
            <span className="truncate">Próximo: {TENSE_LABELS[nextTense] ?? nextTense}</span>
            <ChevronRight size={18} className="shrink-0" aria-hidden />
          </button>
        ) : (
          <p className="flex h-12 flex-1 items-center justify-center text-center text-sm font-medium text-text-muted">
            Você viu todos os tempos deste verbo.
          </p>
        )}
      </div>
    </section>
  );
}
