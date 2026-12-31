/**
 * Checks pages of the grammar guide with Gemini (needs GEMINI_API_KEY).
 *
 *   npx tsx scripts/grammar/check.ts facts a-ou-de      looks for wrong rules, examples and translations
 *   npx tsx scripts/grammar/check.ts clear a-ou-de      reads it as a beginner and points at confusing texts
 *   npx tsx scripts/grammar/check.ts blind a-ou-de      solves the practice without seeing the answers
 *   npx tsx scripts/grammar/check.ts audio a-ou-de      transcribes the recordings
 *
 * Findings are opinions: confirm each one in a reference before changing the page.
 */
import { getCharacterVoice, recordedLinePath, spokenText } from '../../lib/characterVoices';
import type { GrammarPage } from '../../lib/grammarGuide/schema';
import { listGrammarLines } from '../../lib/grammarGuide/text';
import { askGemini, checkRecordings, REVIEW_FALLBACK, REVIEW_MODEL } from '../gemini';
import { listGrammarPages } from './pages';

async function facts(page: GrammarPage) {
  type Findings = { problems: { severity: string; where: string; why: string; fix: string }[] };
  const parts = [
    {
      text:
        'Você é linguista e professor nativo de francês, especialista em alunos brasileiros. ' +
        'Abaixo está uma página de gramática para iniciantes. Procure ERROS: ' +
        '(1) regra falsa ou generalização que um bom livro de gramática contradiz; ' +
        '(2) gênero, ortografia, elisão ou concordância errados; (3) exemplo que um francês não diria; ' +
        '(4) tradução para o português do Brasil errada ou estranha; ' +
        '(5) exercício com mais de uma resposta certa, dada a tradução; (6) exceção frequente que falta. ' +
        'Os campos "wrong" são erros de propósito. {chaves} e [colchetes] são só marcação. ' +
        'Não aponte simplificações que continuam verdadeiras. ' +
        'JSON: {"problems":[{"severity":"alta|media|baixa","where":"trecho exato","why":"","fix":""}]}\n' +
        JSON.stringify(page, (key, value) => (key === 'sources' ? undefined : value)),
    },
  ];
  const { problems } = await askGemini<Findings>(parts, REVIEW_MODEL).catch(() => {
    console.log(`${page.id}: ${REVIEW_MODEL} did not answer, asking ${REVIEW_FALLBACK}`);
    return askGemini<Findings>(parts, REVIEW_FALLBACK);
  });
  for (const p of problems) console.log(`- [${p.severity}] ${p.where}\n    ${p.why}\n    => ${p.fix}`);
  console.log(`${page.id}: ${problems.length} findings`);
}

async function clear(page: GrammarPage) {
  const { problems } = await askGemini<{ problems: { where: string; why: string; fix: string }[] }>([
    {
      text:
        'Você é um brasileiro que está começando a aprender francês e não entende termos de gramática. ' +
        'Leia a página abaixo, na ordem, como se estivesse no celular. Aponte só os trechos que você ' +
        'precisou ler duas vezes: frase que depende de outra parte, ideias demais no mesmo parágrafo, ' +
        'palavra estranha, exemplo sem tradução que você não entende, título que não diz o que vem. ' +
        'Não aponte o que está claro. {chaves}, [colchetes] e ** são só marcação, e numa tabela a tradução ' +
        'entre parênteses aparece menor, embaixo do francês. ' +
        'JSON: {"problems":[{"where":"trecho exato","why":"","fix":"texto mais claro"}]}\n' +
        JSON.stringify({ summary: page.summary, sections: page.sections }, (key, value) => (key === 'say' ? undefined : value)),
    },
  ]);
  for (const p of problems) console.log(`- ${p.where}\n    ${p.why}\n    => ${p.fix}`);
  console.log(`${page.id}: ${problems.length} findings`);
}

async function blind(page: GrammarPage) {
  const items = page.practice.map(({ id, sentence, pt, options }) => ({ id, sentence, pt, options }));
  const { answers } = await askGemini<{ answers: { id: string; right: string[] }[] }>([
    {
      text:
        'Para cada frase em francês com ___, liste TODAS as opções que a completam corretamente ' +
        'com o sentido exato da tradução. JSON: {"answers":[{"id":"","right":["opção"]}]}\n' +
        JSON.stringify(items),
    },
  ]);
  let agreed = 0;
  for (const item of page.practice) {
    const right = answers.find((a) => a.id === item.id)?.right ?? [];
    if (right.length === 1 && right[0] === item.answer) agreed++;
    else console.log(`${item.id} "${item.sentence}": ours ${item.answer}, theirs ${right.join(', ')}`);
  }
  console.log(`${page.id}: ${agreed} of ${page.practice.length} answers agree`);
}

async function audio(page: GrammarPage) {
  const voice = getCharacterVoice('fr', 'Camille')!;
  await checkRecordings(
    listGrammarLines(page).map((line) => ({ text: spokenText(line), path: recordedLinePath(voice, line) })),
  );
}

const CHECKS = { facts, clear, blind, audio };

async function main() {
  const [name, ...ids] = process.argv.slice(2);
  const check = CHECKS[name as keyof typeof CHECKS];
  if (!check || ids.length === 0) throw new Error('Usage: check.ts facts|clear|blind|audio <topic id>…');
  const pages = listGrammarPages();
  for (const id of ids) {
    const page = pages.find((p) => p.id === id);
    if (!page) throw new Error(`No page ${id}`);
    await check(page);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
