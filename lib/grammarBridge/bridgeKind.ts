import type { LessonTag } from '@/types';

/**
 * What a Grammar Bridge has to teach, which is not the same as the lesson tag:
 * a VERB lesson can be about one verb ("être") or about building a whole tense
 * ("Conditionnel présent: formação"), and those need different screens.
 *
 * - formation: how to build a tense/mood (recipe, endings table, look-alike, irregulars)
 * - usage:     when to use a rule or which of 2+ forms to pick (GRAM)
 * - verb:      one verb in the spotlight (meaning, conjugation, fixed expressions)
 * - lexical:   a list or a confusion pair of words/expressions (VOC, EXPR)
 * - social:    what people say in a situation and how it sounds (DIAL, CULT)
 *
 * Each kind has its own prompt block, its own JSON template and its own
 * sequence of screens; the shared rules (precision, plain PT-BR, the trap and
 * the quiz) stay common.
 */
export type BridgeKind = 'formation' | 'usage' | 'verb' | 'lexical' | 'social';

const FORMATION_WORD = /\bforma[çc][ãa]o\b|\bformation\b|\bcomo (?:se )?forma\b/i;

/** Tenses / moods whose formation lessons we know how to teach as a recipe. */
const TENSE_NAMES = [
  /conditionnel/i,
  /futur simple/i,
  /futur ant[ée]rieur/i,
  /\bimparfait\b/i,
  /plus-que-parfait/i,
  /pass[ée] compos[ée]/i,
  /subjonctif/i,
  /present perfect/i,
  /past perfect/i,
  /past continuous/i,
  /present continuous/i,
  /simple past|past simple/i,
  /\bfuture\b/i,
];

export function namesTense(focus: string): boolean {
  return TENSE_NAMES.some((re) => re.test(focus));
}

/** "X: formação" — a lesson whose job is to build a tense or mood. */
export function isFormationFocus(focus: string): boolean {
  return FORMATION_WORD.test(focus) && namesTense(focus);
}

/** "X: formação e uso" — the formation screens plus a real usage block. */
export function formationAlsoTeachesUsage(focus: string): boolean {
  return isFormationFocus(focus) && /\b(e|and)\s+uso\b|\buso\b|\buse\b/i.test(focus);
}

/** "Verbos regulares em -er", "particípios irregulares", "Present continuous: afirmativo"… */
const CONJUGATION_PATTERN =
  /verbos? (?:regulares|irregulares)|\birregulares\b|verbos (?:em|do) |verbos pronominais|partic[íi]pios|mudan[çc]a de grafia|-ed\b|: afirmativo\b|com (?:he|i),/i;

/** Contrast lessons ("Avoir × être", "X VS Y") are about choosing, not building. */
const CONTRAST = /\s[×x]\s|\bvs\.?\b/i;

/**
 * A VERB lesson whose subject is a tense or a group of verbs, not one verb:
 * "Futur simple: verbos regulares", "Present perfect continuous", "Verbos em -re".
 */
export function isConjugationFocus(focus: string): boolean {
  if (CONTRAST.test(focus)) return false;
  if (/vandertramp/i.test(focus)) return false;
  if (CONJUGATION_PATTERN.test(focus)) return true;
  // The tense must lead ("Futur simple: …"), not be a detail ("Offrir e envoyer no passé composé").
  const head = focus.split(/[:—(]/)[0].trim();
  return TENSE_NAMES.some((re) => re.test(head) && (head.match(re)?.index ?? 99) === 0);
}

export function resolveBridgeKind(params: {
  tag?: LessonTag;
  grammarFocus?: string;
  /** The curriculum's own focus: the hook may paraphrase grammarFocus. */
  curriculumFocus?: string;
}): BridgeKind {
  const { tag } = params;
  const focus = [params.curriculumFocus, params.grammarFocus].filter(Boolean).join(' — ');

  if (tag === 'VOC' || tag === 'EXPR') return 'lexical';
  if (tag === 'DIAL' || tag === 'CULT') return 'social';
  if (isFormationFocus(focus) && !CONTRAST.test(focus)) return 'formation';
  if (tag === 'VERB') {
    const head = params.curriculumFocus ?? params.grammarFocus ?? '';
    if (isConjugationFocus(head)) return 'formation';
    // "Avoir × être no passé composé", VANDERTRAMP: choosing between forms.
    if (CONTRAST.test(head) || /vandertramp/i.test(head)) return 'usage';
    return 'verb';
  }
  return 'usage';
}

export const BRIDGE_KIND_LABEL: Record<BridgeKind, string> = {
  formation: 'formação de tempo verbal',
  usage: 'uso / escolha de forma',
  verb: 'verbo em destaque',
  lexical: 'vocabulário / expressões',
  social: 'situação social / cultura',
};

/**
 * A bridge cached before the per-kind templates (pregenerated lesson, hook
 * cache) has no formation block: regenerate it rather than show the old screens.
 */
export function isCachedBridgeCurrent(
  bridge: { formation?: unknown } | null | undefined,
  lesson: { tag?: LessonTag; grammarFocus?: string },
): boolean {
  if (!bridge) return false;
  const kind = resolveBridgeKind({ tag: lesson.tag, curriculumFocus: lesson.grammarFocus });
  return kind !== 'formation' || Boolean(bridge.formation);
}
