/**
 * Linguistic accuracy gate for Grammar Bridge generation.
 *
 * Goal: the AI must not teach wrong French/English. Local guards catch structural
 * lies; a Gemini verifier catches semantic/grammar lies; callers regenerate with
 * feedback. Prefer correction over shipping — null only after retries fail.
 */

import type { GrammarBridgeResult, SupportedLanguage } from '@/types';
import {
  frenchConcessiveMoodError,
  claimsConcessiveMoodMatchesPortuguese,
  isFrenchConcessiveFocus,
  missingConcessiveEssentials,
  quandBienMemeTranslatedWithoutImperfectSubjunctive,
} from '@/lib/pedagogy/concession';
import {
  looksLikeMetaExplanation,
  looksLikePortugueseInTargetField,
} from '@/lib/grammarBridgeValidation';
import { findMissingFocusTerms } from '@/lib/grammarBridge/focusCompleteness';
import { findMissingSpecForms, type LessonSpec } from '@/lib/lessonSpecs';
import { regraTeachingGap } from '@/lib/grammarBridge/regraContent';
import {
  insightLooksLikeMorphologyOnly,
  isTenseOrMoodFormationFocus,
} from '@/lib/grammarBridge/usagePedagogy';
import {
  collectFormationIssues,
  extractFormationClaims,
  stripFormationFields,
} from '@/lib/grammarBridge/formation';

export type BridgeIssueSeverity = 'core' | 'secondary';

export type BridgeIssue = {
  field: string;
  problem: string;
  fixHint?: string;
  severity: BridgeIssueSeverity;
};

export type BridgeVerificationResult = {
  ok: boolean;
  issues: BridgeIssue[];
  /** Bridge with secondary bad fields stripped (when core is ok). */
  sanitized?: GrammarBridgeResult;
};

type Claim = {
  id: string;
  field: string;
  severity: BridgeIssueSeverity;
  claim: string;
};

type VerifierVerdict = {
  id: string;
  ok: boolean;
  reason?: string;
  fixHint?: string;
};

const LANG_LABEL: Record<SupportedLanguage, string> = {
  fr: 'French',
  en: 'American English',
};

function stripHighlights(text: string): string {
  return text.replace(/\^\^/g, '').trim();
}

function norm(s: string): string {
  return stripHighlights(s).toLowerCase().normalize('NFC').trim();
}

function targetFieldIssues(
  field: string,
  text: string | undefined,
  language: SupportedLanguage,
  severity: BridgeIssueSeverity,
): BridgeIssue[] {
  if (!text?.trim()) return [];
  const clean = stripHighlights(text);
  if (looksLikeMetaExplanation(clean) || looksLikePortugueseInTargetField(clean, language)) {
    return [
      {
        field,
        severity,
        problem: `${field} looks like Portuguese meta-explanation or mixed PT in the target language`,
        fixHint: `Rewrite ${field} as a pure, grammatical ${LANG_LABEL[language]} sentence (no Portuguese words).`,
      },
    ];
  }
  return [];
}

