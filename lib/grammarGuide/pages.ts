import type { GrammarPage } from './schema';
import { GRAMMAR_TOPICS, type GrammarTopic } from './map';

/** The pages already written. Each one is only downloaded when it is opened. */
const PAGES: Record<string, () => Promise<{ default: unknown }>> = {
  'a-ou-de': () => import('./content/a-ou-de.json'),
  avoir: () => import('./content/avoir.json'),
  'bonjour-e-despedidas': () => import('./content/bonjour-e-despedidas.json'),
  etre: () => import('./content/etre.json'),
  genero: () => import('./content/genero.json'),
  nacionalidades: () => import('./content/nacionalidades.json'),
  negacao: () => import('./content/negacao.json'),
  'numeros-0-20': () => import('./content/numeros-0-20.json'),
  'pronomes-sujeito': () => import('./content/pronomes-sujeito.json'),
  soletrar: () => import('./content/soletrar.json'),
  'sons-das-vogais': () => import('./content/sons-das-vogais.json'),
};

export const WRITTEN_TOPIC_IDS: ReadonlySet<string> = new Set(Object.keys(PAGES));

/** The content is validated by test-grammar-guide.ts, not again in the browser. */
export async function loadGrammarPage(id: string): Promise<GrammarPage | null> {
  const load = Object.hasOwn(PAGES, id) ? PAGES[id] : undefined;
  return load ? ((await load()).default as GrammarPage) : null;
}

/** Written pages about what a lesson teaches: the "Aprofundar" of its last screen. */
export function topicsOfLesson(lessonId: string): GrammarTopic[] {
  return GRAMMAR_TOPICS.filter((t) => t.lessonId === lessonId && !t.extra && WRITTEN_TOPIC_IDS.has(t.id));
}
