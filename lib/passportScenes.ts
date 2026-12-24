import type { SupportedLanguage } from '@/types';

export type PassportScene = {
  src: string;
  /** Horizontal focus of the painting when it is cropped (CSS object-position). */
  focus: string;
};

const scene = (name: string, focus: string): PassportScene => ({ src: `/dashboard/cenas/${name}.webp`, focus });

export const SCENES = {
  aeroporto: scene('aeroporto', '38%'),
  paris: scene('paris', '58%'),
  novaYork: scene('nova-york', '46%'),
  casa: scene('casa', '78%'),
  cafe: scene('cafe', '62%'),
  estacao: scene('estacao', '66%'),
  natureza: scene('natureza', '60%'),
  trabalho: scene('trabalho', '74%'),
  feira: scene('feira', '72%'),
  farmacia: scene('farmacia', '66%'),
  hotel: scene('hotel', '72%'),
  palco: scene('palco', '70%'),
  biblioteca: scene('biblioteca', '52%'),
  oficina: scene('oficina', '56%'),
  balcao: scene('balcao', '64%'),
};

/** Words in a theme's name that place it somewhere. The first match wins. */
const BY_SUBJECT: ReadonlyArray<readonly [RegExp, PassportScene]> = [
  [/feira|supermercado|consumo/i, SCENES.feira],
  [/hotel/i, SCENES.hotel],
  [/café|restaurante|festa/i, SCENES.cafe],
  [/estação de trem|viage|aeroporto ao centro|experiências/i, SCENES.estacao],
  [/casa|família|rotina|aluguel|moradia|infância|telefone|sentimentos|presentes/i, SCENES.casa],
  [/clima|natureza|ambiente|tempo livre|bem-estar|corpo|calendário/i, SCENES.natureza],
  [
    /trabalho|escritório|emprego|educação|documentos|profissiona|economia|ciência|tecnologia|literatura|filosofia|retórica|imprensa|negociação|psicologia/i,
    SCENES.trabalho,
  ],
];

/** The painting at the top of a theme's page. Themes with no clear place show the city of the language. */
export function getPassportScene(language: SupportedLanguage, themeName: string): PassportScene {
  if (language === 'fr' && /^chegada ao aeroporto/i.test(themeName)) return SCENES.aeroporto;
  return BY_SUBJECT.find(([words]) => words.test(themeName))?.[1] ?? (language === 'fr' ? SCENES.paris : SCENES.novaYork);
}
