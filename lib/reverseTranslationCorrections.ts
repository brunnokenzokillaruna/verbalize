import { fixableCorrectionSegments, type CorrectionSegment } from '@/lib/reverseTranslationDiff';

export interface TranslationCorrection extends CorrectionSegment {
  /** Short PT-BR reason, when the model supplied one. */
  why?: string;
  /**
   * 'suggestion': what the learner wrote is correct, there is only a more
   * natural option. Shown in yellow and never counts as a mistake.
   * Absent means a real error (shown in red).
   */
  kind?: 'suggestion';
}

export interface RawModelCorrection {
  learner?: string;
  correct?: string;
  why?: string;
  /** "error" (default) or "suggestion". */
  kind?: string;
}

export function isSuggestion(correction: Pick<TranslationCorrection, 'kind'>): boolean {
  return correction.kind === 'suggestion';
}

const PUNCTUATION_RE = /[.,!?;:…«»"“”()\[\]—–\s]/g;

/**
 * True when the two sides differ only by punctuation (comma, period, question
 * mark…). Apostrophes and hyphens are kept: elision and "est-ce" are spelling.
 */
export function isPunctuationOnly(learner: string, correct: string): boolean {
  const a = learner.toLowerCase().replace(PUNCTUATION_RE, '');
  const b = correct.toLowerCase().replace(PUNCTUATION_RE, '');
  return a === b && learner.trim() !== correct.trim();
}

/** Missing or wrong punctuation is a recommendation (yellow), never an error. */
function markPunctuation<T extends TranslationCorrection>(correction: T): T {
  if (!isSuggestion(correction) && isPunctuationOnly(correction.learner, correction.correct)) {
    return { ...correction, kind: 'suggestion' };
  }
  return correction;
}

function normalizeKind(value: unknown): 'suggestion' | undefined {
  if (typeof value !== 'string') return undefined;
  const v = value.trim().toLowerCase();
  return v === 'suggestion' || v === 'sugestão' || v === 'sugestao' || v === 'tip' ? 'suggestion' : undefined;
}

const MAX_CORRECTIONS = 5;

function normalizeForMatch(value: string): string {
  return value
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[.,!?;:"]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Drops entries the model invented. A "learner" span that is not in the answer
 * cannot be pointed at, and is usually a quote from the reference translation.
 */
function sanitizeModelCorrections(
  raw: RawModelCorrection[] | undefined,
  learnerAnswer: string,
): TranslationCorrection[] {
  if (!Array.isArray(raw)) return [];
  const answer = normalizeForMatch(learnerAnswer);

  return raw
    .map((entry): TranslationCorrection => {
      const correction: TranslationCorrection = {
        learner: entry.learner?.trim() ?? '',
        correct: entry.correct?.trim() ?? '',
        why: entry.why?.trim() || undefined,
      };
      const kind = normalizeKind(entry.kind);
      if (kind) correction.kind = kind;
      return markPunctuation(correction);
    })
    .filter((entry) => {
      if (!entry.correct && !entry.learner) return false;
      // A suggestion always replaces something the learner actually wrote.
      // Omission — nothing to locate. A suggestion normally replaces something
      // the learner wrote; a missing punctuation mark is the exception.
      if (!entry.learner) return !isSuggestion(entry) || isPunctuationOnly('', entry.correct);
      return answer.includes(normalizeForMatch(entry.learner));
    });
}

function isCovered(
  segment: CorrectionSegment,
  corrections: TranslationCorrection[],
  feedback: string,
): boolean {
  const learner = normalizeForMatch(segment.learner);
  const correct = normalizeForMatch(segment.correct);
  const feedbackText = normalizeForMatch(feedback);

  if (learner) {
    if (feedbackText.includes(learner)) return true;
    return corrections.some((entry) => {
      const entryLearner = normalizeForMatch(entry.learner);
      return (
        entryLearner && (entryLearner.includes(learner) || learner.includes(entryLearner))
      );
    });
  }

  if (!correct) return true;
  if (feedbackText.includes(correct)) return true;
  return corrections.some((entry) => {
    const entryCorrect = normalizeForMatch(entry.correct);
    return entryCorrect && (entryCorrect.includes(correct) || correct.includes(entryCorrect));
  });
}

/**
 * Model corrections first, since they carry the reasoning, then any diff segment
 * the model failed to mention. Coverage becomes structural instead of depending
 * on the model deciding which mistakes are worth naming.
 */
export function buildTranslationCorrections(params: {
  learnerAnswer: string;
  correctedSentence: string;
  feedback: string;
  modelCorrections?: RawModelCorrection[];
}): TranslationCorrection[] {
  const modelCorrections = sanitizeModelCorrections(
    params.modelCorrections,
    params.learnerAnswer,
  );

  const segments = fixableCorrectionSegments(params.learnerAnswer, params.correctedSentence);
  const missing = segments
    .filter((segment) => !isCovered(segment, modelCorrections, params.feedback))
    .map((segment) => markPunctuation<TranslationCorrection>(segment));

  if (missing.length > 0) {
    console.warn(
      `[reverseTranslation] Model skipped ${missing.length} difference(s): ${missing
        .map((segment) => `${segment.learner || '∅'} → ${segment.correct || '∅'}`)
        .join('; ')}`,
    );
  }

  // Real errors first (model reasoning, then diff gaps), suggestions last.
  const all = [...modelCorrections, ...missing];
  const errors = all.filter((c) => !isSuggestion(c));
  const suggestions = all.filter(isSuggestion);
  return [...errors, ...suggestions].slice(0, MAX_CORRECTIONS);
}

/**
 * For an answer graded fully correct: keep only the model's "more natural"
 * suggestions. There is no correction to diff against, and the reference
 * translation is just one valid wording, so differences from it are not errors.
 */
export function buildTranslationSuggestions(params: {
  learnerAnswer: string;
  modelCorrections?: RawModelCorrection[];
}): TranslationCorrection[] {
  return sanitizeModelCorrections(params.modelCorrections, params.learnerAnswer)
    .filter(isSuggestion)
    .slice(0, MAX_CORRECTIONS);
}
