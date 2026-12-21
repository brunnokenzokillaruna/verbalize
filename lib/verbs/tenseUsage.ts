import type { SupportedLanguage, VerbDocument, VerbTenseExample, VerbTenseGuide } from '@/types';
import type { VerbTenseKey } from './tenseKeys';
import { hasVerbTense } from './tenseKeys';

/** One way a tense is used. Each one gets its own example sentence. */
export interface TenseUsageCategory {
  /** Stable id stored in Firestore (`tenseGuides[tense].examples[key]`). Never rename. */
  key: string;
  /** PT-BR label shown above the example. Free to change. */
  label: string;
  /** English instruction for the example writer (AI prompt only). */
  hint: string;
}

export interface TenseUsage {
  /** PT-BR: when the learner should reach for this tense. */
  summary: string;
  categories: TenseUsageCategory[];
}

/**
 * Shared "when to use" copy for Verb Explorer, the same for every verb of a
 * language. Read straight from here at render time, so changing the copy never
 * needs a Firestore migration. Only the example sentences are stored per verb.
 */
const TENSE_USAGE: Record<SupportedLanguage, Partial<Record<VerbTenseKey, TenseUsage>>> = {
  fr: {
    present: {
      summary:
        'Use quando quiser falar do que acontece agora, do que você faz sempre ou de algo que é verdade.',
      categories: [
        { key: 'now', label: 'O que acontece agora', hint: 'something happening right now' },
        { key: 'routine', label: 'Rotina e hábitos', hint: 'a routine or habit (tous les jours, souvent…)' },
        { key: 'facts', label: 'Fatos e verdades', hint: 'a general fact or something always true' },
      ],
    },
    past: {
      summary:
        'Use quando quiser contar algo que aconteceu e terminou no passado, como um acontecimento pontual.',
      categories: [
        { key: 'completed', label: 'Ação concluída', hint: 'one finished action at a specific past moment (hier, la semaine dernière…)' },
        { key: 'sequence', label: 'Sequência de acontecimentos', hint: 'two or more past actions in a row (d’abord… puis…)' },
        { key: 'interruption', label: 'Algo que interrompe a cena', hint: 'a sudden past event that interrupts a background described in the imparfait (quand…)' },
      ],
    },
    imperfect: {
      summary:
        'Use quando quiser falar sobre como as coisas eram, o que acontecia ou o que você costumava fazer no passado.',
      categories: [
        { key: 'states', label: 'Situações e estados', hint: 'how things were: a description, feeling or state in the past' },
        { key: 'habits', label: 'Hábitos no passado', hint: 'a repeated habit in the past (quand j’étais petit, tous les étés…)' },
        { key: 'background', label: 'Contexto de uma história', hint: 'the background of a story, an action in progress when something else happened' },
      ],
    },
    pluperfect: {
      summary:
        'Use quando quiser dizer que algo já tinha acontecido antes de outro momento do passado.',
      categories: [
        { key: 'before', label: 'Antes de outra ação passada', hint: 'an action finished before another past action (quand je suis arrivé, il avait déjà…)' },
        { key: 'reason', label: 'Explicar o motivo', hint: 'explains the cause of a past situation (parce que…)' },
      ],
    },
    nearFuture: {
      summary:
        'Use quando quiser dizer o que você vai fazer em breve ou algo que já está decidido. É o jeito mais comum de falar do futuro na conversa.',
      categories: [
        { key: 'plans', label: 'Planos já decididos', hint: 'a plan already decided (ce soir, demain…)' },
        { key: 'imminent', label: 'Algo prestes a acontecer', hint: 'something about to happen very soon' },
      ],
    },
    future: {
      summary:
        'Use quando quiser fazer previsões, promessas ou falar de planos mais distantes. Soa um pouco mais formal que o futuro próximo.',
      categories: [
        { key: 'predictions', label: 'Previsões', hint: 'a prediction about the future' },
        { key: 'promises', label: 'Promessas', hint: 'a promise or commitment' },
        { key: 'condition', label: 'Consequência de uma condição', hint: 'the result of a condition: si + présent, futur simple' },
      ],
    },
    futurePerfect: {
      summary:
        'Use quando quiser dizer que algo já vai estar terminado antes de um momento no futuro.',
      categories: [
        { key: 'beforeFuture', label: 'Pronto antes de um momento futuro', hint: 'an action that will be finished before a future moment (avant…, quand…, d’ici…)' },
        { key: 'guess', label: 'Suposição sobre o que aconteceu', hint: 'a guess about something that probably happened (il aura oublié = ele deve ter esquecido)' },
      ],
    },
    conditional: {
      summary:
        'Use quando quiser falar do que você faria numa situação imaginada, pedir algo com educação ou dizer o que gostaria.',
      categories: [
        { key: 'hypothesis', label: 'Situações imaginadas', hint: 'an imagined situation: si + imparfait, conditionnel' },
        { key: 'polite', label: 'Pedidos educados', hint: 'a polite request or question' },
        { key: 'wishes', label: 'Desejos e conselhos', hint: 'a wish or a piece of advice' },
      ],
    },
    conditionalPast: {
      summary:
        'Use quando quiser falar do que teria acontecido, mas não aconteceu, ou de algo de que você se arrepende.',
      categories: [
        { key: 'pastHypothesis', label: 'Se tivesse sido diferente', hint: 'an unreal past condition: si + plus-que-parfait, conditionnel passé' },
        { key: 'regret', label: 'Arrependimento', hint: 'a regret or reproach about the past' },
      ],
    },
    subjunctive: {
      summary:
        'Use depois de expressões de necessidade, vontade, emoção ou dúvida, quando a ação é algo desejado ou incerto, e não um fato.',
      categories: [
        { key: 'necessity', label: 'Necessidade', hint: 'after il faut que / il est important que' },
        { key: 'wish', label: 'Vontade', hint: 'after vouloir que / aimer que / préférer que' },
        { key: 'emotion', label: 'Emoções', hint: 'after an emotion: je suis content que / j’ai peur que' },
        { key: 'doubt', label: 'Dúvida', hint: 'after doubt: je doute que / je ne pense pas que' },
      ],
    },
  },
  en: {
    present: {
      summary:
        'Use quando quiser falar da sua rotina, do que você faz sempre ou de algo que é verdade.',
      categories: [
        { key: 'routine', label: 'Rotina e hábitos', hint: 'a routine or habit (every day, usually…)' },
        { key: 'facts', label: 'Fatos e verdades', hint: 'a general fact or something always true' },
        { key: 'schedules', label: 'Horários e programações', hint: 'a fixed timetable or schedule (the train leaves at…)' },
      ],
    },
    presentContinuous: {
      summary:
        'Use quando quiser falar do que está acontecendo agora, de uma situação temporária ou de um plano já combinado.',
      categories: [
        { key: 'now', label: 'Acontecendo agora', hint: 'an action in progress right now' },
        { key: 'temporary', label: 'Situação temporária', hint: 'a temporary situation (this week, these days…)' },
        { key: 'arranged', label: 'Planos combinados', hint: 'a fixed future arrangement (tomorrow, on Friday…)' },
      ],
    },
    past: {
      summary:
        'Use quando quiser contar algo que aconteceu e terminou num momento do passado.',
      categories: [
        { key: 'completed', label: 'Ação concluída', hint: 'one finished action at a specific past time (yesterday, last week…)' },
        { key: 'sequence', label: 'Sequência de acontecimentos', hint: 'two or more past actions in a row (first… then…)' },
        { key: 'habits', label: 'Hábitos no passado', hint: 'a repeated past habit (every summer, when I was a kid…)' },
      ],
    },
    pastContinuous: {
      summary:
        'Use quando quiser falar do que estava acontecendo num momento do passado, muitas vezes quando outra coisa aconteceu.',
      categories: [
        { key: 'inProgress', label: 'Em andamento no passado', hint: 'an action in progress at a specific past moment (at 8 pm yesterday…)' },
        { key: 'interrupted', label: 'Ação interrompida', hint: 'an action in progress interrupted by a simple past event (when…)' },
        { key: 'background', label: 'Cenário de uma história', hint: 'the background scene of a story' },
      ],
    },
    pluperfect: {
      summary:
        'Use quando quiser dizer que algo já tinha acontecido antes de outro momento do passado.',
      categories: [
        { key: 'before', label: 'Antes de outra ação passada', hint: 'an action finished before another past action (when I arrived, she had already…)' },
        { key: 'reason', label: 'Explicar o motivo', hint: 'explains the cause of a past situation (because…)' },
      ],
    },
    imperfect: {
      summary:
        'Use quando quiser falar do que você costumava fazer ou de como as coisas eram no passado, mas não são mais.',
      categories: [
        { key: 'habits', label: 'Hábitos que mudaram', hint: 'a past habit that no longer happens (used to / would)' },
        { key: 'states', label: 'Como as coisas eram', hint: 'a past state that is no longer true (used to)' },
      ],
    },
    nearFuture: {
      summary:
        'Use quando quiser falar de um plano que você já decidiu ou de algo que está claramente prestes a acontecer.',
      categories: [
        { key: 'plans', label: 'Planos já decididos', hint: 'a plan or intention already decided' },
        { key: 'evidence', label: 'Previsão com evidência', hint: 'a prediction based on what you can see now (look at those clouds…)' },
      ],
    },
    future: {
      summary:
        'Use quando quiser decidir algo na hora, prometer, oferecer ajuda ou fazer uma previsão.',
      categories: [
        { key: 'instant', label: 'Decisão na hora', hint: 'a decision made at the moment of speaking' },
        { key: 'promises', label: 'Promessas e ofertas', hint: 'a promise or an offer to help' },
        { key: 'predictions', label: 'Previsões', hint: 'a prediction or opinion about the future (I think…)' },
      ],
    },
    futurePerfect: {
      summary:
        'Use quando quiser dizer que algo já vai estar terminado antes de um momento no futuro.',
      categories: [
        { key: 'beforeFuture', label: 'Pronto antes de um momento futuro', hint: 'an action finished before a future moment (by Friday, by the time…)' },
      ],
    },
    conditional: {
      summary:
        'Use quando quiser falar do que você faria numa situação imaginada, pedir algo com educação ou dizer o que gostaria.',
      categories: [
        { key: 'hypothesis', label: 'Situações imaginadas', hint: 'an imagined situation: if + simple past, would + verb' },
        { key: 'polite', label: 'Pedidos educados', hint: 'a polite request, offer or question (Would you…?)' },
        { key: 'wishes', label: 'Desejos e conselhos', hint: 'a wish or a piece of advice (I would…, I’d love to…)' },
      ],
    },
    conditionalPast: {
      summary:
        'Use quando quiser falar do que teria acontecido, mas não aconteceu, ou de algo de que você se arrepende.',
      categories: [
        { key: 'pastHypothesis', label: 'Se tivesse sido diferente', hint: 'an unreal past condition: if + past perfect, would have + PP' },
        { key: 'regret', label: 'Arrependimento', hint: 'a regret about the past' },
      ],
    },
    subjunctive: {
      summary:
        'Use em pedidos e sugestões formais, depois de verbos como suggest, recommend ou insist. É pouco comum no dia a dia.',
      categories: [
        { key: 'suggestion', label: 'Sugestões e exigências', hint: 'after suggest / recommend / insist that' },
      ],
    },
  },
};

