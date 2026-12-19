/**
 * Lesson evaluation battery: samples lessons, generates each one with the app's
 * real pipeline (one process per lesson), grades it with the strong model and
 * writes tmp-eval/<name>/report.md + report.json.
 *
 *   npx tsx scripts/lesson-eval/run.ts --name baseline [--n 20] [--seed 7] [--sample tmp-eval/baseline/sample.json]
 *                                      [--concurrency 3] [--judge-only]
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { LessonDefinition, ProficiencyLevel } from '../../types';
import { judgeLesson, type Judgement } from './judge';
import {
  loadEnv,
  mergeUsage,
  estimateUsd,
  pool,
  preflightGemini,
  readJson,
  seededRandom,
  STRONG_MODEL,
  trackGeminiFetch,
  writeJson,
  type UsageMap,
} from './common';

loadEnv();

function arg(name: string, fallback?: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return fallback;
  const v = process.argv[i + 1];
  return v && !v.startsWith('--') ? v : 'true';
}

const NAME = arg('name', `run-${Date.now()}`)!;
const N = Number(arg('n', '20'));
const SEED = Number(arg('seed', '7'));
const CONCURRENCY = Number(arg('concurrency', '3'));
const JUDGE_ONLY = arg('judge-only') === 'true';
/** Regenerate (and re-judge) only these lessons; the others keep their artifacts and grades. */
const ONLY = arg('only')?.split(',');
/** Hard spend limit (US$, estimated from tokens): lessons run one at a time, generate then grade, and the run stops before passing it. */
const MAX_USD = arg('max-usd') ? Number(arg('max-usd')) : undefined;
/** Expected cost of one more lesson (generation + grading), used to stop before the limit. */
const NEXT_LESSON_USD = Number(arg('lesson-usd') ?? '0.16');
if (arg('no-specs') === 'true') process.env.LESSON_SPECS_DISABLED = '1';
const OUT = join(process.cwd(), 'tmp-eval', NAME);
mkdirSync(OUT, { recursive: true });

const LEVELS: ProficiencyLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
const PRIORITY_TAGS = ['GRAM', 'VERB', 'DIAL'];
const OTHER_TAGS = ['VOC', 'MISS', 'EXPR', 'CULT'];

/** Stratified by level; per level ~3 French + 1 English, mostly GRAM/VERB/DIAL. */
function sampleLessons(all: LessonDefinition[], n: number, seed: number): string[] {
  const rnd = seededRandom(seed);
  const pick = <T>(xs: T[]): T | undefined => (xs.length ? xs[Math.floor(rnd() * xs.length)] : undefined);
  const chosen: string[] = [];
  const perLevel = Math.max(1, Math.round(n / LEVELS.length));
  for (const level of LEVELS) {
    const slots: Array<{ language: 'fr' | 'en'; tags: string[] }> = [];
    for (let k = 0; k < perLevel; k++) {
      const language = k === perLevel - 1 ? 'en' : 'fr';
      const tags = k === perLevel - 2 ? OTHER_TAGS : PRIORITY_TAGS;
      slots.push({ language, tags });
    }
    for (const slot of slots) {
      const tag = pick(slot.tags)!;
      const pool = all.filter(
        (l) => l.level === level && l.language === slot.language && l.tag === tag && !chosen.includes(l.id),
      );
      const fallback = all.filter(
        (l) => l.level === level && l.language === slot.language && PRIORITY_TAGS.includes(l.tag) && !chosen.includes(l.id),
      );
      const lesson = pick(pool) ?? pick(fallback);
      if (lesson) chosen.push(lesson.id);
    }
  }
  return chosen.slice(0, n);
}

