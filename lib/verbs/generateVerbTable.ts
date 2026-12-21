import type { SupportedLanguage, VerbDocument } from '@/types';
import type { VerbTenseKey } from './tenseKeys';
import { VERB_TABLE_VERSION } from './tenseKeys';
import { getTenseCategories, type TenseCategoryExamplesPayload } from './tenseUsage';

const LANG_LABEL: Record<SupportedLanguage, string> = {
  fr: 'French',
  en: 'American English',
};

function pronounBlock(language: SupportedLanguage): string {
  return language === 'fr'
    ? `"je": "form", "tu": "form", "il": "form", "elle": "form", "on": "form", "nous": "form", "vous": "form", "ils": "form", "elles": "form"`
    : `"I": "form", "you": "form", "he": "form", "she": "form", "it": "form", "we": "form", "they": "form"`;
}

const TENSE_HINT: Record<VerbTenseKey, { fr: string; en: string }> = {
  present: { fr: 'présent', en: 'present simple' },
  past: { fr: 'passé composé (e.g. je suis allé / j\'ai parlé)', en: 'simple past' },
  future: { fr: 'futur simple', en: 'will future' },
  imperfect: { fr: 'imparfait', en: 'past habitual / used to (simple forms OK)' },
  conditional: { fr: 'conditionnel présent', en: 'would + verb' },
  subjunctive: { fr: 'subjonctif présent', en: 'omit unless essential' },
  pluperfect: { fr: 'plus-que-parfait', en: 'past perfect (had + PP)' },
  conditionalPast: { fr: 'conditionnel passé', en: 'would have + PP' },
  nearFuture: { fr: 'futur proche (aller + infinitif)', en: 'going to + infinitive' },
  presentContinuous: { fr: 'omit for French', en: 'present continuous (am/is/are + -ing)' },
  pastContinuous: { fr: 'omit for French', en: 'past continuous (was/were + -ing)' },
  futurePerfect: { fr: 'futur antérieur', en: 'will have + PP' },
};

/** Tenses the full-table prompt generates for a brand-new verb. */
export const FULL_TABLE_TENSES_BY_LANG: Record<SupportedLanguage, readonly VerbTenseKey[]> = {
  fr: [
    'present',
    'past',
    'future',
    'imperfect',
    'conditional',
    'subjunctive',
    'pluperfect',
    'conditionalPast',
    'nearFuture',
    'futurePerfect',
  ],
  en: [
    'present',
    'past',
    'future',
    'conditional',
    'presentContinuous',
    'pastContinuous',
    'nearFuture',
  ],
};

export function buildFullVerbTablePrompt(
  infinitive: string,
  language: SupportedLanguage,
): { systemPrompt: string; prompt: string } {
  const pronouns = pronounBlock(language);
  const systemPrompt = `You are a language expert creating verb conjugation data for Brazilian Portuguese speakers learning ${LANG_LABEL[language]}. Respond with ONLY valid JSON, no markdown, no explanation.`;


  const tenseLines =
    language === 'fr'
      ? `    "present": { ${pronouns} },
    "past": { ${pronouns} },
    "future": { ${pronouns} },
    "imperfect": { ${pronouns} },
    "conditional": { ${pronouns} },
    "subjunctive": { ${pronouns} },
    "pluperfect": { ${pronouns} },
    "conditionalPast": { ${pronouns} },
    "nearFuture": { ${pronouns} },
    "futurePerfect": { ${pronouns} }`
      : `    "present": { ${pronouns} },
    "past": { ${pronouns} },
    "future": { ${pronouns} },
    "conditional": { ${pronouns} },
    "presentContinuous": { ${pronouns} },
    "pastContinuous": { ${pronouns} },
    "nearFuture": { ${pronouns} }`;

  const prompt = `Generate complete conjugation data for the ${LANG_LABEL[language]} verb "${infinitive}".

Output JSON in exactly this format:
{
  "infinitive": "${infinitive}",
  "language": "${language}",
  "translation": "Portuguese translation of the verb (infinitive form)",
  "tableVersion": ${VERB_TABLE_VERSION},
  "conjugations": {
${tenseLines}
  },
  "exampleSentences": [
    { "target": "Example sentence in ${LANG_LABEL[language]}", "portuguese": "Translation in Brazilian Portuguese" },
    { "target": "Another example", "portuguese": "Outra tradução" }
  ]
}

Rules:
${
  language === 'fr'
    ? `- Use exactly the separate pronouns je, tu, il, elle, on, nous, vous, ils, elles. Do NOT group them.
- past = passé composé; imperfect = imparfait; nearFuture = aller + infinitif; pluperfect = plus-que-parfait; conditionalPast = conditionnel passé; futurePerfect = futur antérieur.`
    : `- Use exactly the separate pronouns I, you, he, she, it, we, they. Do NOT group them.
- past = simple past; nearFuture = going to + verb; presentContinuous / pastContinuous = progressive forms.`
}
- Include every tense key shown above with ALL pronouns filled.
- Keep exampleSentences simple (A1-B1 vocabulary) — general usage, any tense.
- "translation" must be the Brazilian Portuguese infinitive (e.g., "ser/estar" for "être").`;

  return { systemPrompt, prompt };
}

