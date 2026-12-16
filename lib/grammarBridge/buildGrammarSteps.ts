import type { GrammarBridgeResult, LessonTag, SupportedLanguage } from '@/types';
import { normalizeGrammarBridgeResult } from '@/lib/schemas/grammarBridge';
import { shouldIncludeSynthesis } from '@/lib/grammarBridgeDedup';
import { attachPhaseIndices } from '@/lib/grammarBridge/helpers';
import {
  pushApplyBlocks,
  pushCuidadoStep,
  pushDecisionStep,
  pushFixarSteps,
  pushFormulaStep,
  pushRegraStep,
  pushTimelineStep,
} from '@/lib/grammarBridge/stepBuilders';
import { enrichBridgeWithVandertramp } from '@/lib/pedagogy/vandertramp';
import type { GrammarStep, StepDraft } from '@/lib/grammarBridge/types';

/**
 * Pedagogical journey v4:
 * regra → linha do tempo → qual eu uso? → formula → aplicar* → cuidado → âncora → quiz
 * (Understand → see it → choose → structure → apply → avoid error → anchor → produce)
 * The two visual steps only appear when the bridge carries their data.
 */
export function buildGrammarSteps(
  raw: GrammarBridgeResult,
  language: SupportedLanguage,
  tag?: LessonTag,
  grammarFocus?: string,
  dialogueHints?: string[],
): GrammarStep[] {
  const normalized = normalizeGrammarBridgeResult(raw, language, grammarFocus);
  if (!normalized) return [];

  const bridge = enrichBridgeWithVandertramp(
    normalized,
    grammarFocus ?? '',
    language,
    dialogueHints,
  );

  const drafts: StepDraft[] = [];
  const sacadaHasCulture = tag === 'DIAL' || tag === 'CULT';
  const isVerb = tag === 'VERB';

  pushRegraStep(drafts, bridge, tag);
  pushTimelineStep(drafts, bridge);

  // Verb intro stays in compreender (mental model) before structuring
  if (isVerb && bridge.verbSpotlight?.infinitive) {
    drafts.push({
      id: 'verb-intro',
      type: 'verb-intro',
      label: 'Verbo em destaque',
      phase: 'compreender',
      data: bridge.verbSpotlight,
    });
  }

  pushDecisionStep(drafts, bridge);
  pushFormulaStep(drafts, bridge, tag);
  pushApplyBlocks(drafts, bridge, language, tag);
  pushCuidadoStep(drafts, bridge);

  const includeSynthesis = shouldIncludeSynthesis(bridge);
  pushFixarSteps(drafts, bridge, sacadaHasCulture, includeSynthesis);

  return attachPhaseIndices(drafts);
}
