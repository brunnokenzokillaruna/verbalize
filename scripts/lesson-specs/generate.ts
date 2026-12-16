/**
 * Offline generator for lesson specs ("fichas"). Strong model writes the spec,
 * the same strong model reviews it with an independent prompt, deterministic
 * checks run on top, and failures are regenerated (max 3 tries). Specs that
 * still fail go to lib/curriculum/specs/needs-review.json and are NOT loaded.
 *
 *   npx tsx scripts/lesson-specs/generate.ts --sample tmp-eval/baseline/sample.json [--force] [--concurrency 3]
 *   npx tsx scripts/lesson-specs/generate.ts --ids fr-a1-014,en-b1-236
 */
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { LessonDefinition } from '../../types';
import { callStrongJSON, loadEnv, pool, preflightGemini, readJson, STRONG_MODEL, trackGeminiFetch, writeJson, type UsageMap } from '../lesson-eval/common';

loadEnv();

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return undefined;
  const v = process.argv[i + 1];
  return v && !v.startsWith('--') ? v : 'true';
}

const SPECS_DIR = join(process.cwd(), 'lib', 'curriculum', 'specs');
const MAX_TRIES = 3;

const LANG = { fr: 'francês', en: 'inglês americano' } as const;

const SYSTEM_WRITER = `Você é um professor experiente e muito rigoroso de ${'francês e inglês americano'} para brasileiros, e autor de material didático.
Você escreve a FICHA de uma lição: o que ela deve ensinar, com frases-modelo 100% corretas e traduções PT-BR fiéis (mesmo tempo, modo e sentido).
Responda APENAS com JSON.`;

const SYSTEM_REVIEWER = `Você é um revisor linguístico independente, nativo, extremamente exigente, de francês e de inglês americano, e conhece bem o português do Brasil.
Você revisa a ficha de uma lição escrita por outra pessoa. Aponte só problemas REAIS e cite o trecho exato.
Responda APENAS com JSON.`;

function tagGuide(tag: string): string {
  switch (tag) {
    case 'GRAM':
      return 'Lição de GRAMÁTICA: forms = as construções/usos que o tema exige no nível (todas as que o título nomeia e as essenciais que ele implica).';
    case 'VERB':
      return 'Lição de VERBO/CONJUGAÇÃO: forms = os tempos/pessoas/usos do verbo ou da construção do tema (com as formas reais conjugadas no pattern).';
    case 'VOC':
      return 'Lição de VOCABULÁRIO: forms = as palavras/expressões do tema (cada uma com quando usar e o equivalente PT); mainContrast = a diferença de uso entre elas.';
    case 'EXPR':
      return 'Lição de EXPRESSÕES: forms = as expressões fixas do tema, com sentido real e registro.';
    case 'DIAL':
    case 'MISS':
      return 'Lição de CONVERSA/MISSÃO: forms = as estruturas e frases funcionais que o aluno precisa produzir nesse tema/situação.';
    case 'CULT':
      return 'Lição CULTURAL: forms = as estruturas/expressões que o tema cultural pede, com o contexto de uso.';
    default:
      return 'forms = o que o tema pede.';
  }
}

function neighbours(all: LessonDefinition[], lesson: LessonDefinition): { before: string[]; after: string[] } {
  const same = all.filter((l) => l.language === lesson.language);
  const i = same.findIndex((l) => l.id === lesson.id);
  return {
    before: same.slice(Math.max(0, i - 6), i).map((l) => `${l.id} (${l.tag}): ${l.grammarFocus}`),
    after: same.slice(i + 1, i + 7).map((l) => `${l.id} (${l.tag}): ${l.grammarFocus}`),
  };
}

/** Standard register for model sentences — unless the lesson is about informal speech. */
function registerRule(lesson: LessonDefinition): string {
  const informal = /informal|argot|g[ií]ria|verlan|registro (falado|oral)|fala do dia a dia|fran[cç]ais parl[eé]/i.test(lesson.grammarFocus);
  if (lesson.language === 'en') return 'inglês americano';
  return informal
    ? 'registro informal autêntico é o TEMA desta lição: a queda do "ne" e as gírias são corretas aqui; marque em note quando a frase é só oral'
    : 'registro padrão, negação com "ne"';
}

