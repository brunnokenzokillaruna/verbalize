/**
 * Offline generator for prepared lesson content: the Grammar Bridge and a bank
 * of practice exercises, written with the app's own generators (on the stronger
 * model chain), then reviewed one by one by the strong model against the
 * lesson spec. Only approved items are stored, in
 * lib/curriculum/content/<lang>/<lessonId>.json; the app then serves them to
 * every learner with no live call. Lessons that do not pass go to
 * lib/curriculum/content/needs-review.json and are NOT loaded.
 *
 * It needs an approved spec (scripts/lesson-specs/generate.ts) for each lesson.
 * It runs one lesson at a time, stops on the first Gemini 429 and stops before
 * the estimated spend passes --max-usd.
 *
 *   npx tsx scripts/lesson-content/generate.ts --ids fr-a1-014,fr-a2-201 [--max-usd 3] [--force]
 *   npx tsx scripts/lesson-content/generate.ts --sample tmp-eval/baseline/sample.json --max-usd 5
 */
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { callStrongJSON, loadEnv, preflightGemini, readJson, STRONG_MODEL, trackGeminiFetch, writeJson, type UsageMap } from '../lesson-eval/common';
import { knownVocabularyFor } from '../lesson-eval/knownVocab';

loadEnv();
// Offline run: every app call goes to the stronger chain, and the app's soft
// daily budgets (sized for one server) must not push it back to Flash-Lite.
process.env.GEMINI_FORCE_TIER = 'critical';
process.env.VERBALIZE_GEMINI_DEV_MODE = 'false';
process.env.GEMINI_DAILY_BUDGET_35 = '100000';
process.env.GEMINI_DAILY_BUDGET_LITE = '100000';
// The generator must write fresh content even when some is already stored.
process.env.LESSON_CONTENT_DISABLED = '1';

// Outside the Next runtime 'use cache' functions throw on cacheLife(); make them plain functions.
const nextCache = createRequire(join(process.cwd(), 'package.json'))('next/cache') as Record<string, unknown>;
nextCache.unstable_cacheLife = () => {};
nextCache.unstable_cacheTag = () => {};

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return undefined;
  const v = process.argv[i + 1];
  return v && !v.startsWith('--') ? v : 'true';
}

const CONTENT_DIR = join(process.cwd(), 'lib', 'curriculum', 'content');
const MAX_BRIDGE_TRIES = 3;
const MAX_EXERCISE_ROUNDS = 3;
const BANK_TARGET = 8;
const BANK_MIN_TYPES = 4;
const TAGS_WITH_GRAMMAR_PHASE = new Set(['GRAM', 'VERB', 'CULT', 'VOC', 'DIAL', 'EXPR']);

/** US$ per 1M tokens (input, output incl. thinking). Override with LESSON_CONTENT_PRICES='{"model":[in,out]}'. */
function prices(): Record<string, [number, number]> {
  const doubled = new Date() >= new Date('2027-01-01T00:00:00Z');
  return {
    'gemini-3.8-flash': doubled ? [1.5, 7.5] : [0.75, 3.75],
    'gemini-3.5-flash-lite': [0.3, 2.5],
    'gemini-2.5-flash-lite': [0.1, 0.4],
    [STRONG_MODEL]: [2.5, 15],
    ...(process.env.LESSON_CONTENT_PRICES ? JSON.parse(process.env.LESSON_CONTENT_PRICES) : {}),
  };
}

function estimateUsd(usage: UsageMap): number {
  const table = prices();
  let usd = 0;
  for (const u of Object.values(usage)) {
    const [pin, pout] = table[u.model] ?? [2.5, 15];
    usd += (u.promptTokens * pin + (u.outputTokens + u.thoughtTokens) * pout) / 1e6;
  }
  return usd;
}

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /\b429\b|spending cap|rate.?limit|resource.?exhausted|quota/i.test(msg);
}

type Problem = { severity: 'blocker' | 'minor'; where: string; problem: string; fix: string };

const SYSTEM_REVIEWER = `Você é um revisor linguístico independente, nativo, extremamente exigente, de francês e de inglês americano, e conhece bem o português do Brasil.
Você revisa material de um app de idiomas para brasileiros ANTES de ele chegar aos alunos. Aponte só problemas REAIS e cite o trecho exato.
Responda APENAS com JSON.`;