function runChild(lessonId: string, dir: string): Promise<number> {
  return new Promise((resolve) => {
    const child = spawn('npx', ['tsx', join('scripts', 'lesson-eval', 'generateOne.ts'), lessonId, JSON.stringify(dir)], {
      shell: true,
      cwd: process.cwd(),
      env: process.env,
      stdio: ['ignore', 'ignore', 'ignore'],
    });
    const timer = setTimeout(() => child.kill(), 15 * 60 * 1000);
    child.on('exit', (code) => {
      clearTimeout(timer);
      resolve(code ?? 1);
    });
  });
}

type Row = {
  id: string;
  level: string;
  tag: string;
  language: string;
  focus: string;
  hasBridge: boolean;
  exerciseCount: number;
  judgement: Judgement | null;
  judgeError?: string;
  fatal?: string;
  warnings: string[];
  localIssues: Array<{ field: string; severity: string; problem: string }>;
  seconds: number;
  usage: UsageMap;
};

const pct = (a: number, b: number) => (b === 0 ? '—' : `${Math.round((100 * a) / b)}%`);

async function main() {
  const { FRENCH_LESSONS, ENGLISH_LESSONS } = await import('../../lib/curriculum');
  const all = [...FRENCH_LESSONS, ...ENGLISH_LESSONS];
  const samplePath = arg('sample');
  const ids: string[] = samplePath ? readJson<string[]>(samplePath) : sampleLessons(all, N, SEED);
  writeJson(join(OUT, 'sample.json'), ids);
  console.log(`[eval] ${NAME}: ${ids.length} lessons → ${OUT}`);
  if (arg('dry') === 'true') {
    for (const id of ids) {
      const l = all.find((x) => x.id === id)!;
      console.log(`  ${id} ${l.level} ${l.tag} — ${l.grammarFocus}`);
    }
    return;
  }

  await preflightGemini(JUDGE_ONLY ? [STRONG_MODEL] : ['gemini-3.5-flash-lite', STRONG_MODEL]);
  const started = Date.now();
  const judgeUsage: UsageMap = {};
  trackGeminiFetch(judgeUsage);

  if (!JUDGE_ONLY && MAX_USD === undefined) {
    let rateLimited = false;
    await pool(ONLY ? ids.filter((id) => ONLY.includes(id)) : ids, CONCURRENCY, async (id, i) => {
      if (rateLimited) return;
      const dir = join(OUT, 'lessons', id);
      mkdirSync(dir, { recursive: true });
      const t = Date.now();
      const code = await runChild(id, dir);
      console.log(`[eval] ${i + 1}/${ids.length} ${id} generated (exit ${code}, ${Math.round((Date.now() - t) / 1000)}s)`);
      // A spending-cap 429 means every later lesson fails too: stop generating, keep what we have.
      const logPath = join(dir, 'log.txt');
      if (existsSync(logPath) && /spending cap|RESOURCE_EXHAUSTED/.test(readFileSync(logPath, 'utf8'))) {
        rateLimited = true;
        console.log('[eval] Gemini rate-limited (429) — stopping generation; already generated lessons are still graded.');
      }
    });
    if (rateLimited) console.log('[eval] WARNING: run stopped early because of a 429.');
  }
  const generationSeconds = Math.round((Date.now() - started) / 1000);

  let judgeBlocked = false;
  const buildRow = async (id: string): Promise<Row> => {
    const dir = join(OUT, 'lessons', id);
    const path = join(dir, 'artifacts.json');
    const lesson = all.find((l) => l.id === id)!;
    const base: Row = {
      id,
      level: lesson.level,
      tag: lesson.tag,
      language: lesson.language,
      focus: lesson.grammarFocus,
      hasBridge: false,
      exerciseCount: 0,
      judgement: null,
      warnings: [],
      localIssues: [],
      seconds: 0,
      usage: {},
    };
    if (!existsSync(path)) return { ...base, fatal: 'no artifacts' };
    const a = readJson<Record<string, unknown>>(path);
    const row: Row = {
      ...base,
      hasBridge: Boolean(a.bridge),
      exerciseCount: Array.isArray(a.exercises) ? a.exercises.length : 0,
      warnings: [
        ...(a.timedOut ? [`TIMEOUT in ${a.timedOut}`] : []),
        ...((a.log as string[]) ?? []).filter((l) => /Dropped|failed|FAILED|Salvaged|Exhausted|partial/i.test(l)),
      ],
      localIssues: (a.localIssues as Row['localIssues']) ?? [],
      seconds: Math.round((((a.timings as Record<string, number>) ?? {}).total ?? 0) / 1000),
      usage: (a.usage as UsageMap) ?? {},
      fatal: a.fatal as string | undefined,
    };
    if (!a.hook) return { ...row, fatal: row.fatal ?? 'hook failed' };
    const judgedPath = join(dir, 'judgement.json');
    if (ONLY && !ONLY.includes(id) && existsSync(judgedPath)) return { ...row, judgement: readJson<Judgement>(judgedPath) };
    if (judgeBlocked) return { ...row, judgeError: 'skipped: Gemini rate-limited' };
    try {
      const judgement = await judgeLesson(a);
      writeJson(judgedPath, judgement);
      return { ...row, judgement };
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      if (/\b429\b|spending cap/.test(message)) judgeBlocked = true;
      return { ...row, judgeError: message };
    }
  };

  // Budgeted mode: one lesson at a time, generate then grade, stop before the limit.
  const budgetRows: Row[] = [];
  const spentSoFar = () => {
    const u: UsageMap = {};
    budgetRows.forEach((row) => mergeUsage(u, row.usage));
    mergeUsage(u, judgeUsage);
    return estimateUsd(u);
  };
  if (MAX_USD !== undefined) {
    console.log(`[eval] budget mode: max US${MAX_USD}`);
    const toRun = ONLY ? ids.filter((id) => ONLY.includes(id)) : ids;
    let stop: string | undefined;
    for (const id of ids) {
      if (!toRun.includes(id)) {
        budgetRows.push(await buildRow(id));
        continue;
      }
      if (!stop && spentSoFar() + NEXT_LESSON_USD > MAX_USD) {
        stop = `budget: ~US${spentSoFar().toFixed(2)} spent, one more lesson would pass US${MAX_USD}`;
        console.log(`[eval] ${stop} — stopping.`);
      }
      if (stop) {
        const lesson = all.find((l) => l.id === id)!;
        budgetRows.push({
          id, level: lesson.level, tag: lesson.tag, language: lesson.language, focus: lesson.grammarFocus,
          hasBridge: false, exerciseCount: 0, judgement: null, warnings: [], localIssues: [], seconds: 0, usage: {},
          fatal: `not run (${stop})`,
        });
        continue;
      }
      const dir = join(OUT, 'lessons', id);
      mkdirSync(dir, { recursive: true });
      const t = Date.now();
      const code = JUDGE_ONLY ? 0 : await runChild(id, dir);
      const row = await buildRow(id);
      budgetRows.push(row);
      console.log(`[eval] ${id} done (exit ${code}, ${Math.round((Date.now() - t) / 1000)}s, score ${row.judgement?.score ?? '—'}, ~US${spentSoFar().toFixed(2)} spent)`);
      const logPath = join(dir, 'log.txt');
      if (judgeBlocked || (existsSync(logPath) && /spending cap|RESOURCE_EXHAUSTED/.test(readFileSync(logPath, 'utf8')))) {
        stop = 'Gemini rate-limited (429)';
        console.log('[eval] Gemini rate-limited (429) — stopping.');
      }
    }
  }
  const rows: Row[] = MAX_USD === undefined ? await pool(ids, CONCURRENCY, buildRow) : budgetRows;

  const appUsage: UsageMap = {};
  rows.forEach((r) => mergeUsage(appUsage, r.usage));
  const judged = rows.filter((r) => r.judgement);
  const bridged = judged.filter((r) => r.hasBridge);
  const ex = judged.flatMap((r) => r.judgement!.exercises ?? []);
  const trapRows = bridged.filter((r) => r.judgement!.trap?.applicable);
  const visualRows = bridged.filter((r) => r.judgement!.visual?.needed);

  const clean = (r: Row) => {
    const j = r.judgement!;
    return (
      j.rule.correct &&
      j.complete.ok &&
      j.translations.ok &&
      j.portuguese.ok &&
      (!j.trap.applicable || (j.trap.real && j.trap.minimalPair)) &&
      (!j.visual.needed || (j.visual.present && j.visual.correct)) &&
      (j.exercises ?? []).every((e) => e.correct && e.singleAnswer) &&
      r.exerciseCount >= 5
    );
  };

  const rates = {
    lessons: rows.length,
    judged: judged.length,
    failedToGenerate: rows.filter((r) => r.fatal).length,
    ruleCorrect: { ok: bridged.filter((r) => r.judgement!.rule.correct).length, of: bridged.length },
    ruleComplete: { ok: judged.filter((r) => r.judgement!.complete.ok).length, of: judged.length },
    translationsFaithful: { ok: judged.filter((r) => r.judgement!.translations.ok).length, of: judged.length },
    trapRealMinimalPair: {
      ok: trapRows.filter((r) => r.judgement!.trap.real && r.judgement!.trap.minimalPair).length,
      of: trapRows.length,
    },
    visualWhenNeeded: {
      ok: visualRows.filter((r) => r.judgement!.visual.present && r.judgement!.visual.correct).length,
      of: visualRows.length,
    },
    exercisesCorrectSingleAnswer: { ok: ex.filter((e) => e.correct && e.singleAnswer).length, of: ex.length },
    exercisesTrainFocus: { ok: ex.filter((e) => e.trainsFocus).length, of: ex.length },
    fullExerciseSet: { ok: judged.filter((r) => r.exerciseCount >= 5).length, of: judged.length },
    portugueseNatural: { ok: judged.filter((r) => r.judgement!.portuguese.ok).length, of: judged.length },
    cleanLessons: { ok: judged.filter(clean).length, of: judged.length },
    meanScore: judged.length ? +(judged.reduce((s, r) => s + (r.judgement!.score ?? 0), 0) / judged.length).toFixed(2) : 0,
  };

  const totalSeconds = Math.round((Date.now() - started) / 1000);
  const report = {
    name: NAME,
    date: new Date().toISOString(),
    judgeModel: STRONG_MODEL,
    generationSeconds,
    totalSeconds,
    appUsage,
    judgeUsage,
    estimatedUsd: +estimateUsd((() => { const u: UsageMap = {}; mergeUsage(u, appUsage); mergeUsage(u, judgeUsage); return u; })()).toFixed(2),
    rates,
    rows,
  };
  writeJson(join(OUT, 'report.json'), report);

  const line = (k: string, v: { ok: number; of: number }) => `| ${k} | ${v.ok}/${v.of} | ${pct(v.ok, v.of)} |`;
  const md: string[] = [
    `# Bateria de lições — ${NAME}`,
    '',
    `Data: ${report.date} · Avaliador: ${STRONG_MODEL} · Lições: ${rows.length} (avaliadas ${judged.length}, falharam ao gerar ${rates.failedToGenerate})`,
    `Tempo: geração ${generationSeconds}s · total ${totalSeconds}s · custo estimado ~US${report.estimatedUsd}`,
    '',
    '## Taxas por critério',
    '',
    '| Critério | Passou | Taxa |',
    '|---|---|---|',
    line('Regra correta (lições com regra)', rates.ruleCorrect),
    line('Regra completa para o tema/nível', rates.ruleComplete),
    line('Traduções fiéis', rates.translationsFaithful),
    line('Armadilha real + par mínimo', rates.trapRealMinimalPair),
    line('Visual presente e certo quando ajuda', rates.visualWhenNeeded),
    line('Exercícios certos e com resposta única', rates.exercisesCorrectSingleAnswer),
    line('Exercícios que treinam o tema', rates.exercisesTrainFocus),
    line('Lições com 5 exercícios', rates.fullExerciseSet),
    line('Português natural', rates.portugueseNatural),
    line('**Lições 100% limpas**', rates.cleanLessons),
    `| Nota média (0–10) | ${rates.meanScore} | |`,
    '',
    '## Por lição',
    '',
    '| Lição | Nível | Tag | Nota | Regra | Completa | Trad. | Armadilha | Visual | Exerc. certos | No tema | PT | Descartes/avisos | s |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|',
    ...rows.map((r) => {
      const j = r.judgement;
      if (!j) return `| ${r.id} | ${r.level} | ${r.tag} | — | ${r.fatal ?? r.judgeError ?? 'erro'} | | | | | | | | ${r.warnings.length} | ${r.seconds} |`;
      const yn = (b: boolean) => (b ? '✓' : '✗');
      const exOk = (j.exercises ?? []).filter((e) => e.correct && e.singleAnswer).length;
      const exFocus = (j.exercises ?? []).filter((e) => e.trainsFocus).length;
      return `| ${r.id} | ${r.level} | ${r.tag} | ${j.score} | ${r.hasBridge ? yn(j.rule.correct) : '—'} | ${yn(j.complete.ok)} | ${yn(j.translations.ok)} | ${j.trap.applicable ? yn(j.trap.real && j.trap.minimalPair) : '—'} | ${j.visual.needed ? yn(j.visual.present && j.visual.correct) : '—'} | ${exOk}/${r.exerciseCount} | ${exFocus}/${r.exerciseCount} | ${yn(j.portuguese.ok)} | ${r.warnings.length} | ${r.seconds} |`;
    }),
    '',
    '## Erros reais apontados',
    '',
    ...rows.flatMap((r) => {
      const j = r.judgement;
      if (!j) return [];
      const items = [
        ...j.rule.errors.map((e) => `regra: ${e}`),
        ...j.complete.missing.map((e) => `incompleta: ${e}`),
        ...j.translations.errors.map((e) => `tradução: ${e}`),
        ...(j.trap.applicable && !(j.trap.real && j.trap.minimalPair) ? [`armadilha: ${j.trap.notes}`] : []),
        ...(j.visual.needed && !(j.visual.present && j.visual.correct) ? [`visual: ${j.visual.notes}`] : []),
        ...(j.exercises ?? []).filter((e) => !(e.correct && e.singleAnswer) || !e.trainsFocus).map((e) => `exercício ${e.i} (${e.type}): ${e.problem || 'fora do tema'}`),
        ...j.portuguese.errors.map((e) => `português: ${e}`),
      ];
      if (!items.length) return [];
      return [`### ${r.id} — ${r.focus} (${r.level} ${r.tag}) — nota ${j.score}`, `Pior: ${j.worst}`, ...items.map((s) => `- ${s}`), ''];
    }),
    '## Chamadas e tokens',
    '',
    '| Quem | Modelo | Chamadas | Tokens entrada | Tokens saída | Tokens de raciocínio |',
    '|---|---|---|---|---|---|',
    ...Object.values(appUsage).map((u) => `| app | ${u.model} | ${u.calls} | ${u.promptTokens} | ${u.outputTokens} | ${u.thoughtTokens} |`),
    ...Object.values(judgeUsage).map((u) => `| avaliador | ${u.model} | ${u.calls} | ${u.promptTokens} | ${u.outputTokens} | ${u.thoughtTokens} |`),
    '',
  ];
  writeFileSync(join(OUT, 'report.md'), md.join('\n'), 'utf8');
  console.log(`[eval] done in ${totalSeconds}s — clean ${rates.cleanLessons.ok}/${rates.cleanLessons.of}, mean score ${rates.meanScore}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
