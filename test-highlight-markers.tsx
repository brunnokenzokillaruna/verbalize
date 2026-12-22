/**
 * The ^^highlight^^ marker must never reach the learner, whichever field the model puts it in.
 * Run: npx tsx test-highlight-markers.tsx
 */
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { buildGrammarSteps } from '@/lib/grammarBridgeSteps';
import { GrammarStepRenderer } from '@/components/lesson/grammar-bridge/GrammarStepRenderer';
import type { GrammarBridgeResult, LessonTag } from '@/types';
import { B1, B2 } from './test-fixtures/grammarBridgeSamples';
import { FORMATION_BRIDGE_230, FORMATION_FOCUS_230 } from './test-fixtures/formationBridge230';

(globalThis as { React?: typeof React }).React = React;
let failures = 0;
const check = (name: string, ok: boolean) => {
  console.log(`${ok ? '✓' : '✗'} ${name}`);
  if (!ok) failures++;
};
const render = (step: ReturnType<typeof buildGrammarSteps>[number]) =>
  renderToStaticMarkup(<GrammarStepRenderer step={step} language="fr" />);

// The lesson from the report: "Je suis capable de" (EXPR).
const expr = {
  ...(B1 as unknown as GrammarBridgeResult),
  items: [
    { target: 'Je suis ^^capable de^^ gérer le stress.', portuguese: 'Eu sou ^^capaz de^^ lidar com o estresse.', logic: 'Use ^^capable de^^ para falar do seu potencial.' },
    { target: "J'ai ^^l'habitude de^^ travailler en équipe.", portuguese: 'Eu tenho o costume de trabalhar em equipe.' },
  ],
} as GrammarBridgeResult;
const items = buildGrammarSteps(expr, 'fr', 'EXPR', 'je suis capable de').filter((s) => s.type === 'item');
check('both expression cards are built', items.length === 2);
check('expression card highlights the words', render(items[0]).includes('>capable de</span> gérer le stress.'));
check('expression card shows no marker', items.every((s) => !render(s).includes('^^')));

// Mark the middle of every sentence of every field, then look at every screen.
function markAll(value: unknown): unknown {
  if (typeof value === 'string') return value.includes(' ') && !value.includes('^^') ? value.replace(/ (\S+)/, ' ^^$1^^') : value;
  if (Array.isArray(value)) return value.map(markAll);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, markAll(v)]));
  return value;
}
const seen = new Set<string>();
const leaks = new Set<string>();
const cases: [unknown, LessonTag, string][] = [
  [B1, 'GRAM', 'il faut / devoir'], [B2, 'GRAM', 'plus-que-parfait'], [B2, 'VERB', 'plus-que-parfait'],
  [expr, 'EXPR', 'je suis capable de'], [FORMATION_BRIDGE_230, 'VERB', FORMATION_FOCUS_230],
];
for (const [bridge, tag, focus] of cases) {
  for (const step of buildGrammarSteps(markAll(bridge) as GrammarBridgeResult, 'fr', tag, focus)) {
    seen.add(step.type);
    if (render(step).includes('^^')) leaks.add(step.type);
  }
}
check(`no marker on any screen (${[...seen].join(', ')})${leaks.size ? ` — leaks: ${[...leaks]}` : ''}`, leaks.size === 0);
process.exit(failures ? 1 : 0);