function writerPrompt(lesson: LessonDefinition, all: LessonDefinition[], feedback: string[]): string {
  const n = neighbours(all, lesson);
  return `Escreva a ficha desta lição de ${LANG[lesson.language]} para brasileiros.

LIÇÃO
- id: ${lesson.id}
- nível: ${lesson.level} (CEFR)
- tipo: ${lesson.tag}
- título na tela: ${lesson.uiTitle ?? '-'}
- tema do currículo: "${lesson.grammarFocus}"
- cenário: ${lesson.theme}
- papel pedagógico: ${lesson.lessonRole ?? '-'}
${tagGuide(lesson.tag)}

Lições vizinhas (o que vem ANTES já foi visto; o que vem DEPOIS é de outra lição — use para decidir outOfScope):
ANTES: ${n.before.join(' | ') || '-'}
DEPOIS: ${n.after.join(' | ') || '-'}

Regras:
- Ensine o que o tema exige NESTE nível, de forma completa mas sem invadir o que é de outra lição. Se o título é genérico (ex: "Estruturas Concessivas Avançadas"), escolha as formas essenciais desse tema para o nível e diga o contraste principal.
- Todas as frases ${lesson.language === 'fr' ? 'em francês' : 'em inglês'} marcadas como corretas são 100% corretas e naturais, ${registerRule(lesson)}.${lesson.language === 'en' ? ' Inglês AMERICANO (ortografia e vocabulário dos EUA).' : ''}
- Toda tradução PT-BR é fiel: mesmo tempo, modo, pessoa e sentido; português do Brasil natural (sem "tu" conjugado à portuguesa, sem "a gente estávamos").
- brazilianTraps: erros que brasileiros cometem DE VERDADE neste tema (calques do português). wrong e right são um par mínimo: a mesma frase, mudando só o ponto ensinado.
- modelSentences: 10 a 14 frases variadas, cobrindo TODAS as forms (o campo form usa exatamente o name de uma form), vocabulário do nível ${lesson.level}, ligadas ao cenário quando der.
- visualHint: "timeline" se o tema é sobre tempo/ordem dos fatos; "decision" se o aluno precisa escolher entre 2+ formas; "table" se é paradigma de conjugação/lista; null se nada disso ajuda.
- Textos explicativos em PT-BR simples, frases curtas.

JSON:
{
  "lessonId": "${lesson.id}",
  "language": "${lesson.language}",
  "level": "${lesson.level}",
  "focusSummary": "1-2 frases PT-BR: o que o aluno sai sabendo fazer",
  "forms": [ { "name": "nome curto da forma, com a palavra-chave na língua-alvo (ex: 'même si + indicatif')", "whenToUse": "quando usar, PT-BR", "pattern": "[peça] + [peça] com as peças reais", "ptEquivalent": "como se diz em PT e onde difere", "example": { "target": "frase", "pt": "tradução fiel" } } ],
  "mainContrast": "a escolha que o aluno precisa aprender a fazer, PT-BR",
  "brazilianTraps": [ { "wrong": "frase errada típica", "right": "a mesma frase corrigida", "ptThought": "a frase em PT que leva ao erro", "why": "por que está errado, PT-BR" } ],
  "modelSentences": [ { "target": "frase", "pt": "tradução fiel", "form": "name de uma form", "note": "opcional" } ],
  "outOfScope": ["o que NÃO ensinar aqui"],
  "visualHint": "timeline" | "decision" | "table" | null
}${feedback.length ? `

A VERSÃO ANTERIOR FOI REPROVADA. Corrija TODOS estes problemas:
${feedback.map((f) => `- ${f}`).join('\n')}` : ''}`;
}

type Review = { approved: boolean; problems: Array<{ severity: 'blocker' | 'minor'; where: string; problem: string; fix: string }> };

function reviewerPrompt(lesson: LessonDefinition, spec: unknown): string {
  return `Revise esta ficha de lição de ${LANG[lesson.language]} para brasileiros (nível ${lesson.level}, tipo ${lesson.tag}, tema do currículo "${lesson.grammarFocus}").

FICHA:
${JSON.stringify(spec, null, 1)}

Verifique, item por item:
1. Cada frase marcada como correta (forms[].example.target, brazilianTraps[].right, modelSentences[].target) é gramatical e natural (${registerRule(lesson)}).
2. Cada tradução PT-BR é fiel (tempo, modo, pessoa, sentido) e soa natural no Brasil.
3. As regras (whenToUse, pattern, ptEquivalent, why, mainContrast) são verdadeiras — nada de regra inventada ou "igual ao português" quando não é.
4. As forms cobrem o que o tema "${lesson.grammarFocus}" exige no nível ${lesson.level}, sem faltar o essencial e sem invadir outro tema.
5. brazilianTraps: erro real de brasileiro; wrong está mesmo errado; wrong/right são par mínimo.
6. Cada modelSentence mostra mesmo a form indicada.

severity "blocker" = erro de língua, tradução infiel, regra falsa, forma essencial faltando, armadilha errada. "minor" = melhoria opcional.
approved = true só se não houver nenhum blocker.

JSON: { "approved": true|false, "problems": [ { "severity": "blocker"|"minor", "where": "campo", "problem": "o problema, citando o trecho", "fix": "como corrigir" } ] }`;
}