function bridgeReviewPrompt(lesson: { id: string; level: string; tag: string; grammarFocus: string }, spec: unknown, screens: unknown): string {
  return `Revise as telas da regra de uma lição (nível ${lesson.level}, tipo ${lesson.tag}, tema "${lesson.grammarFocus}").

FICHA DA LIÇÃO (já revisada; é a referência do que ensinar):
${JSON.stringify(spec, null, 1)}

TELAS QUE O ALUNO VAI VER (na ordem):
${JSON.stringify(screens, null, 1)}

Verifique:
1. Toda frase marcada como correta na língua-alvo é gramatical e natural.
2. Toda tradução PT-BR é fiel (tempo, modo, pessoa, sentido) e soa natural no Brasil.
3. Toda regra, dica, fórmula e explicação é VERDADEIRA e combina com o que as frases mostram (nada de dica genérica que não se aplica).
4. As telas ensinam as formas da ficha que são essenciais, sem contradizer a ficha.
5. A armadilha (se houver): o errado está mesmo errado, o certo está certo, e é um erro real de brasileiro.
6. Quiz (se houver): exatamente UMA opção correta.

severity "blocker" = erro de língua, tradução infiel, regra falsa ou que não se aplica, forma essencial faltando, quiz com 0 ou 2+ respostas certas. "minor" = melhoria opcional.
approved = true só se não houver nenhum blocker.

JSON: { "approved": true|false, "problems": [ { "severity": "blocker"|"minor", "where": "tela/campo", "problem": "o problema, citando o trecho", "fix": "como corrigir" } ] }`;
}

type ExerciseVerdict = { i: number; ok: boolean; problem: string };

function exerciseReviewPrompt(lesson: { level: string; tag: string; grammarFocus: string }, spec: unknown, exercises: unknown[]): string {
  return `Revise estes exercícios de uma lição (nível ${lesson.level}, tipo ${lesson.tag}, tema "${lesson.grammarFocus}").

FICHA DA LIÇÃO (referência):
${JSON.stringify(spec, null, 1)}

EXERCÍCIOS (i = índice):
${JSON.stringify(exercises.map((ex, i) => ({ i, ...(ex as object) })), null, 1)}

Para CADA exercício, ok = true só se TUDO isto vale:
- A resposta marcada como correta está certa, e as variantes aceitas (se houver) também.
- Em escolha/lacuna/correção: só UMA opção é aceitável; nenhuma opção "errada" também serve no contexto.
- Em montar frase: as peças dadas formam a resposta, sem faltar nem sobrar palavra necessária.
- Frases na língua-alvo gramaticais e naturais; português do Brasil natural e fiel.
- O exercício treina o tema da lição (ou o vocabulário dele), no nível ${lesson.level}.
- Não depende de um diálogo ou personagem que o aluno não viu.

JSON: [ { "i": 0, "ok": true|false, "problem": "vazio se ok; senão o problema, citando o trecho" } ]`;
}

/** What the learner sees of an exercise, minus app bookkeeping. */
function stripChain(ex: { type: string; data: Record<string, unknown> }): { type: string; data: Record<string, unknown> } {
  const data = { ...ex.data };
  delete data.linkedExerciseId;
  delete data.chainAnchorPhrase;
  return { type: ex.type, data };
}

function exerciseKey(ex: { type: string; data: Record<string, unknown> }): string {
  const d = ex.data;
  const text = [d.sentence, d.question, d.prompt, d.portuguese_sentence, d.questionPt, d.targetSentence, d.wrongSentence]
    .find((v) => typeof v === 'string') as string | undefined;
  return `${ex.type}|${(text ?? JSON.stringify(d)).toLowerCase().replace(/\s+/g, ' ').trim()}`;
}

