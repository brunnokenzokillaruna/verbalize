import { z } from 'zod';
import type { GrammarBridgeResult, SupportedLanguage } from '@/types';
import { sanitizeBridgeExample } from '@/lib/grammarBridgeValidation';
import { applyPtBrLocalizationFixes } from '@/lib/grammarBridge/ptBrLocalization';
import { stripUndefinedDeep } from '@/utils/stripUndefined';
import { limitToCompleteSentence } from '@/lib/grammarBridge/textClamp';
import { sanitizeDecisionGuide, sanitizeTimeline } from '@/lib/grammarBridge/visualPedagogy';
import { sanitizeFormation } from '@/lib/grammarBridge/formation';

const BRIDGE_KINDS = new Set(['formation', 'usage', 'verb', 'lexical', 'social']);

const wordLimit = (max: number) => z.string().transform((s) => limitToCompleteSentence(s, max));

const bridgeRowSchema = z.object({
  portuguese: z.string(),
  target: z.string(),
  difference: wordLimit(15).optional().default(''),
});

const brazilianTrapSchema = z.union([
  z.string(),
  z.object({
    wrong: z.string(),
    right: z.string(),
    explanation: wordLimit(30),
    subtitle: z.string().optional(),
    wrongPortuguese: z.string().optional(),
    rightPortuguese: z.string().optional(),
  }),
]);

const formulaExampleSchema = z.object({
  target: z.string(),
  portuguese: z.string(),
});

/**
 * The model sometimes copies the prompt's own instructions into a hint:
 * "QUANDO usar: para …" or "… pede o subjonctif. MAX 20 palavras."
 */
export function stripPromptEchoFromHint(hint: string): string {
  return hint
    .replace(/^\s*quando usar\s*(?:esta opção)?\s*[:\-—–]\s*/i, '')
    .replace(/\s*\(?\s*max\.?\s*\d+\s*palavras\s*\)?\.?\s*$/i, '')
    .replace(/^\p{Ll}/u, (c) => c.toUpperCase())
    .trim();
}

const structureFormulaItemSchema = z.object({
  label: z.string(),
  formula: z.string(),
  hint: z
    .string()
    .transform((s) => limitToCompleteSentence(stripPromptEchoFromHint(s), 20))
    .optional(),
  example: formulaExampleSchema.optional(),
});

const retentionCheckSchema = z.object({
  question: z.string(),
  options: z.array(z.string()).min(2).max(4),
  correctIndex: z.number().int().min(0),
});

export const grammarBridgeSchema = z
  .object({
    insight: z.string().optional(),
    analogy: wordLimit(20).optional(),
    explanation: z.union([z.string(), z.array(z.string())]).optional(),
    survivalTip: wordLimit(12).optional(),
    culturalNote: wordLimit(15).optional(),
    structureFormula: z.string().optional(),
    structureFormulas: z.array(structureFormulaItemSchema).optional(),
    formulaExample: formulaExampleSchema.optional(),
    bridge: bridgeRowSchema.optional(),
    dialogueExample: z
      .object({
        target: z.string(),
        portuguese: z.string(),
      })
      .optional(),
    additionalExamples: z
      .array(z.object({ target: z.string(), portuguese: z.string() }))
      .max(2)
      .optional(),
    items: z
      .array(
        z.object({
          target: z.string(),
          portuguese: z.string(),
          logic: z.string().optional(),
        }),
      )
      .max(5)
      .optional(),
    brazilianTrap: brazilianTrapSchema.optional(),
    usageContext: z.string().optional(),
    patterns: z
      .array(
        z.object({
          label: z.string(),
          target: z.string(),
          portuguese: z.string(),
        }),
      )
      .max(3)
      .optional(),
    verbSpotlight: z
      .object({
        infinitive: z.string(),
        meaning: z.string(),
        personality: wordLimit(15),
        frequencyNote: wordLimit(12).optional(),
        idiomaticExpressions: z
          .array(z.object({ target: z.string(), portuguese: z.string() }))
          .max(2)
          .optional(),
        conjugationPreview: z
          .array(z.object({ pronoun: z.string(), form: z.string() }))
          .optional(),
        alsoVerbs: z.array(z.string()).max(4).optional(),
        extraConjugations: z
          .array(
            z.object({
              infinitive: z.string(),
              forms: z.array(z.object({ pronoun: z.string(), form: z.string() })),
            }),
          )
          .optional(),
      })
      .optional(),
    retentionCheck: retentionCheckSchema.optional(),
    rule: z.string().optional(),
    targetExample: z.string().optional(),
    portugueseComparison: z.string().optional(),
  })
  .passthrough();

function toExplanationArray(
  explanation: string | string[] | undefined,
): string[] | null {
  if (!explanation) return null;
  if (Array.isArray(explanation)) {
    return explanation.map((s) => s.trim()).filter(Boolean).slice(0, 4);
  }
  const sentences = explanation
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (sentences.length <= 1) return [explanation.trim()];
  return sentences.slice(0, 4);
}

function normalizeTrap(
  trap: GrammarBridgeResult['brazilianTrap'],
): {
  wrong: string;
  right: string;
  explanation: string;
  subtitle?: string;
  wrongPortuguese?: string;
  rightPortuguese?: string;
} | null {
  if (!trap) return null;
  if (typeof trap === 'string') {
    return { wrong: '', right: '', explanation: trap };
  }
  return {
    wrong: trap.wrong ?? '',
    right: trap.right ?? '',
    explanation: trap.explanation ?? '',
    subtitle: trap.subtitle,
    wrongPortuguese: trap.wrongPortuguese,
    rightPortuguese: trap.rightPortuguese,
  };
}

