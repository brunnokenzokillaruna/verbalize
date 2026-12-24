/** Acessórios do Tuca e o calendário das ocasiões em que ele os usa sozinho. */

export type TucaAccessory = 'natal' | 'festa' | 'junina' | 'boina' | 'capelo' | 'bruxa' | 'obra';

type Occasion = {
  accessory: TucaAccessory;
  /** Primeiro e último dia, inclusive: [mês, dia]. */
  from: readonly [number, number];
  to: readonly [number, number];
};

const OCCASIONS: readonly Occasion[] = [
  // Ano-Novo
  { accessory: 'festa', from: [1, 1], to: [1, 1] },
  // Dia Internacional da Francofonia
  { accessory: 'boina', from: [3, 20], to: [3, 20] },
  // Festas juninas: de Santo Antônio a São Pedro
  { accessory: 'junina', from: [6, 13], to: [6, 29] },
  // Festa nacional da França
  { accessory: 'boina', from: [7, 14], to: [7, 14] },
  // Halloween
  { accessory: 'bruxa', from: [10, 25], to: [10, 31] },
  // Natal
  { accessory: 'natal', from: [12, 10], to: [12, 26] },
  // Véspera de Ano-Novo
  { accessory: 'festa', from: [12, 31], to: [12, 31] },
];

/** O acessório do dia, no fuso do aparelho do aluno, ou null num dia comum. */
export function accessoryForDate(date: Date): TucaAccessory | null {
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  const occasion = OCCASIONS.find(
    ({ from, to }) => day >= from[0] * 100 + from[1] && day <= to[0] * 100 + to[1],
  );
  return occasion?.accessory ?? null;
}
