import { getPassportScene, SCENES, type PassportScene } from '@/lib/passportScenes';
import type { PresetScenarioId, RoleplayScenario } from '@/features/roleplay-chat/types';
import type { SupportedLanguage } from '@/types';

/** The painting behind each ready-made conversation. */
const PLACES: Record<PresetScenarioId, PassportScene> = {
  'a1-cafe': SCENES.cafe,
  'a1-apresentacao': SCENES.trabalho,
  'a1-passagem': SCENES.estacao,
  'a1-feira': SCENES.feira,
  'a1-farmacia': SCENES.farmacia,
  'a2-hotel': SCENES.hotel,
  'a2-consulta': SCENES.farmacia,
  'a2-combinar': SCENES.natureza,
  'a2-troca': SCENES.feira,
  'a2-entrega': SCENES.casa,
  'b1-voo-cancelado': SCENES.aeroporto,
  'b1-atraso': SCENES.estacao,
  'b1-triagem': SCENES.casa,
  'b1-reclamacao': SCENES.casa,
  'b1-vizinho': SCENES.casa,
  'b2-salario': SCENES.trabalho,
  'b2-conflito': SCENES.trabalho,
  'b2-turismo': SCENES.paris,
  'b2-cliente': SCENES.cafe,
  'b2-aluguel': SCENES.casa,
  'c1-projeto': SCENES.palco,
  'c1-feedback': SCENES.trabalho,
  'c1-entrevista-tecnica': SCENES.trabalho,
  'c1-mediacao': SCENES.trabalho,
  'c1-reuniao': SCENES.trabalho,
  'c2-crise': SCENES.palco,
  'c2-etica': SCENES.palco,
  'c2-diplomacia': SCENES.hotel,
  'c2-ironia': SCENES.cafe,
  'c2-painel': SCENES.palco,
};

/** Where the conversation happens. Scenes with no known place show the city of the language. */
export function getRoleplayPlace(
  scenario: RoleplayScenario | null,
  language: SupportedLanguage,
  themeTitle: string,
): PassportScene {
  if (!scenario || scenario.id === 'custom') return getPassportScene(language, '');
  if (scenario.id === 'theme') return getPassportScene(language, themeTitle);
  return PLACES[scenario.id];
}

/** The painted object that stands for a conversation in the list. */
export const scenarioObjectSrc = (id: RoleplayScenario['id']) => `/roleplay/${id}.webp`;
