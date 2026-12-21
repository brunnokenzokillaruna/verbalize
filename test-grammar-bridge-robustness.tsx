/**
 * Grammar bridge with missing, null or wrong-typed fields (what the model sometimes
 * returns) must never crash the lesson: builds every step and renders it.
 * Run: npx tsx test-grammar-bridge-robustness.tsx   (W=all or W=wild for harsher mutations)
 */
import React from 'react';
import { renderToString } from 'react-dom/server';
import { buildGrammarSteps } from '@/lib/grammarBridgeSteps';
import { normalizeGrammarBridgeResult } from '@/lib/schemas/grammarBridge';
import { GrammarStepRenderer } from '@/components/lesson/grammar-bridge/GrammarStepRenderer';
import { B1, B2 } from './test-fixtures/grammarBridgeSamples';
import { FORMATION_BRIDGE_230, FORMATION_FOCUS_230 } from './test-fixtures/formationBridge230';

const bases: [string, any, string][] = [['B1', B1, 'il faut / devoir'], ['B2', B2, 'plus-que-parfait'], ['F230', FORMATION_BRIDGE_230, FORMATION_FOCUS_230]];
let rng = 12345;
const rand = () => ((rng = (rng * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const weird = () => (process.env.W === 'wild' ? [null, '', [], {}, 0, 'x', [null], [''], [{}], { a: 1 }][Math.floor(rand() * 10)] : process.env.W === 'all' ? [null, '', [], {}][Math.floor(rand() * 4)] : null);
function mutate(v: any): any {
  if (Array.isArray(v)) return v.filter(() => rand() > 0.15).map((x) => (rand() < 0.05 ? weird() : mutate(x)));
  if (v && typeof v === 'object') {
    const o: any = {};
    for (const [k, x] of Object.entries(v)) {
      const r = rand();
      if (r < 0.08) continue;
      if (r < 0.16) { o[k] = weird(); continue; }
      o[k] = mutate(x);
    }
    return o;
  }
  return v;
}
(globalThis as any).React = React;
const errs = new Map<string, string>();
let renders = 0; let n = 0;
const origErr = console.error; const origWarn = console.warn; const origLog = console.log;
console.error = () => {}; console.warn = () => {};
for (let i = 0; i < 600; i++) {
  for (const [name, base, focus] of bases) {
    for (const lang of ['fr', 'en'] as const) {
      const raw = i === 0 ? structuredClone(base) : mutate(structuredClone(base));
      let steps: any[];
      try {
        let norm: any;
        try { norm = normalizeGrammarBridgeResult(raw, lang, focus); } catch { continue; }
        if (!norm) continue;
        n++;
        steps = buildGrammarSteps(norm as any, lang, 'GRAM', focus, []);
      } catch (e: any) { const k = 'BUILD ' + String(e?.stack).split('\n').slice(0, 4).join(' | '); if (!errs.has(k)) errs.set(k, name); continue; }
      for (const s of steps) {
        renders++;
        try { renderToString(<GrammarStepRenderer step={s} language={lang} tag="GRAM" />); }
        catch (e: any) { const k = s.type + ': ' + String(e?.stack).split('\n').slice(0, 4).join(' | '); if (!errs.has(k)) errs.set(k, name + ' ' + JSON.stringify(s.data ?? s).slice(0, 600)); }
      }
    }
  }
}
origLog('normalized', n, 'renders', renders);
for (const [k, v] of errs) origLog('\n', k, '\n   ', v);
process.exit(errs.size ? 1 : 0);
