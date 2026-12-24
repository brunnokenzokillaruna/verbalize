import { scenarioThemeStatus } from '@/features/roleplay-chat/scenarios';
import type { CorrectionMode, RoleplayIntensity, RoleplayScenario } from '@/features/roleplay-chat/types';
import type { ProficiencyLevel } from '@/types';

export const SCENARIO_LIST_LABEL = 'Cenas para conversar';

/** What the conversations of each level are about. */
export const LEVEL_THEME_PT: Record<ProficiencyLevel, string> = {
  A1: 'Primeiras trocas',
  A2: 'Rotina do dia a dia',
  B1: 'Resolver problemas',
  B2: 'Negociar e argumentar',
  C1: 'Nuance profissional',
  C2: 'Ambiguidade e persuasão',
};

export const CORRECTION_OPTIONS: Array<{ value: CorrectionMode; labelPt: string }> = [
  { value: 'study', labelPt: 'Na hora' },
  { value: 'fluency', labelPt: 'No fim' },
];

export const INTENSITY_OPTIONS: Array<{ value: RoleplayIntensity; labelPt: string }> = [
  { value: 'gentle', labelPt: 'Tranquilo' },
  { value: 'normal', labelPt: 'Normal' },
  { value: 'challenging', labelPt: 'Desafiador' },
];

export const CORRECTION_HINT: Record<CorrectionMode, string> = {
  study: 'A correção aparece embaixo de cada fala sua.',
  fluency: 'Nada interrompe a cena. As correções vêm no fim.',
};

export const INTENSITY_HINT: Record<RoleplayIntensity, string> = {
  gentle: 'O personagem fala pouco e ajuda antes de você pedir.',
  normal: 'Ritmo natural para o seu nível.',
  challenging: 'O personagem cobra mais e cria imprevistos.',
};

export function labelFor<T extends string>(options: Array<{ value: T; labelPt: string }>, value: T): string {
  return options.find((o) => o.value === value)?.labelPt ?? '';
}

/** Where the scene stands in the learner's course, when known. */
export function scenarioStatusText(scenario: RoleplayScenario, learnerTheme: number | null): string | null {
  switch (scenarioThemeStatus(scenario, learnerTheme)) {
    case 'studied':
      return 'Você já estudou este tema';
    case 'current':
      return 'É o seu tema atual';
    case 'upcoming':
      return `Conteúdo do tema ${scenario.curriculumTheme}`;
    default:
      return null;
  }
}