async function main() {
  const { FRENCH_LESSONS, ENGLISH_LESSONS } = await import('../../lib/curriculum');
  const { lessonSpecSchema } = await import('../../lib/lessonSpecs/schema');
  const { collectSpecIssues, isInformalRegisterFocus } = await import('../../lib/lessonSpecs/checks');
  const all = [...FRENCH_LESSONS, ...ENGLISH_LESSONS];

  const sample = arg('sample');
  const idsArg = arg('ids');
  const ids: string[] = sample ? readJson<string[]>(sample) : idsArg ? idsArg.split(',') : [];
  if (!ids.length) throw new Error('pass --sample <file.json> or --ids a,b,c');
  const force = arg('force') === 'true';
  const concurrency = Number(arg('concurrency') ?? '3');

  await preflightGemini([STRONG_MODEL]);
  const usage: UsageMap = {};
  trackGeminiFetch(usage);
  const started = Date.now();
  const needsReviewPath = join(SPECS_DIR, 'needs-review.json');
  const needsReview: Record<string, { tries: number; problems: string[] }> = existsSync(needsReviewPath)
    ? readJson(needsReviewPath)
    : {};

  const results = await pool(ids, concurrency, async (id) => {
    const lesson = all.find((l) => l.id === id);
    if (!lesson) return { id, status: 'missing' as const, tries: 0 };
    const dir = join(SPECS_DIR, lesson.language);
    mkdirSync(dir, { recursive: true });
    const path = join(dir, `${id}.json`);
    if (existsSync(path) && !force) return { id, status: 'exists' as const, tries: 0 };

    let feedback: string[] = [];
    let last: unknown = null;
    for (let attempt = 1; attempt <= MAX_TRIES; attempt++) {
      let raw: unknown;
      try {
        raw = await callStrongJSON<unknown>(writerPrompt(lesson, all, feedback), SYSTEM_WRITER, { temperature: 0.3 });
      } catch (e) {
        feedback = [`a resposta não veio em JSON válido (${e instanceof Error ? e.message : e})`];
        continue;
      }
      const parsed = lessonSpecSchema.safeParse({ ...(raw as object), lessonId: id, language: lesson.language, level: lesson.level });
      if (!parsed.success) {
        feedback = parsed.error.issues.map((i) => `formato: ${i.path.join('.')} ${i.message}`);
        last = raw;
        continue;
      }
      const spec = parsed.data;
      last = spec;
      const local = collectSpecIssues(spec, { informalRegister: isInformalRegisterFocus(lesson.grammarFocus) }).map((i) => `${i.where}: ${i.problem}`);
      let review: Review;
      try {
        review = await callStrongJSON<Review>(reviewerPrompt(lesson, spec), SYSTEM_REVIEWER, { temperature: 0.1 });
      } catch (e) {
        review = { approved: false, problems: [{ severity: 'blocker', where: '-', problem: `revisor falhou: ${e}`, fix: 'tentar de novo' }] };
      }
      const blockers = (review.problems ?? []).filter((p) => p.severity === 'blocker').map((p) => `${p.where}: ${p.problem} → ${p.fix}`);
      const problems = [...local, ...blockers];
      if (!problems.length) {
        writeJson(path, spec);
        delete needsReview[id];
        rmSync(join(dir, `${id}.needs-review.json`), { force: true });
        console.log(`[spec] ${id} approved on try ${attempt}`);
        return { id, status: 'approved' as const, tries: attempt };
      }
      console.log(`[spec] ${id} try ${attempt}: ${problems.length} problem(s)`);
      feedback = problems;
    }
    needsReview[id] = { tries: MAX_TRIES, problems: feedback };
    writeJson(join(dir, `${id}.needs-review.json`), { spec: last, problems: feedback });
    console.log(`[spec] ${id} → needs-review`);
    return { id, status: 'needs-review' as const, tries: MAX_TRIES };
  });

  writeJson(needsReviewPath, needsReview);
  writeRegistry();
  const summary = {
    model: STRONG_MODEL,
    seconds: Math.round((Date.now() - started) / 1000),
    results,
    usage,
  };
  mkdirSync(join(process.cwd(), 'tmp-eval'), { recursive: true });
  writeJson(join(process.cwd(), 'tmp-eval', `specs-${Date.now()}.json`), summary);
  console.log(JSON.stringify({ seconds: summary.seconds, approved: results.filter((r) => r.status === 'approved').length, needsReview: results.filter((r) => r.status === 'needs-review').map((r) => r.id), usage }, null, 1));
}

/** Static imports of every approved spec, so the server bundle can load them. */
function writeRegistry(): void {
  const lines: string[] = [
    '// GENERATED by scripts/lesson-specs/generate.ts — do not edit by hand.',
    '/* eslint-disable */',
  ];
  const entries: string[] = [];
  for (const lang of ['fr', 'en']) {
    const dir = join(SPECS_DIR, lang);
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.json') && !f.endsWith('.needs-review.json')).sort()) {
      const id = file.replace(/\.json$/, '');
      const ident = `spec_${id.replace(/[^a-zA-Z0-9]/g, '_')}`;
      lines.push(`import ${ident} from './${lang}/${file}';`);
      entries.push(`  '${id}': ${ident},`);
    }
  }
  lines.push('', 'export const LESSON_SPEC_DATA: Record<string, unknown> = {', ...entries, '};', '');
  writeFileSync(join(SPECS_DIR, 'registry.ts'), lines.join('\n'), 'utf8');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
