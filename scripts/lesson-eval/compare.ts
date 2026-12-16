/**
 * Before × after table from two battery runs.
 *   npx tsx scripts/lesson-eval/compare.ts tmp-eval/baseline tmp-eval/with-specs
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readJson } from './common';

type Rate = { ok: number; of: number };
type Report = {
  name: string;
  totalSeconds: number;
  rates: Record<string, Rate | number>;
  rows: Array<{ id: string; judgement: { score: number; worst: string } | null }>;
  appUsage: Record<string, { calls: number }>;
  judgeUsage: Record<string, { calls: number }>;
};

const [beforeDir, afterDir] = process.argv.slice(2);
const before = readJson<Report>(join(beforeDir, 'report.json'));
const after = readJson<Report>(join(afterDir, 'report.json'));

const LABELS: Record<string, string> = {
  ruleCorrect: 'Regra correta',
  ruleComplete: 'Regra completa p/ tema e nível',
  translationsFaithful: 'Traduções fiéis',
  trapRealMinimalPair: 'Armadilha real + par mínimo',
  visualWhenNeeded: 'Visual certo quando ajuda',
  exercisesCorrectSingleAnswer: 'Exercícios certos, resposta única',
  exercisesTrainFocus: 'Exercícios no tema',
  fullExerciseSet: 'Lições com 5 exercícios',
  portugueseNatural: 'Português natural',
  cleanLessons: 'Lições 100% limpas',
};
const fmt = (r: Rate) => (r.of ? `${r.ok}/${r.of} (${Math.round((100 * r.ok) / r.of)}%)` : '—');
const calls = (u: Record<string, { calls: number }>) => Object.values(u).reduce((s, e) => s + e.calls, 0);

const md = [
  `# Antes × depois — ${before.name} × ${after.name}`,
  '',
  '| Critério | Antes | Depois |',
  '|---|---|---|',
  ...Object.entries(LABELS).map(([k, label]) => `| ${label} | ${fmt(before.rates[k] as Rate)} | ${fmt(after.rates[k] as Rate)} |`),
  `| Nota média (0–10) | ${before.rates.meanScore} | ${after.rates.meanScore} |`,
  `| Chamadas do app (20 lições) | ${calls(before.appUsage)} | ${calls(after.appUsage)} |`,
  `| Tempo total da rodada | ${before.totalSeconds}s | ${after.totalSeconds}s |`,
  '',
  '## Nota por lição',
  '',
  '| Lição | Antes | Depois |',
  '|---|---|---|',
  ...before.rows.map((r) => {
    const a = after.rows.find((x) => x.id === r.id);
    return `| ${r.id} | ${r.judgement?.score ?? '—'} | ${a?.judgement?.score ?? '—'} |`;
  }),
  '',
];
writeFileSync(join(afterDir, 'compare.md'), md.join('\n'), 'utf8');
console.log(md.join('\n'));
