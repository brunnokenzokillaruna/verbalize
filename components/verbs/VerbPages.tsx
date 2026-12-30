'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { TENSE_GROUPS, TENSE_LABELS } from '@/lib/verbs/tenseGroups';
import { AudioPlayerButton } from '@/components/lesson/AudioPlayerButton';
import {
  VANDERTRAMP_ACRONYM,
  VANDERTRAMP_VERBS,
  isVandertrampVerb,
  normalizeInfinitive,
} from '@/lib/pedagogy/vandertramp';
import { SCENES } from '@/lib/passportScenes';
import { getTenseUsage, resolveTenseExamples } from '@/lib/verbs/tenseUsage';
import type { VerbTenseKey } from '@/lib/verbs/tenseKeys';
import type { SupportedLanguage, VerbDocument } from '@/types';
import { extractVerbOnlyForm, getConjugationAudioText } from '@/utils/conjugationHelper';

type VerbPagesProps = {
  verb: VerbDocument;
  language: SupportedLanguage;
  /** Photo of the verb's meaning; undefined while it loads, null (the painted workshop) when none fits. */
  imageUrl?: string | null;
  selectedTense: string;
  onSelectTense: (tense: string) => void;
  onBack: () => void;
};

/** French tenses built with an auxiliary: where it matters that a verb takes être. */
const COMPOUND_TENSES = new Set(['past', 'pluperfect', 'conditionalPast', 'futurePerfect']);

const SINGULAR: Record<SupportedLanguage, ReadonlySet<string>> = {
  fr: new Set(['je', "j'", 'j’', 'tu', 'il', 'elle', 'on', 'il/elle', 'il/elle/on']),
  en: new Set(['i', 'he', 'she', 'it', 'he/she', 'he/she/it']),
};

/** Singular first, so that wide pages show the two groups side by side. */
function splitForms(forms: Record<string, string>, language: SupportedLanguage) {
  const rows = Object.entries(forms);
  const singular = rows.filter(([pronoun]) => SINGULAR[language].has(pronoun.toLowerCase()));
  return [singular, rows.filter((row) => !singular.includes(row))].filter((group) => group.length > 0);
}

