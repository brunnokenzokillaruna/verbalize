import type { FormationBlock, GrammarBridgeResult } from '@/types';

export type GrammarPhase = 'compreender' | 'evitar_erro' | 'estruturar' | 'aplicar' | 'fixar';

export const GRAMMAR_PHASE_LABELS: Record<GrammarPhase, string> = {
  compreender: 'Compreender',
  evitar_erro: 'Evitar erro',
  estruturar: 'Estruturar',
  aplicar: 'Aplicar',
  fixar: 'Fixar',
};

export type GrammarStepType =
  | 'regra'
  | 'timeline'
  | 'decision'
  | 'cuidado'
  | 'formula'
  | 'compare'
  | 'pattern'
  | 'verb-intro'
  | 'conjugation'
  | 'idiomatic'
  | 'item'
  | 'dialogue'
  | 'transfer'
  | 'cultura'
  | 'synthesis'
  | 'quiz'
  | 'formation-reuse'
  | 'formation-recipe'
  | 'formation-table'
  | 'formation-lookalike'
  | 'formation-irregulars'
  | 'formation-practice'
  | 'formation-usage';

export interface GrammarStepBase {
  id: string;
  type: GrammarStepType;
  label: string;
  phase: GrammarPhase;
  phaseIndex: number;
  phaseTotal: number;
}

export interface RegraStep extends GrammarStepBase {
  type: 'regra';
  data: {
    insight: string;
    analogy?: string;
    usageContext?: string;
    culturalNote?: string;
    bridge?: NonNullable<GrammarBridgeResult['bridge']>;
    explanationItems: string[];
  };
}

export interface TimelineStep extends GrammarStepBase {
  type: 'timeline';
  data: NonNullable<GrammarBridgeResult['timeline']> & {
    /** Colour slot per form key (see visualPedagogy.buildFormColorMap). */
    formColors: Record<string, number>;
  };
}

export interface DecisionStep extends GrammarStepBase {
  type: 'decision';
  data: NonNullable<GrammarBridgeResult['decisionGuide']> & {
    formColors: Record<string, number>;
  };
}

export interface CuidadoStep extends GrammarStepBase {
  type: 'cuidado';
  data: {
    trap: {
      wrong: string;
      right: string;
      explanation: string;
      subtitle?: string;
      wrongPortuguese?: string;
      rightPortuguese?: string;
    };
    survivalTip?: string;
  };
}

export type FormulaExample = { target: string; portuguese: string };

export interface FormulaStep extends GrammarStepBase {
  type: 'formula';
  data: {
    structureFormula?: string;
    structureFormulas?: Array<{ label: string; formula: string; hint?: string; example?: FormulaExample }>;
    formulaExample?: FormulaExample;
  };
}

export interface CompareStep extends GrammarStepBase {
  type: 'compare';
  data: {
    left: { label: string; target: string; portuguese: string };
    right: { label: string; target: string; portuguese: string };
    changeHint?: string;
  };
}

export interface PatternStep extends GrammarStepBase {
  type: 'pattern';
  data: { label: string; target: string; portuguese: string };
}

export interface VerbIntroStep extends GrammarStepBase {
  type: 'verb-intro';
  data: NonNullable<GrammarBridgeResult['verbSpotlight']>;
}

export interface ConjugationStep extends GrammarStepBase {
  type: 'conjugation';
  data: {
    infinitive: string;
    forms: Array<{ pronoun: string; form: string }>;
    partLabel?: string;
    /** Tense shown in the label ("présent", "futur simple"…). */
    tenseLabel?: string;
  };
}

export interface IdiomaticStep extends GrammarStepBase {
  type: 'idiomatic';
  data: {
    infinitive: string;
    expressions: Array<{ target: string; portuguese: string }>;
  };
}

export interface ItemStep extends GrammarStepBase {
  type: 'item';
  data: { target: string; portuguese: string; logic?: string; index: number; total: number };
}

export interface DialogueStep extends GrammarStepBase {
  type: 'dialogue';
  data: NonNullable<GrammarBridgeResult['dialogueExample']>;
}

export interface TransferStep extends GrammarStepBase {
  type: 'transfer';
  /** One screen for every extra example, so the pattern shows up repeating. */
  data: { examples: Array<{ target: string; portuguese: string }> };
}

export interface CulturaStep extends GrammarStepBase {
  type: 'cultura';
  data: { culturalNote: string };
}

export interface SynthesisStep extends GrammarStepBase {
  type: 'synthesis';
  data: {
    /** @deprecated synthesis is mnemonic-only; kept for cached bridges */
    insight?: string;
    survivalTip?: string;
    /** @deprecated use formulas — kept for backward compat with cached bridges */
    formula?: string;
    formulas?: Array<{ label?: string; formula: string; hint?: string }>;
    /** @deprecated trap belongs in cuidado step — kept for cached bridges */
    trap?: {
      wrong: string;
      right: string;
      wrongPortuguese?: string;
      rightPortuguese?: string;
    };
  };
}

export interface QuizStep extends GrammarStepBase {
  type: 'quiz';
  data: NonNullable<GrammarBridgeResult['retentionCheck']>;
  feedback?: {
    survivalTip?: string;
    trapExplanation?: string;
  };
}

// ── Formation lessons (bridgeKind = formation) ─────────────────────────────

export interface FormationReuseStep extends GrammarStepBase {
  type: 'formation-reuse';
  data: { insight: string; anchorLine: string; tenseLabel: string; reuse: NonNullable<FormationBlock['reuse']> };
}

export interface FormationRecipeStep extends GrammarStepBase {
  type: 'formation-recipe';
  data: { tenseLabel: string } & FormationBlock['recipe'];
}

export interface FormationTableStep extends GrammarStepBase {
  type: 'formation-table';
  data: { tenseLabel: string } & FormationBlock['table'];
}

export interface FormationLookalikeStep extends GrammarStepBase {
  type: 'formation-lookalike';
  data: NonNullable<FormationBlock['lookalike']>;
}

export interface FormationIrregularsStep extends GrammarStepBase {
  type: 'formation-irregulars';
  data: { tenseLabel: string; verbs: NonNullable<FormationBlock['irregulars']> };
}

export interface FormationPracticeStep extends GrammarStepBase {
  type: 'formation-practice';
  data: { questions: NonNullable<FormationBlock['practice']> };
}

export interface FormationUsageStep extends GrammarStepBase {
  type: 'formation-usage';
  data: { tenseLabel: string; uses: NonNullable<FormationBlock['usage']>; preview: boolean };
}

export type GrammarStep =
  | FormationReuseStep
  | FormationRecipeStep
  | FormationTableStep
  | FormationLookalikeStep
  | FormationIrregularsStep
  | FormationPracticeStep
  | FormationUsageStep
  | RegraStep
  | TimelineStep
  | DecisionStep
  | CuidadoStep
  | FormulaStep
  | CompareStep
  | PatternStep
  | VerbIntroStep
  | ConjugationStep
  | IdiomaticStep
  | ItemStep
  | DialogueStep
  | TransferStep
  | CulturaStep
  | SynthesisStep
  | QuizStep;

export type StepDraft = Omit<GrammarStep, 'phaseIndex' | 'phaseTotal'>;