export function buildMissingTensesPrompt(
  infinitive: string,
  language: SupportedLanguage,
  missing: VerbTenseKey[],
): { systemPrompt: string; prompt: string } {
  const pronouns = pronounBlock(language);
  const systemPrompt = `You are a language expert filling missing verb conjugations for Brazilian Portuguese speakers learning ${LANG_LABEL[language]}. Respond with ONLY valid JSON, no markdown.`;

  const blocks = missing
    .map((key) => {
      const hint = TENSE_HINT[key][language];
      return `    "${key}": { ${pronouns} }  /* ${hint} */`;
    })
    .join(',\n');

  const prompt = `Fill ONLY these missing conjugation tenses for the ${LANG_LABEL[language]} verb "${infinitive}".

Output JSON:
{
  "conjugations": {
${blocks}
  }
}

Rules:
${
  language === 'fr'
    ? `- Pronouns must be exactly: je, tu, il, elle, on, nous, vous, ils, elles (never grouped).`
    : `- Pronouns must be exactly: I, you, he, she, it, we, they (never grouped).`
}
- Every listed tense key must include ALL pronouns with correct forms.
- Do not invent extra tense keys.`;

  return { systemPrompt, prompt };
}

/**
 * Write the missing example sentences: one per usage category of each tense
 * (e.g. imparfait → situations/states, past habits, story background).
 * `missing` maps each tense to the category keys that still need an example.
 */
export function buildTenseExamplesPrompt(
  infinitive: string,
  language: SupportedLanguage,
  missing: Partial<Record<VerbTenseKey, string[]>>,
): { systemPrompt: string; prompt: string } {
  const systemPrompt = `You are a language teacher writing short contextual examples for Brazilian Portuguese speakers learning ${LANG_LABEL[language]}. Respond with ONLY valid JSON, no markdown.`;

  const tenseBlocks = (Object.entries(missing) as [VerbTenseKey, string[]][])
    .filter(([, cats]) => cats.length > 0)
    .map(([tense, cats]) => {
      const byKey = new Map(getTenseCategories(tense, language).map((c) => [c.key, c]));
      const lines = cats
        .map((cat) => {
          const hint = byKey.get(cat)?.hint ?? cat;
          return `      "${cat}": { "target": "${LANG_LABEL[language]} sentence — use: ${hint}", "portuguese": "Tradução em português brasileiro" }`;
        })
        .join(',\n');
      return `    "${tense}": {  /* ${TENSE_HINT[tense][language]} */\n${lines}\n    }`;
    })
    .join(',\n');

  const prompt = `For the ${LANG_LABEL[language]} verb "${infinitive}", write ONE example sentence for each usage below. Each tense has one entry per way it is used, so the learner sees the tense in each situation.

Output JSON:
{
  "tenseExamples": {
${tenseBlocks}
  }
}

Rules:
- Each sentence MUST conjugate "${infinitive}" in the named tense (not another tense), and MUST show the named use clearly.
- Sentences of the same tense must be different situations from each other.
- A1–B1 vocabulary, short and natural (one or two clauses).
- portuguese = natural Brazilian Portuguese translation.
- Keep exactly the tense keys and usage keys above. Do not invent extra keys.`;

  return { systemPrompt, prompt };
}

export function mergeVerbConjugations(
  base: VerbDocument['conjugations'],
  patch: Partial<VerbDocument['conjugations']> | undefined,
): VerbDocument['conjugations'] {
  if (!patch) return base;
  const next: VerbDocument['conjugations'] = { ...base };
  for (const [rawKey, forms] of Object.entries(patch)) {
    const key = rawKey as VerbTenseKey;
    if (!forms || Object.keys(forms).length === 0) continue;
    next[key] = forms;
  }
  return next;
}

export type TenseExamplesPayload = TenseCategoryExamplesPayload;

export function extractTenseExamples(
  payload: { tenseExamples?: unknown } | null | undefined,
): TenseExamplesPayload | undefined {
  const raw = payload?.tenseExamples;
  if (!raw || typeof raw !== 'object') return undefined;
  const out: TenseExamplesPayload = {};
  for (const [tense, cats] of Object.entries(raw as Record<string, unknown>)) {
    if (!cats || typeof cats !== 'object') continue;
    out[tense as VerbTenseKey] = cats as TenseExamplesPayload[VerbTenseKey];
  }
  return Object.keys(out).length > 0 ? out : undefined;
}