const FALLBACK_SUMMARY =
  'Este tempo verbal aparece em contextos específicos. Veja os exemplos abaixo.';

export function getTenseUsage(
  tense: VerbTenseKey,
  language: SupportedLanguage,
): string {
  return TENSE_USAGE[language][tense]?.summary ?? FALLBACK_SUMMARY;
}

export function getTenseCategories(
  tense: VerbTenseKey,
  language: SupportedLanguage,
): TenseUsageCategory[] {
  return TENSE_USAGE[language][tense]?.categories ?? [];
}

/** Per-tense, per-category examples as the AI returns them. */
export type TenseCategoryExamplesPayload = Partial<
  Record<VerbTenseKey, Record<string, VerbTenseExample>>
>;

function cleanExample(raw: unknown): VerbTenseExample | null {
  if (!raw || typeof raw !== 'object') return null;
  const { target, portuguese } = raw as Partial<VerbTenseExample>;
  if (typeof target !== 'string' || typeof portuguese !== 'string') return null;
  if (!target.trim() || !portuguese.trim()) return null;
  return { target: target.trim(), portuguese: portuguese.trim() };
}

/** Categories of a tense that have no stored example yet. */
export function missingCategoryKeys(
  tense: VerbTenseKey,
  language: SupportedLanguage,
  guide: VerbTenseGuide | undefined,
): string[] {
  return getTenseCategories(tense, language)
    .map((c) => c.key)
    .filter((key) => !cleanExample(guide?.examples?.[key]));
}