const NEGATION_TARGET = /\b(ne|n['’]|pas|jamais|plus|rien|personne|not|never|no)\b|n['’]t\b/i;
const NEGATION_PT = /\b(não|nunca|jamais|nada|ninguém|nem)\b/i;

function hasNegation(text: string, language: SupportedLanguage | 'pt'): boolean {
  const clean = stripHighlights(text);
  if (language === 'pt') return NEGATION_PT.test(clean);
  if (language === 'fr') return /\b(ne|n['’])/i.test(clean) || /\b(pas|jamais|rien|personne)\b/i.test(clean);
  return NEGATION_TARGET.test(clean);
}

/** French "pas" without "ne"/"n'": spoken register, not a model sentence. */
export function frenchNegationMissingNe(text: string | undefined): boolean {
  if (!text) return false;
  const clean = stripHighlights(text).trim();
  if (!/\bpas\b/i.test(clean)) return false;
  if (/^pas\b/i.test(clean)) return false; // "Pas de souci", "Pas mal"
  if (/\bpas (mal|du tout|encore|de (souci|problème|quoi))\b/i.test(clean) && !/\b(je|tu|il|elle|on|nous|vous|ils|elles)\b/i.test(clean)) {
    return false;
  }
  return !/\b(ne|n['’])/i.test(clean);
}

const FR_PARTICIPLES_WITH_ETRE =
  '(?:allée?s?|venue?s?|partie?s?|arrivée?s?|entrée?s?|sortie?s?|restée?s?|tombée?s?|née?s?|morte?s?|rentrée?s?|montée?s?|descendue?s?|retournée?s?|devenue?s?|passée?s?|déjà)';
/** Unicode-aware word edges: JS `\b` treats "é" as a non-word character. */
const FR_IMPARFAIT_ETRE = new RegExp(
  `(?<!\\p{L})(?:étais|était|étions|étiez|étaient)(?!\\p{L})(?!\\s+${FR_PARTICIPLES_WITH_ETRE}(?!\\p{L}))`,
  'iu',
);
const PT_PERFECTIVE_STATE = /(?<!\p{L})(?:fiquei|ficou|ficamos|ficaram|fui|foi|fomos|foram)(?!\p{L})/iu;
/** A perfective French verb that a "fiquei/foi/fui" could legitimately translate. */
const FR_PERFECTIVE_COUNTERPART =
  /(?<!\p{L})(?:été|devenue?s?|fut|furent)(?!\p{L})|(?<!\p{L})(?:suis|es|est|sommes|êtes|sont)\s+\p{L}+(?:é|ée|és|ées|i|ie|is|ies|u|ue|us|ues)(?!\p{L})/iu;

/** "j'étais gêné" translated as "fiquei com vergonha" hides the very aspect being taught. */
export function imparfaitTranslatedAsPerfective(target: string, portuguese: string): boolean {
  const cleanTarget = stripHighlights(target);
  if (!FR_IMPARFAIT_ETRE.test(cleanTarget)) return false;
  if (FR_PERFECTIVE_COUNTERPART.test(cleanTarget)) return false;
  return PT_PERFECTIVE_STATE.test(stripHighlights(portuguese));
}

const A_GENTE_PLURAL =
  /(?<!\p{L})a gente\s+(?:não\s+)?(?:\p{L}+\s+)?(?:estaria|estava|está|esteja|estivesse|seria|era|é|fosse|ficaria|ficava|ficou|fica)\s+(?:muito\s+|mais\s+|tão\s+)?(?!(?:pel|noss|vari|muit|tod|ess|est|aquel|outr|poucas|poucos|vez)\p{L}*)\p{L}{3,}(?:os|as)(?!\p{L})/iu;

/** "a gente estaria tranquilos": colloquial, wrong in a model translation. */
export function aGentePluralAgreement(portuguese: string | undefined): boolean {
  if (!portuguese) return false;
  return A_GENTE_PLURAL.test(stripHighlights(portuguese));
}

function collectPairs(bridge: GrammarBridgeResult): Array<{ field: string; target: string; portuguese: string; severity: BridgeIssueSeverity }> {
  const pairs: Array<{ field: string; target: string; portuguese: string; severity: BridgeIssueSeverity }> = [];
  if (bridge.bridge) {
    pairs.push({ field: 'bridge.target', target: bridge.bridge.target, portuguese: bridge.bridge.portuguese, severity: 'core' });
  }
  if (bridge.dialogueExample) {
    pairs.push({ field: 'dialogueExample.target', ...bridge.dialogueExample, severity: 'secondary' });
  }
  bridge.patterns?.forEach((p, i) => pairs.push({ field: `patterns[${i}].target`, target: p.target, portuguese: p.portuguese, severity: 'secondary' }));
  bridge.additionalExamples?.forEach((ex, i) => pairs.push({ field: `additionalExamples[${i}].target`, ...ex, severity: 'secondary' }));
  bridge.structureFormulas?.forEach((f, i) => {
    if (f.example) pairs.push({ field: `structureFormulas[${i}].example.target`, ...f.example, severity: 'core' });
  });
  if (bridge.formulaExample) pairs.push({ field: 'formulaExample.target', ...bridge.formulaExample, severity: 'core' });
  bridge.timeline?.events.forEach((e, i) => pairs.push({ field: `timeline.events[${i}]`, target: e.target, portuguese: e.portuguese, severity: 'secondary' }));
  bridge.decisionGuide?.questions.forEach((q, i) => {
    if (q.example) pairs.push({ field: `decisionGuide.questions[${i}]`, ...q.example, severity: 'secondary' });
  });
  if (bridge.decisionGuide?.otherwise.example) {
    pairs.push({ field: 'decisionGuide.otherwise', ...bridge.decisionGuide.otherwise.example, severity: 'secondary' });
  }
  const trap = typeof bridge.brazilianTrap === 'object' ? bridge.brazilianTrap : null;
  if (trap?.right && trap.rightPortuguese) {
    pairs.push({ field: 'brazilianTrap', target: trap.right, portuguese: trap.rightPortuguese, severity: 'core' });
  }
  return pairs;
}

/** Teaching-quality guards from the B1 lesson review (register, aspect, minimal-pair trap). */
export function collectTeachingQualityIssues(
  bridge: GrammarBridgeResult,
  language: SupportedLanguage,
): BridgeIssue[] {
  const issues: BridgeIssue[] = [];

  const trap = typeof bridge.brazilianTrap === 'object' ? bridge.brazilianTrap : null;
  if (trap?.wrong?.trim() && trap.right?.trim()) {
    if (hasNegation(trap.wrong, language) !== hasNegation(trap.right, language)) {
      issues.push({
        field: 'brazilianTrap',
        severity: 'core',
        problem: 'brazilianTrap mixes negation with the taught form (wrong and right differ in polarity)',
        fixHint: 'Make wrong/right a minimal pair: same sentence, same polarity, only the taught form changes.',
      });
    }
    if (
      trap.wrongPortuguese?.trim() &&
      trap.rightPortuguese?.trim() &&
      hasNegation(trap.wrongPortuguese, 'pt') !== hasNegation(trap.rightPortuguese, 'pt')
    ) {
      issues.push({
        field: 'brazilianTrap',
        severity: 'core',
        problem: 'brazilianTrap Portuguese lines differ in polarity, so the learner cannot isolate the mistake',
        fixHint: 'wrongPortuguese and rightPortuguese must say the same thing; only the target form differs.',
      });
    }
  }

  if (language === 'fr') {
    const modelFields: Array<{ field: string; text?: string; severity: BridgeIssueSeverity }> = [
      { field: 'bridge.target', text: bridge.bridge?.target, severity: 'core' },
      { field: 'brazilianTrap', text: trap?.right, severity: 'core' },
      { field: 'formulaExample.target', text: bridge.formulaExample?.target, severity: 'core' },
      ...(bridge.structureFormulas ?? []).map((f, i) => ({
        field: `structureFormulas[${i}].example.target`,
        text: f.example?.target,
        severity: 'core' as const,
      })),
      ...(bridge.patterns ?? []).map((p, i) => ({ field: `patterns[${i}].target`, text: p.target, severity: 'secondary' as const })),
      ...(bridge.additionalExamples ?? []).map((ex, i) => ({
        field: `additionalExamples[${i}].target`,
        text: ex.target,
        severity: 'secondary' as const,
      })),
      ...(bridge.timeline?.events ?? []).map((e, i) => ({ field: `timeline.events[${i}]`, text: e.target, severity: 'secondary' as const })),
      ...(bridge.decisionGuide?.questions ?? []).map((q, i) => ({
        field: `decisionGuide.questions[${i}]`,
        text: q.example?.target,
        severity: 'secondary' as const,
      })),
      { field: 'decisionGuide.otherwise', text: bridge.decisionGuide?.otherwise.example?.target, severity: 'secondary' as const },
    ];
    const quiz = bridge.retentionCheck;
    if (quiz && quiz.correctIndex >= 0 && quiz.correctIndex < quiz.options.length) {
      modelFields.push({ field: 'retentionCheck', text: quiz.options[quiz.correctIndex], severity: 'core' });
    }
    for (const { field, text, severity } of modelFields) {
      const concessiveError = frenchConcessiveMoodError(text);
      if (concessiveError) {
        issues.push({
          field,
          severity,
          problem: `${field}: ${concessiveError}`,
          fixHint: 'After même si use the indicative; after quand bien même the conditional; after bien que/quoique the subjunctive.',
        });
      }
      if (frenchNegationMissingNe(text)) {
        issues.push({
          field,
          severity,
          problem: `${field} is a model sentence in spoken register ("pas" without "ne")`,
          fixHint: 'Model sentences use standard French negation: ne … pas. Only dialogueExample may stay verbatim.',
        });
      }
    }

    const explanationText = [
      bridge.insight,
      ...(Array.isArray(bridge.explanation) ? bridge.explanation : [bridge.explanation]),
      trap?.explanation,
    ].filter((t): t is string => typeof t === 'string');
    if (explanationText.some((t) => claimsConcessiveMoodMatchesPortuguese(t))) {
      issues.push({
        field: 'explanation',
        severity: 'core',
        problem: 'explanation says the French concessive mood works "like Portuguese" — Portuguese uses the subjunctive there, French does not (même si + indicatif, quand bien même + conditionnel)',
        fixHint: 'Say the opposite: Portuguese puts the subjunctive after "mesmo que / ainda que"; French uses the indicative after même si and the conditional after quand bien même.',
      });
    }

    for (const pair of collectPairs(bridge)) {
      if (quandBienMemeTranslatedWithoutImperfectSubjunctive(pair.target, pair.portuguese)) {
        issues.push({
          field: pair.field,
          severity: pair.severity,
          problem: `${pair.field}: "quand bien même" + conditionnel translated without the Portuguese imperfect subjunctive`,
          fixHint: 'Change ONLY the "portuguese" field: "ainda que / mesmo que + imperfeito do subjuntivo" (Quand bien même il viendrait = Ainda que ele viesse), never "venha/seja".',
        });
      }
      if (imparfaitTranslatedAsPerfective(pair.target, pair.portuguese)) {
        issues.push({
          field: pair.field,
          severity: pair.severity,
          problem: `${pair.field}: imparfait translated with a perfective Portuguese verb (fiquei/foi)`,
          fixHint: 'Translate the imparfait with an imperfective verb: "estava/era/tinha" (j\'étais gêné = eu estava com vergonha).',
        });
      }
    }
  }

  for (const pair of collectPairs(bridge)) {
    if (aGentePluralAgreement(pair.portuguese)) {
      issues.push({
        field: pair.field,
        severity: pair.severity,
        problem: `${pair.field}: PT-BR "a gente" with a plural adjective/participle ("a gente estaria tranquilos")`,
        fixHint: 'Change ONLY the "portuguese" field: "a gente estaria tranquilo" or "nós estaríamos tranquilos". Keep the target sentence as it is.',
      });
    }
  }

  return issues;
}

/**
 * Deterministic structural / format guards. Does not judge linguistic correctness
 * beyond required focus-term completeness.
 */
export function collectLocalBridgeIssues(
  bridge: GrammarBridgeResult,
  language: SupportedLanguage,
  grammarFocus = '',
  spec: LessonSpec | null = null,
): BridgeIssue[] {
  const issues: BridgeIssue[] = [];

  if (grammarFocus && isFrenchConcessiveFocus(grammarFocus, language)) {
    const missingTools = missingConcessiveEssentials(bridge);
    if (missingTools.length) {
      issues.push({
        field: 'structureFormulas',
        severity: 'core',
        problem: `concessive lesson never teaches: ${missingTools.join(', ')}`,
        fixHint: 'Every concessive lesson contrasts bien que/quoique + subjonctif with même si + indicatif (structureFormulas or patterns), even if the dialogue uses other structures.',
      });
    }
  }

  if (spec) {
    const missingForms = findMissingSpecForms(bridge, spec);
    if (missingForms.length) {
      issues.push({
        // Own field: regenerate for it, but a last-resort salvage keeps the rest of the
        // rule (a keyword miss must not delete the whole grammar screen).
        field: 'specCompleteness',
        severity: 'core',
        problem: `Lesson omits form(s) from the lesson spec: ${missingForms.join(', ')}`,
        fixHint: `Teach EVERY form of the lesson spec (structureFormulas / patterns / insight). Missing: ${missingForms.join(', ')}.`,
      });
    }
  } else if (grammarFocus) {
    const missing = findMissingFocusTerms(bridge, grammarFocus);
    if (missing) {
      issues.push({
        field: missing.field,
        severity: 'core',
        problem: missing.problem,
        fixHint: missing.fixHint,
      });
    }
  }

  if (bridge.bridge?.target) {
    issues.push(...targetFieldIssues('bridge.target', bridge.bridge.target, language, 'core'));
  }
  if (bridge.bridge && (!bridge.bridge.portuguese?.trim() || !bridge.bridge.target?.trim())) {
    issues.push({
      field: 'bridge',
      severity: 'core',
      problem: 'bridge is missing portuguese or target sentence',
      fixHint: 'Provide parallel PT-BR and target example sentences in bridge.',
    });
  }

  if (bridge.dialogueExample?.target) {
    issues.push(
      ...targetFieldIssues('dialogueExample.target', bridge.dialogueExample.target, language, 'secondary'),
    );
  }

  bridge.patterns?.forEach((p, i) => {
    issues.push(...targetFieldIssues(`patterns[${i}].target`, p.target, language, 'secondary'));
  });

  bridge.additionalExamples?.forEach((ex, i) => {
    issues.push(
      ...targetFieldIssues(`additionalExamples[${i}].target`, ex.target, language, 'secondary'),
    );
  });

  bridge.structureFormulas?.forEach((f, i) => {
    if (f.example?.target) {
      issues.push(
        ...targetFieldIssues(
          `structureFormulas[${i}].example.target`,
          f.example.target,
          language,
          'core',
        ),
      );
    }
  });

  if (bridge.formulaExample?.target) {
    issues.push(
      ...targetFieldIssues('formulaExample.target', bridge.formulaExample.target, language, 'core'),
    );
  }

  const trap = typeof bridge.brazilianTrap === 'object' ? bridge.brazilianTrap : null;
  if (trap) {
    if (trap.right?.trim()) {
      issues.push(...targetFieldIssues('brazilianTrap.right', trap.right, language, 'core'));
    }
    if (trap.wrong?.trim() && trap.right?.trim() && norm(trap.wrong) === norm(trap.right)) {
      issues.push({
        field: 'brazilianTrap',
        severity: 'core',
        problem: 'brazilianTrap.wrong and brazilianTrap.right are identical',
        fixHint: 'wrong must be the classic Brazilian mistake; right must be the correct target sentence.',
      });
    }
    if (!trap.right?.trim() && trap.wrong?.trim()) {
      issues.push({
        field: 'brazilianTrap.right',
        severity: 'core',
        problem: 'brazilianTrap.right is empty while wrong is set',
        fixHint: 'Provide the correct target-language sentence in brazilianTrap.right.',
      });
    }
  }

  const quiz = bridge.retentionCheck;
  if (quiz) {
    if (
      !Array.isArray(quiz.options) ||
      quiz.options.length < 2 ||
      quiz.correctIndex < 0 ||
      quiz.correctIndex >= quiz.options.length
    ) {
      issues.push({
        field: 'retentionCheck',
        severity: 'core',
        problem: 'retentionCheck has invalid options or correctIndex',
        fixHint: 'Provide 2–4 options and a correctIndex pointing to the truly correct option.',
      });
    } else {
      const marked = quiz.options[quiz.correctIndex];
      // Options may be PT or target — only flag PT-mix when the option looks like target lang
      if (marked && /[àâäéèêëïîôùûüçœæ]|^(je|tu|il|elle|nous|vous|ils|I |You |He |She )/i.test(marked)) {
        issues.push(...targetFieldIssues('retentionCheck.correctOption', marked, language, 'core'));
      }
    }
  }

  const isFormation = bridge.bridgeKind === 'formation';
  if (isFormation) issues.push(...collectFormationIssues(bridge));

  const teachingGap = isFormation ? null : regraTeachingGap({
    tag: bridge.verbSpotlight?.infinitive ? 'VERB' : undefined,
    verbInfinitive: bridge.verbSpotlight?.infinitive,
    insight: bridge.insight,
    analogy: bridge.analogy,
    usageContext: bridge.usageContext,
    culturalNote: bridge.culturalNote,
    difference: bridge.bridge?.difference,
    explanationItems: Array.isArray(bridge.explanation)
      ? bridge.explanation
      : bridge.explanation
        ? [bridge.explanation]
        : [],
    hideApplyList: false,
  });
  if (teachingGap) {
    issues.push({
      field: 'regra',
      severity: 'core',
      problem: teachingGap,
      fixHint:
        'Escreva insight em 1-2 frases completas que expliquem ESTA regra e QUANDO usar. Em lição de verbo, cite o infinitivo ou a forma da frase. bridge.difference compara os dois exemplos. usageContext continua sendo só um rótulo de 1-3 palavras.',
    });
  }

  // In a formation lesson the morphology IS the lesson.
  if (!isFormation && insightLooksLikeMorphologyOnly(bridge.insight)) {
    issues.push({
      field: 'insight',
      severity: 'core',
      problem: 'insight looks like morphology-only (no real-life when-to-use cue)',
      fixHint:
        'Reescreva insight com o gatilho de uso na vida real (quando / hábito / descrição / pedido…). Formação fica em explanation ou na fórmula.',
    });
  }

  const formulas = bridge.structureFormulas ?? [];
  const requireUsageHints =
    (!isFormation && isTenseOrMoodFormationFocus(grammarFocus)) || formulas.length >= 2;
  formulas.forEach((f, i) => {
    if (!f.hint?.trim()) {
      issues.push({
        field: `structureFormulas[${i}].hint`,
        severity: requireUsageHints ? 'core' : 'secondary',
        problem: 'structureFormulas hint missing — learner will not know when to use this option',
        fixHint: 'Add hint answering "quando usar esta opção" in max 20 simple PT-BR words.',
      });
    }
  });
  if (formulas.length >= 2 && bridge.insight) {
    const insightNorm = norm(bridge.insight);
    const uncovered = formulas.filter((f) => {
      const labelWords = f.label
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 3);
      // Heuristic: if label has distinctive words and none appear in insight, flag soft completeness
      if (labelWords.length === 0) return false;
      return !labelWords.some((w) => insightNorm.includes(w));
    });
    // Only flag when ALL extra formulas seem uncovered (likely omitted a whole use)
    if (uncovered.length === formulas.length) {
      issues.push({
        field: 'insight',
        severity: 'secondary',
        problem: 'insight may not cover all structureFormulas uses',
        fixHint: 'Mention every distinct use from structureFormulas in the insight (max 2 short sentences).',
      });
    }
  }

  issues.push(...collectTeachingQualityIssues(bridge, language));

  // conjugationPreview is filled from the verb cache (Firestore) — skip local/Gemini
  // accuracy claims on those forms to avoid re-spending API tokens and false rejects.

  bridge.verbSpotlight?.idiomaticExpressions?.forEach((ex, i) => {
    issues.push(
      ...targetFieldIssues(
        `verbSpotlight.idiomaticExpressions[${i}].target`,
        ex.target,
        language,
        'secondary',
      ),
    );
  });

  return issues;
}

/** Strip secondary-issue fields so a mostly-good bridge can still ship. */
export function stripSecondaryIssues(
  bridge: GrammarBridgeResult,
  issues: BridgeIssue[],
): GrammarBridgeResult {
  const next: GrammarBridgeResult = { ...bridge };
  const secondaryFields = new Set(
    issues.filter((i) => i.severity === 'secondary').map((i) => i.field),
  );

  if ([...secondaryFields].some((f) => f.startsWith('patterns['))) {
    next.patterns = next.patterns?.filter((_, i) => !secondaryFields.has(`patterns[${i}].target`));
    if (next.patterns?.length === 0) delete next.patterns;
  }
  if ([...secondaryFields].some((f) => f.startsWith('additionalExamples['))) {
    next.additionalExamples = next.additionalExamples?.filter(
      (_, i) => !secondaryFields.has(`additionalExamples[${i}].target`),
    );
    if (next.additionalExamples?.length === 0) delete next.additionalExamples;
  }
  if (secondaryFields.has('dialogueExample.target')) {
    delete next.dialogueExample;
  }
  if ([...secondaryFields].some((f) => f.startsWith('timeline'))) {
    // A timeline with one wrong event teaches the wrong picture: drop the whole drawing.
    delete next.timeline;
  }
  if ([...secondaryFields].some((f) => f.startsWith('decisionGuide'))) {
    delete next.decisionGuide;
  }
  if (next.formation && [...secondaryFields].some((f) => f.startsWith('formation.'))) {
    next.formation = stripFormationFields(next.formation, secondaryFields);
  }
  if ([...secondaryFields].some((f) => f.startsWith('verbSpotlight.idiomaticExpressions['))) {
    if (next.verbSpotlight) {
      next.verbSpotlight = {
        ...next.verbSpotlight,
        idiomaticExpressions: next.verbSpotlight.idiomaticExpressions?.filter(
          (_, i) => !secondaryFields.has(`verbSpotlight.idiomaticExpressions[${i}].target`),
        ),
      };
    }
  }

  return next;
}

/**
 * After regen is exhausted, drop claims the verifier rejected and keep the rest.
 * A false trap or a false insight must not erase a valid conjugation table.
 * Returns null when the verifier never ran, a required focus term is missing,
 * or nothing teachable remains.
 */
export function salvageRejectedBridge(
  bridge: GrammarBridgeResult,
  issues: BridgeIssue[],
): GrammarBridgeResult | null {
  if (issues.some((issue) => issue.field === '_verifier')) return null;
  if (issues.some((issue) => issue.severity === 'core' && issue.field === 'focusCompleteness')) {
    return null;
  }

  const next: GrammarBridgeResult = {
    ...bridge,
    verbSpotlight: bridge.verbSpotlight ? { ...bridge.verbSpotlight } : undefined,
    structureFormulas: bridge.structureFormulas ? [...bridge.structureFormulas] : undefined,
  };

  for (const issue of issues) {
    if (issue.severity !== 'core') continue;
    const field = issue.field;

    if (field === 'insight' || field.startsWith('insight')) {
      delete next.insight;
      delete next.explanation;
      delete next.analogy;
      delete next.survivalTip;
    } else if (field === 'brazilianTrap' || field.startsWith('brazilianTrap')) {
      delete next.brazilianTrap;
    } else if (field === 'bridge' || field.startsWith('bridge')) {
      delete next.bridge;
    } else if (field === 'retentionCheck' || field.startsWith('retentionCheck')) {
      delete next.retentionCheck;
    } else if (field === 'formulaExample' || field.startsWith('formulaExample')) {
      delete next.formulaExample;
    } else if (field === 'verbSpotlight.conjugationPreview' || field.startsWith('verbSpotlight.conjugationPreview')) {
      if (next.verbSpotlight) {
        next.verbSpotlight = { ...next.verbSpotlight, conjugationPreview: [] };
      }
    } else if (field === 'formation.recipe') {
      // A wrong recipe teaches the wrong tense: nothing on the formation screens can ship.
      delete next.formation;
    } else if (field.startsWith('structureFormulas[')) {
      const index = Number(field.match(/structureFormulas\[(\d+)\]/)?.[1]);
      if (Number.isInteger(index) && next.structureFormulas) {
        next.structureFormulas = next.structureFormulas.filter((_, i) => i !== index);
      }
    }
  }

  const stripped = stripSecondaryIssues(next, issues);
  if (bridge.bridgeKind === 'formation') {
    // Only the formation screens are shown: without them there is nothing to teach.
    return stripped.formation?.recipe.steps.length ? stripped : null;
  }
  const hasTeaching = Boolean(
    stripped.verbSpotlight?.infinitive ||
      stripped.bridge?.target ||
      stripped.structureFormula ||
      stripped.structureFormulas?.length ||
      stripped.patterns?.length ||
      stripped.items?.length ||
      stripped.formation?.recipe.steps.length,
  );

  return hasTeaching ? stripped : null;
}

export function extractBridgeClaims(
  bridge: GrammarBridgeResult,
  language: SupportedLanguage,
  grammarFocus = '',
): Claim[] {
  const lang = LANG_LABEL[language];
  const claims: Claim[] = [];

  if (bridge.bridge?.target) {
    claims.push({
      id: 'bridge.target',
      field: 'bridge.target',
      severity: 'core',
      claim: `PAIR must match in meaning: ${lang}="${stripHighlights(bridge.bridge.target)}" ↔ PT-BR="${stripHighlights(bridge.bridge.portuguese ?? '')}". ${lang} must be grammatical; PT must be a faithful translation (no invented connectors/emphasis).`,
    });
  }

  if (bridge.insight) {
    claims.push({
      id: 'insight',
      field: 'insight',
      severity: 'core',
      claim: `Teaching claim in PT-BR (must not state a false ${lang} rule): "${bridge.insight}"`,
    });
  }

  const trap = typeof bridge.brazilianTrap === 'object' ? bridge.brazilianTrap : null;
  if (trap?.right || trap?.wrong) {
    claims.push({
      id: 'brazilianTrap',
      field: 'brazilianTrap',
      severity: 'core',
      claim: `TRAP: wrong="${trap.wrong ?? ''}" must be incorrect ${lang}; right="${trap.right ?? ''}" must be correct ${lang}. PT wrong="${trap.wrongPortuguese ?? ''}" PT right="${trap.rightPortuguese ?? ''}"`,
    });
  }

  if (bridge.formulaExample?.target) {
    claims.push({
      id: 'formulaExample',
      field: 'formulaExample.target',
      severity: 'core',
      claim: `PAIR formula example: ${lang}="${stripHighlights(bridge.formulaExample.target)}" ↔ PT-BR="${stripHighlights(bridge.formulaExample.portuguese)}"`,
    });
  }

  bridge.structureFormulas?.forEach((f, i) => {
    if (f.example?.target) {
      claims.push({
        id: `structureFormulas[${i}]`,
        field: `structureFormulas[${i}].example.target`,
        severity: 'core',
        claim: `PAIR for formula "${f.label}": ${lang}="${stripHighlights(f.example.target)}" ↔ PT-BR="${stripHighlights(f.example.portuguese)}"`,
      });
    }
  });

  bridge.patterns?.forEach((p, i) => {
    claims.push({
      id: `patterns[${i}]`,
      field: `patterns[${i}].target`,
      severity: 'secondary',
      claim: `PAIR "${p.label}": ${lang}="${stripHighlights(p.target)}" ↔ PT-BR="${stripHighlights(p.portuguese)}". Both must be correct and mean the same.`,
    });
  });

  bridge.additionalExamples?.forEach((ex, i) => {
    const focusHint = grammarFocus
      ? ` Must illustrate grammar focus "${grammarFocus}".`
      : '';
    claims.push({
      id: `additionalExamples[${i}]`,
      field: `additionalExamples[${i}].target`,
      severity: 'secondary',
      claim: `PAIR extra example: ${lang}="${stripHighlights(ex.target)}" ↔ PT-BR="${stripHighlights(ex.portuguese)}". PT must faithfully translate ${lang} (no invented "por sua vez"/connectors).${focusHint}`,
    });
  });

  if (bridge.timeline?.events.length) {
    claims.push({
      id: 'timeline',
      field: 'timeline',
      severity: 'secondary',
      claim: `TIMELINE (0 = oldest, 10 = most recent): ${bridge.timeline.events
        .map(
          (e) =>
            `[${e.form}, ${e.kind}, ${e.start}${e.end !== undefined ? `–${e.end}` : ''}] ${lang}="${e.target}" ↔ PT-BR="${e.portuguese}"`,
        )
        .join(' | ')}. Each ${lang} sentence must be correct, really use the named form, PT must keep the same tense/aspect, and the order must match the story (earlier events have smaller positions).`,
    });
  }

  if (bridge.decisionGuide) {
    const g = bridge.decisionGuide;
    claims.push({
      id: 'decisionGuide',
      field: 'decisionGuide',
      severity: 'secondary',
      claim: `DECISION GUIDE "${g.title ?? ''}": ${g.questions
        .map((q) => `if "${q.question}" → ${q.yesForm}${q.example ? ` (e.g. "${q.example.target}")` : ''}`)
        .join('; ')}; otherwise → ${g.otherwise.form}${g.otherwise.example ? ` (e.g. "${g.otherwise.example.target}")` : ''}. The tests must lead to the correct ${lang} form, and every example must be correct and use the form it illustrates.`,
    });
  }

  const quiz = bridge.retentionCheck;
  if (quiz?.options?.length && quiz.correctIndex >= 0 && quiz.correctIndex < quiz.options.length) {
    claims.push({
      id: 'retentionCheck',
      field: 'retentionCheck',
      severity: 'core',
      claim: `QUIZ question="${quiz.question}" markedCorrect(index ${quiz.correctIndex})="${quiz.options[quiz.correctIndex]}" options=[${quiz.options.map((o, i) => `[${i}] ${o}`).join(' | ')}] — marked answer must be the truly correct one`,
    });
  }

  claims.push(...extractFormationClaims(bridge, language));

  // conjugationPreview comes from the shared verb cache — do not re-verify with Gemini.

  return claims;
}

function buildVerifierPrompt(
  claims: Claim[],
  language: SupportedLanguage,
  grammarFocus: string,
): { systemPrompt: string; prompt: string } {
  const lang = LANG_LABEL[language];
  const systemPrompt = `You are a strict linguistic QA reviewer for a ${lang} learning app for Brazilian Portuguese speakers.
Your ONLY job: decide whether each teaching claim is linguistically accurate.
Respond with ONLY a JSON array. No markdown.`;

  const prompt = `Grammar focus: "${grammarFocus}"
Language: ${lang}

Review each claim. Set ok=true ONLY if the marked RIGHT / correct content is actually correct ${lang} (or a true teaching statement).

Mark ok=false when ANY of these apply:
1. A "RIGHT" / target sentence is ungrammatical (gender, agreement, conjugation, word order, wrong preposition).
2. PT-BR translation invents meaning absent from the target (e.g. adding "por sua vez", "já", "então" when the target has no equivalent) OR mismatches subject/verb/negation/complements OR changes the tense/aspect (e.g. French imparfait "j'étais gêné" rendered as perfective "fiquei com vergonha" instead of "eu estava com vergonha").
3. brazilianTrap.right is wrong OR brazilianTrap.wrong is actually correct.
4. Quiz correctIndex points to a wrong option, or the marked option teaches bad ${lang}.
5. insight asserts a false rule about ${lang}.
6. An additionalExamples pair is clearly about a different grammar topic than the stated focus (when focus is provided).
7. brazilianTrap wrong/right are not a minimal pair: they must differ ONLY in the taught form (same polarity, same words otherwise). wrongPortuguese and rightPortuguese MAY be identical: when the mistake is a calque of Portuguese (e.g. "Même s'il soit tard" from "mesmo que seja tarde"), both say the same thing in Portuguese — that is fine, never fail it for that.
8. Focus completeness: when grammarFocus names multiple terms (e.g. "Amener e Emmener", "X VS Y"), teaching content that only covers a subset is FAIL — all named terms must appear.

Be conservative on soft pedagogy wording: if unsure about insight style, ok=true. If clearly wrong grammar OR clearly unfaithful PT translation OR missing a required focus term, ok=false.

Input:
${JSON.stringify(
    claims.map((c) => ({ id: c.id, field: c.field, claim: c.claim })),
    null,
    2,
  )}

Output JSON array:
[{ "id": "<same id>", "ok": true|false, "reason": "short English when ok=false", "fixHint": "how to fix when ok=false" }]`;

  return { systemPrompt, prompt };
}

/**
 * Gemini second-pass over factual claims. On API failure returns null (caller must not ship blindly).
 */
export async function verifyBridgeClaimsWithGemini(
  bridge: GrammarBridgeResult,
  language: SupportedLanguage,
  grammarFocus: string,
): Promise<BridgeIssue[] | null> {
  const claims = extractBridgeClaims(bridge, language, grammarFocus);
  if (claims.length === 0) return [];

  try {
    const { callGeminiJSON } = await import('@/services/gemini');
    const { systemPrompt, prompt } = buildVerifierPrompt(claims, language, grammarFocus);
    const verdicts = await callGeminiJSON<VerifierVerdict[]>(
      prompt,
      systemPrompt,
      1200,
      // The rule itself is now written by the stronger model; the check stays
      // on Flash-Lite to keep the monthly spend low.
      undefined,
      'lightweight',
    );

    if (!Array.isArray(verdicts) || verdicts.length === 0) {
      console.warn('[verifyGrammarBridge] Empty verifier response');
      return null;
    }

    const byId = new Map<string, VerifierVerdict>();
    for (const v of verdicts) {
      if (typeof v?.id === 'string') byId.set(v.id, v);
    }

    const claimById = new Map(claims.map((c) => [c.id, c]));
    const issues: BridgeIssue[] = [];

    for (const claim of claims) {
      const verdict = byId.get(claim.id);
      if (!verdict || verdict.ok !== false) continue;
      issues.push({
        field: claim.field,
        severity: claim.severity,
        problem: verdict.reason ?? 'Marked as linguistically incorrect',
        fixHint: verdict.fixHint,
      });
    }

    // Unverified claims (omitted by model): treat as ok (conservative), except we still ran local guards
    void claimById;
    return issues;
  } catch (err) {
    console.warn('[verifyGrammarBridge] Verifier call failed:', err);
    return null;
  }
}

/**
 * Full gate: local + Gemini. Returns sanitized bridge when only secondary issues remain.
 */
export async function gateGrammarBridge(
  bridge: GrammarBridgeResult,
  language: SupportedLanguage,
  grammarFocus: string,
  spec: LessonSpec | null = null,
): Promise<BridgeVerificationResult> {
  const localIssues = collectLocalBridgeIssues(bridge, language, grammarFocus, spec);
  const geminiIssues = await verifyBridgeClaimsWithGemini(bridge, language, grammarFocus);

  if (geminiIssues === null) {
    // Verifier unavailable — do not ship unchecked core content
    return {
      ok: false,
      issues: [
        ...localIssues,
        {
          field: '_verifier',
          severity: 'core',
          problem: 'Linguistic verifier unavailable',
          fixHint: 'Regenerate the bridge carefully; all RIGHT fields must be correct.',
        },
      ],
    };
  }

  const issues = [...localIssues, ...geminiIssues];
  const coreIssues = issues.filter((i) => i.severity === 'core');
  const secondaryIssues = issues.filter((i) => i.severity === 'secondary');

  if (coreIssues.length > 0) {
    return { ok: false, issues };
  }

  if (secondaryIssues.length > 0) {
    return {
      ok: true,
      issues: secondaryIssues,
      sanitized: stripSecondaryIssues(bridge, secondaryIssues),
    };
  }

  return { ok: true, issues: [] };
}

/** Format issues for regenerate-with-feedback prompt. */
export function formatIssuesForRegen(issues: BridgeIssue[]): string {
  return issues
    .map(
      (i, n) =>
        `${n + 1}. [${i.severity}] ${i.field}: ${i.problem}${i.fixHint ? ` → ${i.fixHint}` : ''}`,
    )
    .join('\n');
}