async function main() {
  const { getLessonById, getPreviousTopics } = await import('../../lib/curriculum');
  const { getLessonSpec } = await import('../../lib/lessonSpecs');
  const { generateGrammarBridge } = await import('../../app/actions/generateGrammarBridge');
  const { generatePracticeExercises } = await import('../../app/actions/generatePracticeExercises');
  const { buildGrammarSteps } = await import('../../lib/grammarBridge/buildGrammarSteps');
  const { lessonContentSchema } = await import('../../lib/lessonContent/schema');

  const sample = arg('sample');
  const idsArg = arg('ids');
  const ids: string[] = sample ? readJson<string[]>(sample) : idsArg ? idsArg.split(',') : [];
  if (!ids.length) throw new Error('pass --sample <file.json> or --ids a,b,c');
  const force = arg('force') === 'true';
  const maxUsd = Number(arg('max-usd') ?? '3');

  await preflightGemini([STRONG_MODEL, 'gemini-3.8-flash']);
  const usage: UsageMap = {};
  trackGeminiFetch(usage);
  const started = Date.now();
  const needsReviewPath = join(CONTENT_DIR, 'needs-review.json');
  const needsReview: Record<string, { problems: string[] }> = existsSync(needsReviewPath) ? readJson(needsReviewPath) : {};
  const results: Array<{ id: string; status: string; bridgeTries?: number; exercises?: number; usd?: number }> = [];
  let stopReason = '';

  for (const id of ids) {
    const spent = estimateUsd(usage);
    if (spent >= maxUsd) {
      stopReason = `budget: ~US$${spent.toFixed(2)} spent, limit US$${maxUsd}`;
      break;
    }
    const lesson = getLessonById(id);
    const spec = getLessonSpec(id);
    if (!lesson) {
      results.push({ id, status: 'missing-lesson' });
      continue;
    }
    if (!spec) {
      results.push({ id, status: 'no-approved-spec' });
      continue;
    }
    const dir = join(CONTENT_DIR, lesson.language);
    mkdirSync(dir, { recursive: true });
    const path = join(dir, `${id}.json`);
    if (existsSync(path) && !force) {
      results.push({ id, status: 'exists' });
      continue;
    }
    const before = estimateUsd(usage);

    try {
      // Context for the generators: the spec's reviewed sentences, not a learner's dialogue,
      // so nothing stored depends on a scene that a given learner never saw.
      const context = spec.modelSentences.map((s) => s.target).join('\n');
      const problems: string[] = [];

      // 1. Grammar Bridge: write, review against the spec, rewrite with the objections.
      let bridge: Record<string, unknown> | null = null;
      let bridgeTries = 0;
      if (TAGS_WITH_GRAMMAR_PHASE.has(lesson.tag)) {
        let corrections: string[] = [];
        for (let attempt = 1; attempt <= MAX_BRIDGE_TRIES && !bridge; attempt++) {
          bridgeTries = attempt;
          const draft = await generateGrammarBridge({
            dialogue: context,
            grammarFocus: lesson.grammarFocus,
            language: lesson.language,
            tag: lesson.tag,
            lessonRole: lesson.lessonRole,
            level: lesson.level,
            curriculumFocus: lesson.grammarFocus,
            lessonId: id,
            ignorePreparedContent: true,
            reviewerCorrections: corrections,
          });
          if (!draft) {
            corrections = ['a versão anterior não passou nas checagens automáticas; escreva de novo seguindo a ficha'];
            continue;
          }
          const stored = { ...(draft as unknown as Record<string, unknown>) };
          delete stored.dialogueExample;
          const screens = buildGrammarSteps(stored as never, lesson.language, lesson.tag, lesson.grammarFocus, []);
          const review = await callStrongJSON<{ approved: boolean; problems: Problem[] }>(
            bridgeReviewPrompt(lesson, spec, screens),
            SYSTEM_REVIEWER,
            { temperature: 0.1 },
          );
          const blockers = (review.problems ?? []).filter((p) => p.severity === 'blocker');
          if (review.approved && blockers.length === 0) {
            bridge = stored;
          } else {
            corrections = blockers.map((p) => `${p.where}: ${p.problem} → ${p.fix}`);
            console.log(`[content] ${id} bridge try ${attempt}: ${corrections.length} problem(s)`);
          }
        }
        if (!bridge) problems.push(...corrections.map((c) => `regra: ${c}`));
      }

      // 2. Exercise bank: generate rounds of 5, keep only the ones the reviewer approves.
      const known = knownVocabularyFor(lesson.language, lesson.level);
      const bank: Array<{ type: string; data: Record<string, unknown> }> = [];
      const seen = new Set<string>();
      const rejected: string[] = [];
      for (let round = 1; round <= MAX_EXERCISE_ROUNDS; round++) {
        if (bank.length >= BANK_TARGET && new Set(bank.map((e) => e.type)).size >= BANK_MIN_TYPES) break;
        const drafts = await generatePracticeExercises({
          dialogue: context,
          newVocabulary: [],
          verbWord: '',
          grammarFocus: lesson.grammarFocus,
          theme: lesson.theme,
          uiTitle: lesson.uiTitle,
          tag: lesson.tag,
          lessonRole: lesson.lessonRole,
          language: lesson.language,
          level: lesson.level,
          knownVocabulary: known,
          masteredVocabulary: [],
          previousTopics: getPreviousTopics(lesson.language, id),
          grammarBridge: (bridge as never) ?? null,
          lessonId: id,
          maxAttempts: 1,
          ignorePreparedContent: true,
        });
        const fresh = (drafts ?? [])
          .map((ex) => stripChain(ex as unknown as { type: string; data: Record<string, unknown> }))
          .filter((ex) => {
            const key = exerciseKey(ex);
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
        if (!fresh.length) continue;
        const verdicts = await callStrongJSON<ExerciseVerdict[]>(
          exerciseReviewPrompt(lesson, spec, fresh),
          SYSTEM_REVIEWER,
          { temperature: 0.1 },
        );
        fresh.forEach((ex, i) => {
          const v = Array.isArray(verdicts) ? verdicts.find((x) => x.i === i) : undefined;
          if (v?.ok) bank.push(ex);
          else rejected.push(`${ex.type}: ${v?.problem || 'sem veredito do revisor'}`);
        });
        console.log(`[content] ${id} exercises round ${round}: ${bank.length} approved, ${rejected.length} rejected`);
      }
      if (bank.length < 5) problems.push(`exercícios: só ${bank.length} aprovados (mínimo 5). Rejeitados: ${rejected.join(' | ')}`);

      const usd = estimateUsd(usage) - before;
      if (problems.length) {
        needsReview[id] = { problems };
        writeJson(join(dir, `${id}.needs-review.json`), { bridge, exercises: bank, problems, rejected });
        console.log(`[content] ${id} → needs-review (~US$${usd.toFixed(2)})`);
        results.push({ id, status: 'needs-review', bridgeTries, exercises: bank.length, usd });
        continue;
      }

      const content = lessonContentSchema.parse({
        lessonId: id,
        language: lesson.language,
        level: lesson.level,
        reviewedBy: STRONG_MODEL,
        reviewedAt: new Date().toISOString(),
        grammarBridge: bridge,
        exercises: bank,
      });
      writeJson(path, content);
      delete needsReview[id];
      rmSync(join(dir, `${id}.needs-review.json`), { force: true });
      console.log(`[content] ${id} approved: bridge on try ${bridgeTries || '-'}, ${bank.length} exercises (~US$${usd.toFixed(2)})`);
      results.push({ id, status: 'approved', bridgeTries, exercises: bank.length, usd });
    } catch (err) {
      if (isQuotaError(err)) {
        stopReason = `Gemini 429 / spending cap on ${id}: ${err instanceof Error ? err.message : err}`;
        results.push({ id, status: 'stopped-429' });
        break;
      }
      console.error(`[content] ${id} failed:`, err);
      results.push({ id, status: 'error' });
    }
  }

  writeJson(needsReviewPath, needsReview);
  writeRegistry();
  const summary = {
    seconds: Math.round((Date.now() - started) / 1000),
    estimatedUsd: Number(estimateUsd(usage).toFixed(2)),
    stopReason: stopReason || null,
    results,
    usage,
  };
  mkdirSync(join(process.cwd(), 'tmp-eval'), { recursive: true });
  writeJson(join(process.cwd(), 'tmp-eval', `content-${Date.now()}.json`), summary);
  console.log(JSON.stringify(summary, null, 1));
  if (stopReason) process.exitCode = 4;
}

/** Static imports of every approved content file, so the server bundle can load them. */
function writeRegistry(): void {
  const lines: string[] = ['// GENERATED by scripts/lesson-content/generate.ts — do not edit by hand.', '/* eslint-disable */'];
  const entries: string[] = [];
  for (const lang of ['fr', 'en']) {
    const dir = join(CONTENT_DIR, lang);
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.json') && !f.endsWith('.needs-review.json')).sort()) {
      const id = file.replace(/\.json$/, '');
      const ident = `content_${id.replace(/[^a-zA-Z0-9]/g, '_')}`;
      lines.push(`import ${ident} from './${lang}/${file}';`);
      entries.push(`  '${id}': ${ident},`);
    }
  }
  lines.push('', 'export const LESSON_CONTENT_DATA: Record<string, unknown> = {', ...entries, '};', '');
  writeFileSync(join(CONTENT_DIR, 'registry.ts'), lines.join('\n'), 'utf8');
}

main()
  .then(() => process.exit(process.exitCode ?? 0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