/** One open verb over the two pages: photo, meaning and tenses, then the chosen tense. */
export function VerbPages({ verb, language, imageUrl, selectedTense, onSelectTense, onBack }: VerbPagesProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const tensesRef = useRef<HTMLDivElement>(null);

  const groups = TENSE_GROUPS.map((group) => ({
    ...group,
    tenses: group.tenses.filter((t) => verb.conjugations?.[t as VerbTenseKey]),
  })).filter((group) => group.tenses.length > 0);
  const tenses = groups.flatMap((group) => group.tenses);
  const active = tenses.includes(selectedTense) ? selectedTense : tenses[0];

  // A new tense starts at its top, and its button stays in sight on phones.
  useEffect(() => {
    listRef.current?.scrollTo({ top: 0 });
    const row = tensesRef.current;
    const button = row?.querySelector<HTMLElement>("[aria-pressed='true']");
    if (row && button) row.scrollTo({ left: button.offsetLeft - row.clientWidth / 2 + button.offsetWidth / 2, behavior: 'smooth' });
  }, [active]);

  const usesEtre = language === 'fr' && isVandertrampVerb(verb.infinitive);
  const forms = active ? verb.conjugations[active as VerbTenseKey] : undefined;
  const formGroups = forms ? splitForms(forms, language) : [];
  // The "when to use" copy always comes from the app, never from the stored verb.
  const examples = active
    ? resolveTenseExamples(verb.tenseGuides?.[active as VerbTenseKey], active as VerbTenseKey, language)
    : [];
  const at = active ? tenses.indexOf(active) : -1;
  const prev = tenses[at - 1];
  const next = tenses[at + 1];
  const label = (tense: string) => TENSE_LABELS[tense] ?? tense;

  return (
    <>
      <section className="vb-left" aria-labelledby="verb-heading">
        <div className="vb-verb-head">
          <button type="button" onClick={onBack} className="vb-back">
            <ArrowLeft size={18} strokeWidth={2.4} aria-hidden="true" />
            Seus verbos
          </button>
          {imageUrl === undefined ? (
            <span className="text-tinta-900 absolute inset-0 grid place-items-center">
              <Loader2 size={24} className="animate-spin" aria-label="Carregando imagem" />
            </span>
          ) : (
            <Image
              src={imageUrl ?? SCENES.oficina.src}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 520px"
              className="object-cover"
              style={imageUrl ? undefined : { objectPosition: SCENES.oficina.focus }}
              priority
            />
          )}
        </div>
        <div className="vb-verb-name">
          <div className="min-w-0">
            <h2 id="verb-heading" lang={language}>
              {verb.infinitive}
            </h2>
            <p>
              {verb.translation}
              {usesEtre && <span className="vb-badge">usa être no passado</span>}
            </p>
          </div>
          <AudioPlayerButton text={verb.infinitive} language={language} size="md" savedWord />
        </div>
        <div ref={tensesRef} className="vb-tenses relative" role="group" aria-label="Escolha o tempo">
          {groups.map((group) => (
            <div key={group.key} className="vb-tense-group" role="group" aria-label={group.label}>
              <span aria-hidden="true">{group.label}</span>
              {group.tenses.map((tense) => (
                <button key={tense} type="button" aria-pressed={tense === active} onClick={() => onSelectTense(tense)}>
                  {label(tense)}
                </button>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className="vb-right" aria-labelledby="tense-heading">
        {active && (
          <>
            <div ref={listRef} key={active} className="vb-list" tabIndex={-1}>
              <h3 id="tense-heading" className="vb-title">
                {label(active)}
              </h3>
              <p className="vb-sub">{getTenseUsage(active as VerbTenseKey, language)}</p>

              <div className={`vb-forms mt-3 ${formGroups.length > 1 ? 'is-pair' : ''}`}>
                {formGroups.map((rows) => (
                  <ul key={rows[0]![0]}>
                    {rows.map(([pronoun, form]) => (
                      <li key={pronoun} className="vb-form" lang={language}>
                        <span>{pronoun}</span>
                        <b>{extractVerbOnlyForm(pronoun, form, language)}</b>
                        <AudioPlayerButton text={getConjugationAudioText(pronoun, form, language)} language={language} size="sm" />
                      </li>
                    ))}
                  </ul>
                ))}
              </div>

              {usesEtre && COMPOUND_TENSES.has(active) && <EtreHint infinitive={verb.infinitive} />}

              {examples.length > 0 && (
                <div className="mt-5">
                  <h4 className="text-text-primary text-[16px] font-bold">
                    {examples.length > 1 ? 'Exemplos' : 'Exemplo'}
                  </h4>
                  <ul>
                    {examples.map(({ label: use, example }) => (
                      <li key={use ?? example.target} className="vb-example">
                        <div className="min-w-0 flex-1">
                          {use && <p className="text-text-secondary text-[14px] font-bold">{use}</p>}
                          <p lang={language} className="font-display text-text-primary mt-0.5 text-[18px] leading-snug font-bold">
                            {example.target}
                          </p>
                          <p className="text-text-secondary mt-0.5 text-[15px] leading-snug">{example.portuguese}</p>
                        </div>
                        <AudioPlayerButton text={example.target} language={language} size="sm" />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="vb-steps">
              {prev && (
                <button
                  type="button"
                  onClick={() => onSelectTense(prev)}
                  aria-label={`Tempo anterior: ${label(prev)}`}
                  className="pp-ghost-btn vb-step"
                >
                  <ChevronLeft size={20} strokeWidth={2.4} aria-hidden="true" />
                </button>
              )}
              {next ? (
                <button type="button" onClick={() => onSelectTense(next)} className="pp-cta vb-step gap-1.5">
                  <span className="truncate">{label(next)}</span>
                  <ChevronRight size={20} strokeWidth={2.4} aria-hidden="true" />
                </button>
              ) : (
                <button type="button" onClick={onBack} className="pp-cta vb-step">
                  Ver outro verbo
                </button>
              )}
            </div>
          </>
        )}
      </section>
    </>
  );
}

/** Only for verbs that take être, next to the tenses that use it. */
function EtreHint({ infinitive }: { infinitive: string }) {
  const [open, setOpen] = useState(false);
  const current = normalizeInfinitive(infinitive);
  return (
    <div className="bg-verb-bg mt-4 rounded-2xl px-4 py-3">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="focus-visible:ring-primary flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-lg text-left focus-visible:ring-2 focus-visible:outline-none"
      >
        <span className="text-text-primary text-[15px] leading-snug">
          Este verbo usa <b>être</b>, e não avoir. São 16 assim: <b>{VANDERTRAMP_ACRONYM}</b>.
        </span>
        <ChevronDown
          size={19}
          strokeWidth={2.4}
          aria-hidden="true"
          className={`shrink-0 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <ul className="animate-fade-in mt-2 grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          {VANDERTRAMP_VERBS.map((verb) => (
            <li
              key={`${verb.letter}-${verb.infinitive}`}
              className={`flex items-baseline gap-2 py-1 text-[15px] ${
                normalizeInfinitive(verb.infinitive) === current ? 'text-text-primary font-bold' : 'text-text-secondary'
              }`}
            >
              <b className="text-verb w-4 shrink-0">{verb.letter}</b>
              <span>
                {verb.infinitive}: {verb.meaningPt}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
