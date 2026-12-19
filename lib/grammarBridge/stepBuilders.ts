import type { GrammarBridgeResult, LessonTag, SupportedLanguage } from '@/types';
import { normalizeConjugationPreview } from '@/utils/conjugationHelper';
import {
  canComparePatterns,
  filterUniqueExplanation,
  shouldIncludeTransfer,
} from '@/lib/grammarBridgeDedup';
import {
  buildSynthesisData,
  getTrap,
  inferChangeHint,
  resolveFormulaStepData,
  splitConjugationSteps,
} from '@/lib/grammarBridge/helpers';
import { resolveRegraContent } from '@/lib/grammarBridge/regraContent';
import type { StepDraft } from '@/lib/grammarBridge/types';
import { buildFormColorMap } from '@/lib/grammarBridge/visualPedagogy';

export function pushRegraStep(
  drafts: StepDraft[],
  bridge: GrammarBridgeResult,
  tag?: LessonTag,
): void {
  const sacadaHasCulture = tag === 'DIAL' || tag === 'CULT';
  const hasBridge = Boolean(bridge.bridge?.portuguese && bridge.bridge?.target);
  const explanationItems = filterUniqueExplanation(
    bridge.insight,
    bridge.bridge?.difference,
    bridge.explanation,
  );
  const content = resolveRegraContent({
    tag,
    verbInfinitive: bridge.verbSpotlight?.infinitive,
    insight: bridge.insight,
    analogy: bridge.analogy,
    usageContext: bridge.usageContext,
    culturalNote: sacadaHasCulture ? bridge.culturalNote : undefined,
    difference: bridge.bridge?.difference,
    explanationItems,
    hideApplyList: false,
  });

  if (!content.showRuleReveal && !content.showMore && !hasBridge) return;

  drafts.push({
    id: 'regra',
    type: 'regra',
    label: 'A regra',
    phase: 'compreender',
    data: {
      insight: bridge.insight ?? '',
      analogy: bridge.analogy,
      usageContext: bridge.usageContext,
      culturalNote: sacadaHasCulture ? bridge.culturalNote : undefined,
      bridge: hasBridge ? bridge.bridge : undefined,
      explanationItems,
    },
  });
}

/** Radar de erro — only after the learner understands the rule. */
export function pushCuidadoStep(drafts: StepDraft[], bridge: GrammarBridgeResult): void {
  const trap = getTrap(bridge);

  if (trap && (trap.wrong || trap.right || trap.explanation)) {
    drafts.push({
      id: 'cuidado',
      type: 'cuidado',
      label: 'Radar de erro',
      phase: 'evitar_erro',
      data: {
        trap,
        // Piggyback mnemonic / survival tip at the moment of the classic mistake
        survivalTip: bridge.survivalTip,
      },
    });
  }
}

export function pushFormulaStep(
  drafts: StepDraft[],
  bridge: GrammarBridgeResult,
  tag?: LessonTag,
): void {
  const hasFormula = Boolean(bridge.structureFormulas?.length || bridge.structureFormula);
  if (!hasFormula || tag === 'VOC' || tag === 'EXPR') return;

  drafts.push({
    id: 'formula',
    type: 'formula',
    label: 'Fórmula da estrutura',
    phase: 'estruturar',
    data: resolveFormulaStepData(bridge),
  });
}

export function pushPatternSteps(drafts: StepDraft[], bridge: GrammarBridgeResult): void {
  const patterns = bridge.patterns?.slice(0, 3) ?? [];

  if (patterns.length >= 2 && canComparePatterns(patterns)) {
    drafts.push({
      id: 'compare',
      type: 'compare',
      label: 'Compare os padrões',
      phase: 'aplicar',
      data: {
        left: patterns[0],
        right: patterns[1],
        changeHint: inferChangeHint(patterns[0], patterns[1]),
      },
    });
    // Third pattern (if any) as standalone after the compare pair
    if (patterns[2]) {
      drafts.push({
        id: 'pattern-2',
        type: 'pattern',
        label: patterns[2].label || 'Padrão de uso',
        phase: 'aplicar',
        data: patterns[2],
      });
    }
    return;
  }

  patterns.forEach((p, i) => {
    drafts.push({
      id: `pattern-${i}`,
      type: 'pattern',
      label: p.label || 'Padrão de uso',
      phase: 'aplicar',
      data: p,
    });
  });
}