/**
 * The dialogue line sometimes comes wrapped in narration: « Tu dis : « Je
 * travaillerais… » » / "Você diz: 'Eu trabalharia…'". Keep only the spoken words.
 */
export function stripSpeechFrame(text: string): string {
  const m = text.match(/^\s*[^«"“'‘:]{1,30}:\s*[«"“'‘]\s*([\s\S]+?)\s*[»"”'’]\s*\.?\s*$/);
  return m ? m[1] : text;
}

/** Validates and normalizes AI-generated grammar bridge content. */
export function normalizeGrammarBridgeResult(
  raw: GrammarBridgeResult | null | undefined,
  language: SupportedLanguage = 'fr',
  grammarFocus?: string,
): GrammarBridgeResult | null {
  const normalized = normalizeGrammarBridgeShape(raw, language, grammarFocus);
  return normalized ? stripEmojiDeep(normalized) : null;
}

// Pictographs and their joiners/variation selectors. ©, ® and ™ are left alone.
const EMOJI_PATTERN = /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}[\u{1F3FB}-\u{1F3FF}\uFE0F]*(?:\u200D\p{Extended_Pictographic}[\u{1F3FB}-\u{1F3FF}\uFE0F]*)*/gu;

/** The bridge draws its own icons; emojis the model adds to the text are dropped. */
export function stripEmoji(text: string): string {
  if (!EMOJI_PATTERN.test(text)) return text;
  EMOJI_PATTERN.lastIndex = 0;
  return text
    .replace(EMOJI_PATTERN, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/ +([.,!?;:])/g, '$1')
    .trim();
}

function stripEmojiDeep<T>(value: T): T {
  if (typeof value === 'string') return stripEmoji(value) as T;
  if (Array.isArray(value)) return value.map((item) => stripEmojiDeep(item)) as T;
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) out[key] = stripEmojiDeep(item);
    return out as T;
  }
  return value;
}

function normalizeGrammarBridgeShape(
  raw: GrammarBridgeResult | null | undefined,
  language: SupportedLanguage = 'fr',
  grammarFocus?: string,
): GrammarBridgeResult | null {
  if (!raw) return null;

  const parsed = grammarBridgeSchema.safeParse(raw);
  const data = parsed.success ? parsed.data : raw;

  const hasNewFormat =
    data.insight ||
    data.items ||
    data.bridge ||
    data.brazilianTrap ||
    data.patterns ||
    data.structureFormula ||
    data.structureFormulas ||
    (data as { formation?: unknown }).formation;

  if (!hasNewFormat && data.rule) {
    return stripUndefinedDeep({
      insight: data.rule,
      dialogueExample:
        data.targetExample && data.portugueseComparison
          ? { target: data.targetExample, portuguese: data.portugueseComparison }
          : undefined,
      additionalExamples: data.additionalExamples ?? [],
    }) as GrammarBridgeResult;
  }

  const retentionCheck = data.retentionCheck;
  const safeRetention =
    retentionCheck &&
    retentionCheck.options.length >= 2 &&
    retentionCheck.correctIndex < retentionCheck.options.length
      ? retentionCheck
      : undefined;

  const normalized: GrammarBridgeResult = stripUndefinedDeep({
    insight: data.insight,
    analogy: data.analogy,
    explanation: toExplanationArray(data.explanation) ?? undefined,
    survivalTip: data.survivalTip,
    culturalNote: data.culturalNote,
    structureFormula: data.structureFormula,
    structureFormulas: data.structureFormulas,
    formulaExample: data.formulaExample,
    bridge: data.bridge,
    dialogueExample: data.dialogueExample && {
      target: stripSpeechFrame(data.dialogueExample.target),
      portuguese: stripSpeechFrame(data.dialogueExample.portuguese),
    },
    additionalExamples: (data.additionalExamples ?? []).slice(0, 2),
    items: data.items?.slice(0, 5)?.map((item) =>
      stripUndefinedDeep({
        target: item.target,
        portuguese: item.portuguese,
        logic: item.logic,
      }),
    ),
    brazilianTrap: normalizeTrap(data.brazilianTrap) ?? undefined,
    usageContext: data.usageContext,
    patterns: data.patterns?.slice(0, 3),
    verbSpotlight: data.verbSpotlight,
    retentionCheck: safeRetention,
    timeline: sanitizeTimeline((data as { timeline?: unknown }).timeline),
    decisionGuide: sanitizeDecisionGuide((data as { decisionGuide?: unknown }).decisionGuide),
    bridgeKind: BRIDGE_KINDS.has(String((data as { bridgeKind?: unknown }).bridgeKind))
      ? (data as { bridgeKind: GrammarBridgeResult['bridgeKind'] }).bridgeKind
      : undefined,
    formation: sanitizeFormation((data as { formation?: unknown }).formation),
  }) as GrammarBridgeResult;

  normalized.bridge = sanitizeBridgeExample(normalized, language);
  // Always run PT-BR fidelity fixes (e.g. strip invented "por sua vez") so cached
  // bridges are corrected at display time; duration guidance still needs grammarFocus.
  return applyPtBrLocalizationFixes(normalized, grammarFocus ?? '', language);
}
