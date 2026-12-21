import type { GrammarStep } from '@/lib/grammarBridge/types';

/**
 * Builds a Pexels query for a grammar example from its Portuguese sentence,
 * without Gemini: drop the grammar words (pronouns, articles, auxiliaries) and
 * keep the concrete words, which Pexels searches in Portuguese (locale pt-BR).
 *
 * "Você poderia fechar a porta?" → "fechar porta"
 */

const PT_STOP_WORDS = new Set(
  `
  a o as os um uma uns umas ao aos à às
  de da do das dos d em na no nas nos num numa dum duma pelo pela pelos pelas
  por para pra pro com sem sob sobre entre até ate após apos contra desde
  e ou mas nem que se porque pois quando como onde quem qual quais quanto quanta
  eu tu ele ela nós nos vós vos eles elas você voce vocês voces a gente
  me te lhe lhes mim ti si comigo contigo conosco
  meu minha meus minhas teu tua teus tuas seu sua seus suas nosso nossa nossos nossas
  dele dela deles delas
  este esta estes estas esse essa esses essas aquele aquela aqueles aquelas isto isso aquilo
  aqui ali lá la aí ai cá ca
  não nao sim já ja ainda também tambem só so muito muita muitos muitas pouco pouca
  mais menos bem mal tão tao tanto tanta todo toda todos todas tudo nada algo alguém alguem
  ninguém ninguem outro outra outros outras mesmo mesma então entao agora sempre nunca
  hoje ontem amanhã amanha talvez acho
  ser sou é e és somos são sao era eras éramos eram fui foi fomos foram seria seriam sido sendo
  seja sejam fosse fossem for forem será sera serão
  estar estou está esta estamos estão estao estava estavam esteve estive estaria estivesse
  esteja estejam
  ter tenho tem têm temos tinha tinham tive teve tivemos teria teriam tivesse tivessem tenha tenham
  tiver tido
  haver há ha havia houve haveria
  ir vou vai vamos vão vao ia iam fui iria iriam vá va
  poder posso pode podemos podem podia podiam poderia poderiam pudesse
  querer quero quer queremos querem queria queriam quis quereria
  gostaria gostariam gosto gosta
  dever devo deve devemos devem devia deveria deveriam
  fazer faço faz fazemos fazem fez fiz faria
  vir venho vem vêm vimos viria viriam
  dizer digo diz disse diria
  saber sei sabe sabemos sabia saberia
  achar acha achei
  ok oi olá ola tchau obrigado obrigada por favor
`
    .split(/\s+/)
    .filter(Boolean),
);

function stripAccents(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function isStopWord(token: string): boolean {
  return PT_STOP_WORDS.has(token) || PT_STOP_WORDS.has(stripAccents(token));
}

/** Most concrete words kept in a query; longer queries match fewer photos. */
const MAX_QUERY_WORDS = 3;

/**
 * Returns the Portuguese photo query for a sentence, or null when nothing
 * concrete is left (a sentence made only of grammar words gets no photo).
 */
export function buildGrammarExampleQuery(portuguese: string | null | undefined): string | null {
  if (typeof portuguese !== 'string' || !portuguese) return null;
  const tokens = portuguese
    .replace(/\^\^/g, '')
    .replace(/\([^)]*\)/g, ' ')
    .toLowerCase()
    .replace(/[^\p{L}\s'-]/gu, ' ')
    .split(/[\s'-]+/)
    .filter((token) => token.length > 2 && !isStopWord(token));

  const unique = [...new Set(tokens)].slice(0, MAX_QUERY_WORDS);
  if (!unique.some((token) => token.length >= 4)) return null;
  return unique.join(' ');
}

/** Shared bank key: the same query reuses the same photo for every learner and lesson. */
export function grammarExampleCacheKey(query: string): string {
  const slug = stripAccents(query)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `frase_${slug}`;
}

/** Portuguese sentences of the steps that show an example photo, in step order. */
export function collectExampleSentences(steps: GrammarStep[]): string[] {
  const sentences: string[] = [];
  for (const step of steps) {
    switch (step.type) {
      case 'regra':
        if (step.data.bridge?.portuguese) sentences.push(step.data.bridge.portuguese);
        break;
      case 'formula':
        if (step.data.formulaExample?.portuguese) sentences.push(step.data.formulaExample.portuguese);
        for (const f of step.data.structureFormulas ?? []) {
          if (f.example?.portuguese) sentences.push(f.example.portuguese);
        }
        break;
      case 'item':
      case 'pattern':
        sentences.push(step.data.portuguese);
        break;
      case 'transfer':
        step.data.examples.forEach((example) => sentences.push(example.portuguese));
        break;
      default:
        break;
    }
  }
  return [...new Set(sentences.filter(Boolean))];
}