export function pushApplyBlocks(
  drafts: StepDraft[],
  bridge: GrammarBridgeResult,
  language: SupportedLanguage,
  tag?: LessonTag,
  tenseLabel?: string,
): void {
  const isVerb = tag === 'VERB';

  if (isVerb && bridge.verbSpotlight?.infinitive) {
    // verb-intro is pushed in buildGrammarSteps (compreender); conjugations + idioms here
    const preview = bridge.verbSpotlight.conjugationPreview
      ? normalizeConjugationPreview(bridge.verbSpotlight.conjugationPreview, language)
      : [];

    splitConjugationSteps(bridge.verbSpotlight.infinitive, preview, language).forEach(
      (part, i) => {
        drafts.push({
          id: `conjugation-${i}`,
          type: 'conjugation',
          label: part.partLabel ? `Conjugação — ${part.partLabel}` : 'Conjugação',
          phase: 'aplicar',
          data: { ...part, tenseLabel },
        });
      },
    );

    // "Prendre e boire": every verb the lesson names gets its table, not only the first.
    bridge.verbSpotlight.extraConjugations?.forEach((extra, i) => {
      const forms = normalizeConjugationPreview(extra.forms, language);
      if (forms.length === 0) return;
      drafts.push({
        id: `conjugation-extra-${i}`,
        type: 'conjugation',
        label: `Conjugação — ${extra.infinitive}`,
        phase: 'aplicar',
        data: { infinitive: extra.infinitive, forms, tenseLabel },
      });
    });

    if (bridge.verbSpotlight.idiomaticExpressions?.length) {
      drafts.push({
        id: 'idiomatic',
        type: 'idiomatic',
        label: 'Expressões fixas',
        phase: 'aplicar',
        data: {
          infinitive: bridge.verbSpotlight.infinitive,
          expressions: bridge.verbSpotlight.idiomaticExpressions.slice(0, 2),
        },
      });
    }
  }

  if (tag !== 'VOC' && tag !== 'EXPR') {
    pushPatternSteps(drafts, bridge);
  }

  // Up to 5: a vocabulary lesson can name 4-5 terms and each one needs its screen.
  const items = bridge.items?.slice(0, 5) ?? [];
  items.forEach((item, i) => {
    drafts.push({
      id: `item-${i}`,
      type: 'item',
      label: 'Expressão chave',
      phase: 'aplicar',
      data: { ...item, index: i + 1, total: items.length },
    });
  });

  if (bridge.dialogueExample) {
    drafts.push({
      id: 'dialogue',
      type: 'dialogue',
      label: 'Frase do diálogo',
      phase: 'aplicar',
      data: bridge.dialogueExample,
    });
  }

  const transfers = bridge.additionalExamples?.slice(0, 2) ?? [];
  const patternTargets = (bridge.patterns ?? []).map((p) => p.target);
  const usedTargets = new Set<string>();
  const examples = transfers.filter((transfer) => {
    if (!shouldIncludeTransfer(transfer, patternTargets, bridge.dialogueExample?.target)) return false;
    const key = transfer.target.trim().toLowerCase();
    if (usedTargets.has(key)) return false;
    usedTargets.add(key);
    return true;
  });

  if (examples.length > 0) {
    drafts.push({
      id: 'transfer',
      type: 'transfer',
      label: 'Em outras situações',
      phase: 'aplicar',
      data: { examples },
    });
  }
}

export function pushFixarSteps(
  drafts: StepDraft[],
  bridge: GrammarBridgeResult,
  sacadaHasCulture: boolean,
  includeSynthesis = true,
): void {
  if (includeSynthesis) {
    const synthesisData = buildSynthesisData(bridge);
    const hasSynthesis = Boolean(
      synthesisData.survivalTip ||
        synthesisData.formulas?.length ||
        synthesisData.formula,
    );

    if (hasSynthesis) {
      drafts.push({
        id: 'synthesis',
        type: 'synthesis',
        label: 'Âncora',
        phase: 'fixar',
        data: synthesisData,
      });
    }
  }

  if (bridge.retentionCheck) {
    const trap = getTrap(bridge);
    drafts.push({
      id: 'quiz',
      type: 'quiz',
      label: 'Teste rápido',
      phase: 'fixar',
      data: bridge.retentionCheck,
      feedback: {
        survivalTip: bridge.survivalTip,
        trapExplanation: trap?.explanation,
      },
    } as StepDraft);
  } else if (bridge.culturalNote && !sacadaHasCulture) {
    drafts.push({
      id: 'cultura',
      type: 'cultura',
      label: 'Toque cultural',
      phase: 'fixar',
      data: { culturalNote: bridge.culturalNote },
    });
  }
}

