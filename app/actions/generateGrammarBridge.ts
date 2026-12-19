'use server';

import { callGeminiJSON } from '@/services/gemini';
import { normalizeGrammarBridgeResult } from '@/lib/schemas/grammarBridge';
import { getLessonSpec } from '@/lib/lessonSpecs';
import {
  hydrateConjugationPreview,
  hydrateFormationTable,
} from '@/lib/grammarBridge/hydrateConjugationPreview';
import { resolveBridgeKind, type BridgeKind } from '@/lib/grammarBridge/bridgeKind';
import { buildFormationUserPrompt } from '@/lib/grammarBridge/prompts/formationPrompt';
import { buildStandardUserPrompt, buildVerbBlocks } from '@/lib/grammarBridge/prompts/standardPrompt';
import { buildSystemPrompt, LANG_LABEL } from '@/lib/grammarBridge/prompts/shared';
import { getPreparedGrammarBridge } from '@/lib/lessonContent';
import {
  formatIssuesForRegen,
  gateGrammarBridge,
  salvageRejectedBridge,
  type BridgeIssue,
} from '@/lib/grammarBridge/verifyGrammarBridge';
import { filterUniqueSurvivalTip } from '@/lib/grammarBridgeDedup';
import { enrichBridgeWithVandertramp } from '@/lib/pedagogy/vandertramp';
import { repairFrenchConcessiveTerms } from '@/lib/pedagogy/concession';
import type {
  SupportedLanguage,
  GrammarBridgeResult,
  LessonTag,
  LessonRole,
  ProficiencyLevel,
} from '@/types';

const MAX_REGEN_ATTEMPTS = 2;


interface GenerateGrammarBridgeParams {
  dialogue: string;
  grammarFocus: string;
  language: SupportedLanguage;
  tag?: LessonTag;
  lessonRole?: LessonRole;
  /** CEFR level of the lesson: B1+ gets deeper explanations. */
  level?: ProficiencyLevel;
  /** The curriculum's grammarFocus (grammarFocus may be the hook's paraphrase). */
  curriculumFocus?: string;
  /** Curriculum lesson id — loads the reviewed lesson spec when one exists. */
  lessonId?: string;
  /** Offline generator only: write a fresh bridge even when reviewed content exists. */
  ignorePreparedContent?: boolean;
  /** Offline generator only: a reviewer's objections to the previous draft, fixed on the first try. */
  reviewerCorrections?: string[];
}




async function finalizeBridge(
  bridge: GrammarBridgeResult,
  language: SupportedLanguage,
  grammarFocus: string,
  kind: BridgeKind,
): Promise<GrammarBridgeResult> {
  const normalized = normalizeGrammarBridgeResult({ ...bridge, bridgeKind: kind }, language, grammarFocus);
  if (!normalized) return bridge;

  if (kind === 'formation') {
    // The formation screens carry their own table and examples. Drop what they never show
    // (a verb spotlight would teach one verb instead of the tense; the bridge row is
    // rebuilt from the dialogue line by the normalizer) so the verifier does not pay for it.
    for (const key of ['verbSpotlight', 'bridge', 'patterns', 'structureFormula', 'structureFormulas', 'formulaExample', 'timeline', 'decisionGuide', 'items'] as const) {
      delete normalized[key];
    }
    return hydrateFormationTable(normalized, language, grammarFocus);
  }

  const enriched = enrichBridgeWithVandertramp(normalized, grammarFocus, language);

  const tip = filterUniqueSurvivalTip(enriched.survivalTip, enriched);
  if (tip !== enriched.survivalTip) {
    enriched.survivalTip = tip;
  }

  // Fill conjugationPreview from Firestore/Gemini verb cache (generate-once).
  return hydrateConjugationPreview(enriched, language, grammarFocus);
}

/**
 * Generates a Grammar Bridge using the Portuguese Bridge Method.
 * Runs local + Gemini accuracy gate; regenerates with feedback on core issues.
 * Returns null only if generation fails or retries are exhausted (safer than teaching wrong).
 */