/** Tenses that have conjugations but are missing an example for at least one category. */
export function missingTenseGuideKeys(
  conjugations: VerbDocument['conjugations'],
  tenseGuides: VerbDocument['tenseGuides'] | undefined,
  language: SupportedLanguage,
  keys: readonly VerbTenseKey[],
): VerbTenseKey[] {
  return keys.filter((key) => {
    if (!hasVerbTense(conjugations, key)) return false;
    return missingCategoryKeys(key, language, tenseGuides?.[key]).length > 0;
  });
}

/**
 * Merge new category examples into the stored guides.
 * - Existing category examples are kept; the patch only fills gaps.
 * - Unknown category keys from the AI are dropped.
 * - The legacy single `example` (verbs saved before categories) is kept only
 *   until every category has its own example, so the page never goes empty.
 * - `whenToUse` is not stored: the page reads it from TENSE_USAGE.
 */
export function mergeTenseGuides(
  language: SupportedLanguage,
  conjugations: VerbDocument['conjugations'],
  existing: VerbDocument['tenseGuides'] | undefined,
  patch: TenseCategoryExamplesPayload | undefined,
): VerbDocument['tenseGuides'] {
  const next: NonNullable<VerbDocument['tenseGuides']> = {};

  for (const key of Object.keys(conjugations) as VerbTenseKey[]) {
    if (!hasVerbTense(conjugations, key)) continue;
    const old = existing?.[key];
    const categories = getTenseCategories(key, language);
    const examples: Record<string, VerbTenseExample> = {};

    for (const { key: cat } of categories) {
      const ex = cleanExample(old?.examples?.[cat]) ?? cleanExample(patch?.[key]?.[cat]);
      if (ex) examples[cat] = ex;
    }

    const complete = categories.length > 0 && categories.every((c) => examples[c.key]);
    const legacy = complete ? null : cleanExample(old?.example);

    if (Object.keys(examples).length === 0 && !legacy) continue;
    const guide: VerbTenseGuide = { examples };
    if (legacy) guide.example = legacy;
    next[key] = guide;
  }

  return next;
}

/** Examples to show for a tense, in category order, with their PT-BR labels. */
export function resolveTenseExamples(
  guide: VerbTenseGuide | undefined,
  tense: VerbTenseKey,
  language: SupportedLanguage,
): { label: string | null; example: VerbTenseExample }[] {
  const categorized = getTenseCategories(tense, language).flatMap((c) => {
    const ex = cleanExample(guide?.examples?.[c.key]);
    return ex ? [{ label: c.label, example: ex }] : [];
  });
  if (categorized.length > 0) return categorized;
  const legacy = cleanExample(guide?.example);
  return legacy ? [{ label: null, example: legacy }] : [];
}