/**
 * Visual aids: the timeline is part of the mental model (compreender), the
 * "which one do I use?" guide structures the choice before the formulas.
 */
export function pushTimelineStep(drafts: StepDraft[], bridge: GrammarBridgeResult): void {
  if (!bridge.timeline || bridge.timeline.events.length < 2) return;
  drafts.push({
    id: 'timeline',
    type: 'timeline',
    label: 'Linha do tempo',
    phase: 'compreender',
    data: { ...bridge.timeline, formColors: Object.fromEntries(buildFormColorMap(bridge)) },
  });
}

export function pushDecisionStep(drafts: StepDraft[], bridge: GrammarBridgeResult): void {
  if (!bridge.decisionGuide || bridge.decisionGuide.questions.length === 0) return;
  drafts.push({
    id: 'decision',
    type: 'decision',
    label: 'Qual eu uso?',
    phase: 'estruturar',
    data: { ...bridge.decisionGuide, formColors: Object.fromEntries(buildFormColorMap(bridge)) },
  });
}

/**
 * Formation lessons: what you already know → recipe → model table → look-alike
 * form → irregulars → build it yourself → what it is for. The dialogue line,
 * the error radar and the quiz stay as in every bridge.
 */
export function pushFormationSteps(
  drafts: StepDraft[],
  bridge: GrammarBridgeResult,
  previewUsageOnly: boolean,
): void {
  const f = bridge.formation;
  if (!f) return;

  drafts.push({
    id: 'formation-reuse',
    type: 'formation-reuse',
    label: f.reuse?.length ? 'Você já sabe' : 'A ideia',
    phase: 'compreender',
    data: {
      insight: bridge.insight ?? '',
      anchorLine: f.anchorLine,
      tenseLabel: f.tenseLabel,
      reuse: f.reuse ?? [],
    },
  });

  drafts.push({
    id: 'formation-recipe',
    type: 'formation-recipe',
    label: 'A receita',
    phase: 'estruturar',
    data: { tenseLabel: f.tenseLabel, ...f.recipe },
  });

  drafts.push({
    id: 'formation-table',
    type: 'formation-table',
    label: 'A tabela',
    phase: 'estruturar',
    data: { tenseLabel: f.tenseLabel, ...f.table },
  });

  if (f.lookalike) {
    drafts.push({
      id: 'formation-lookalike',
      type: 'formation-lookalike',
      label: 'Parecido, mas diferente',
      phase: 'aplicar',
      data: f.lookalike,
    });
  }

  if (f.irregulars?.length) {
    drafts.push({
      id: 'formation-irregulars',
      type: 'formation-irregulars',
      label: 'Irregulares que valem a pena',
      phase: 'aplicar',
      data: { tenseLabel: f.tenseLabel, verbs: f.irregulars },
    });
  }

  if (f.practice?.length) {
    drafts.push({
      id: 'formation-practice',
      type: 'formation-practice',
      label: 'Monte você',
      phase: 'aplicar',
      data: { questions: f.practice },
    });
  }

  if (bridge.dialogueExample) {
    drafts.push({
      id: 'dialogue',
      type: 'dialogue',
      label: 'Frase do diálogo',
      phase: 'aplicar',
      data: bridge.dialogueExample,
    });
  }

  if (f.usage?.length) {
    drafts.push({
      id: 'formation-usage',
      type: 'formation-usage',
      label: previewUsageOnly ? 'Para que serve' : 'Quando usar',
      phase: 'aplicar',
      data: { tenseLabel: f.tenseLabel, uses: f.usage, preview: previewUsageOnly },
    });
  }
}