export async function generateGrammarBridge(
  params: GenerateGrammarBridgeParams,
): Promise<GrammarBridgeResult | null> {
  const { dialogue, language, tag, lessonRole, level, curriculumFocus } = params;
  const spec = getLessonSpec(params.lessonId);
  const grammarFocus = repairFrenchConcessiveTerms(params.grammarFocus);

  // Reviewed content: every learner gets the same checked rule, with no live call.
  const prepared = params.ignorePreparedContent ? null : getPreparedGrammarBridge(params.lessonId);
  if (prepared) {
    return hydrateConjugationPreview(prepared, language, grammarFocus);
  }

  const kind = resolveBridgeKind({ tag, grammarFocus, curriculumFocus });
  const focusForForms = curriculumFocus ?? grammarFocus;

  try {
    const systemPrompt = buildSystemPrompt(language);
    const isVerbLesson = tag === 'VERB' && kind !== 'formation';
    const { verbSpotlightBlock, verbRulesBlock } = buildVerbBlocks(
      grammarFocus,
      language,
      isVerbLesson,
    );

    let correctionBlock: string | undefined = params.reviewerCorrections?.length
      ? `
⚠️ CORREÇÃO OBRIGATÓRIA — um revisor reprovou a versão anterior. Corrija TODOS estes pontos:
${params.reviewerCorrections.map((c) => `- ${c}`).join('\n')}
`
      : undefined;
    let lastRaw: GrammarBridgeResult | null = null;
    let lastNormalized: GrammarBridgeResult | null = null;
    let lastIssues: BridgeIssue[] = [];

    for (let attempt = 0; attempt <= MAX_REGEN_ATTEMPTS; attempt++) {
      const prompt = kind === 'formation'
        ? buildFormationUserPrompt({
            dialogue,
            grammarFocus,
            curriculumFocus,
            language,
            level,
            spec,
            correctionBlock,
          })
        : buildStandardUserPrompt({
        kind,
        dialogue,
        grammarFocus,
        language,
        tag,
        lessonRole,
        level,
        curriculumFocus,
        spec,
        verbSpotlightBlock,
        verbRulesBlock,
        correctionBlock,
      });

      const raw = await callGeminiJSON<GrammarBridgeResult>(
        prompt,
        systemPrompt,
        kind === 'formation' ? 4500 : 3500,
        // The rule is what the learner studies: write it with the stronger
        // model, and cap its thinking so the cost per lesson stays small.
        2048,
        'critical',
      );
      lastRaw = raw;

      const normalized = await finalizeBridge(raw, language, focusForForms, kind);
      if (!normalized) continue;
      lastNormalized = normalized;

      const gate = await gateGrammarBridge(normalized, language, grammarFocus, spec);

      if (gate.ok) {
        // Re-hydrate after sanitize in case salvage stripped preview mid-gate.
        const shipped = gate.sanitized ?? normalized;
        return kind === 'formation'
          ? shipped
          : hydrateConjugationPreview(shipped, language, grammarFocus);
      }

      lastIssues = gate.issues;

      console.warn(
        `[generateGrammarBridge] Attempt ${attempt + 1} failed accuracy gate:`,
        gate.issues.map((i) => `${i.field}: ${i.problem}`).join('; '),
      );

      if (attempt >= MAX_REGEN_ATTEMPTS) break;

      correctionBlock = `
⚠️ CORREÇÃO OBRIGATÓRIA — a versão anterior tinha erros de precisão. Reescreva o JSON completo corrigindo:
${formatIssuesForRegen(gate.issues)}
- Se o erro está só na tradução PT-BR, corrija SÓ o campo "portuguese" e mantenha a frase em ${LANG_LABEL[language]} igual. NUNCA coloque palavras em português dentro de "target".

JSON anterior (corrija o necessário, mantenha o que estiver certo):
${JSON.stringify(normalized)}
`;
    }

    const salvaged = lastNormalized ? salvageRejectedBridge(lastNormalized, lastIssues) : null;
    if (salvaged) {
      const dropped = lastIssues
        .filter((issue) => issue.severity === 'core')
        .map((issue) => issue.field)
        .join(', ');
      console.warn(
        `[generateGrammarBridge] Salvaged bridge after dropping rejected claims: ${dropped}`,
      );
      return finalizeBridge(salvaged, language, focusForForms, kind);
    }

    console.error(
      '[generateGrammarBridge] Exhausted regen attempts — returning null (will skip grammar phase)',
      lastRaw ? '(last raw had content)' : '(no raw)',
    );
    return null;
  } catch (err) {
    console.error('[generateGrammarBridge] Error:', err);
    return null;
  }
}
