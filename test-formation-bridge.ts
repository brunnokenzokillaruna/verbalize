/**
 * Formation lessons ("Conditionnel présent: formação"): lesson kind, prompt,
 * gate and screens. No Gemini call.
 * Run: npx tsx test-formation-bridge.ts
 */
import { resolveBridgeKind, isCachedBridgeCurrent } from './lib/grammarBridge/bridgeKind';
import { buildFormationUserPrompt } from './lib/grammarBridge/prompts/formationPrompt';
import { normalizeGrammarBridgeResult } from './lib/schemas/grammarBridge';
import {
  collectLocalBridgeIssues,
  extractBridgeClaims,
  salvageRejectedBridge,
  stripSecondaryIssues,
} from './lib/grammarBridge/verifyGrammarBridge';
import { buildGrammarSteps } from './lib/grammarBridge/buildGrammarSteps';
import { mergeFormationTable, sanitizeFormation } from './lib/grammarBridge/formation';
import { resolveConjugationPreviewTense } from './lib/grammarBridge/usagePedagogy';
import { FORMATION_BRIDGE_230, FORMATION_FOCUS_230 } from './test-fixtures/formationBridge230';
import { stripSpeechFrame } from './lib/schemas/grammarBridge';
import { buildGrammarBridgeExerciseBlock } from './lib/practiceExercises/promptBuilder';

let failed = 0;
function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`FAIL: ${message}`);
    failed++;
  } else {
    console.log(`ok - ${message}`);
  }
}

// ── 1. Lesson kind ──────────────────────────────────────────────────────────
assert(resolveBridgeKind({ tag: 'VERB', curriculumFocus: FORMATION_FOCUS_230 }) === 'formation', '230 is a formation lesson');
assert(resolveBridgeKind({ tag: 'GRAM', curriculumFocus: 'Conditionnel: desejo, conselho, pedido educado e informação não confirmada' }) === 'usage', '231 (usos do conditionnel) is a usage lesson');
assert(resolveBridgeKind({ tag: 'VERB', curriculumFocus: 'Futur simple: verbos regulares' }) === 'formation', 'futur simple regulares is formation');
assert(resolveBridgeKind({ tag: 'VERB', curriculumFocus: 'Être no presente e nacionalidades no masculino e no feminino (brésilien, brésilienne)' }) === 'verb', 'être no presente is a single-verb lesson');
assert(resolveBridgeKind({ tag: 'VERB', curriculumFocus: 'Avoir × être no passé composé, e os verbos com os dois usos (monter, sortir, passer)' }) === 'usage', 'avoir × être is a choice (usage) lesson');
assert(resolveBridgeKind({ tag: 'VERB', curriculumFocus: 'Passé composé com être: os verbos de movimento (DR MRS VANDERTRAMP)' }) === 'usage', 'VANDERTRAMP keeps its usage journey');
assert(resolveBridgeKind({ tag: 'VOC', curriculumFocus: "Vocabulário: le CV, l'expérience" }) === 'lexical', 'VOC is lexical');
assert(resolveBridgeKind({ tag: 'DIAL', curriculumFocus: 'Entrevista de emprego' }) === 'social', 'DIAL is social');
assert(resolveBridgeKind({ tag: 'GRAM', curriculumFocus: 'Imparfait (cenário, descrição) × passé composé (ação, evento)' }) === 'usage', 'contrast GRAM is usage');

// ── 2. Tense of the model table ─────────────────────────────────────────────
assert(resolveConjugationPreviewTense(FORMATION_FOCUS_230, 'fr') === 'conditionnel présent', 'the table tense is conditionnel présent, not imparfait (named as an ingredient)');

// ── 3. Prompt ───────────────────────────────────────────────────────────────
const prompt = buildFormationUserPrompt({
  dialogue: 'Julien: Tu travaillerais le week-end ? Lucas: Je travaillerais plutôt en début de semaine.',
  grammarFocus: FORMATION_FOCUS_230,
  curriculumFocus: FORMATION_FOCUS_230,
  language: 'fr',
  level: 'B1',
});
assert(prompt.includes('TIPO DE LIÇÃO: FORMAÇÃO'), 'prompt carries the formation guidance');
assert(prompt.includes('"formation"'), 'prompt template asks for the formation block');
assert(!prompt.includes('PROIBIDO insight que só descreve morfologia'), 'prompt no longer forbids a morphology insight');
assert(!prompt.includes('"timeline"') && !prompt.includes('"decisionGuide": {'), 'prompt asks for no timeline / decision guide');
assert(!prompt.includes('"verbSpotlight"'), 'prompt asks for no single-verb spotlight');
assert(prompt.includes('frases de PRÉVIA'), 'formation-only lesson: usage is a preview (231 teaches it)');
const promptWithUsage = buildFormationUserPrompt({ dialogue: '…', grammarFocus: 'Plus-que-parfait: formação e uso', language: 'fr', level: 'B1' });
assert(promptWithUsage.includes('formação E uso'), '"formação e uso" lessons ask for real usage');
console.log(`   formation prompt ≈ ${Math.round(prompt.length / 4)} tokens (${prompt.length} chars)`);
if (process.env.OLD_PROMPT_CHARS) {
  console.log(`   previous prompt for 230 ≈ ${Math.round(Number(process.env.OLD_PROMPT_CHARS) / 4)} tokens`);
}

// ── 4. Schema keeps the block; bad pieces are dropped ───────────────────────
const normalized = normalizeGrammarBridgeResult(FORMATION_BRIDGE_230, 'fr', FORMATION_FOCUS_230)!;
assert(normalized.bridgeKind === 'formation', 'bridgeKind survives normalization');
assert(normalized.formation?.table.rows.length === 6, 'the 6-row table survives normalization');
assert(normalized.formation?.irregulars?.length === 9, 'the 9 irregulars survive');
const broken = sanitizeFormation({
  ...FORMATION_BRIDGE_230.formation,
  practice: [{ prompt: 'x', options: ['a', 'a'], correctIndex: 0 }, { prompt: 'y', options: ['a', 'b'], correctIndex: 5 }],
  table: { infinitive: 'parler', rows: [{ pronoun: 'je', form: 'parlerais', highlight: 'zzz' }, { pronoun: 'tu', form: 'parlerais', highlight: 'ais' }, { pronoun: 'il', form: 'parlerait', highlight: 'ait' }] },
});
assert(broken?.practice === undefined, 'quiz items with duplicate options or a bad answer index are dropped');
assert(broken?.table.rows[0].highlight === '', 'a highlight that is not inside the form is cleared');
assert(sanitizeFormation({ tenseLabel: 'x', recipe: { steps: [] }, table: { rows: [] } }) === undefined, 'no recipe and no table → no formation screens');

// ── 5. Gate ─────────────────────────────────────────────────────────────────
const issues = collectLocalBridgeIssues(normalized, 'fr', FORMATION_FOCUS_230);
const core = issues.filter((i) => i.severity === 'core');
assert(core.length === 0, `a good formation bridge has no core local issue${core.length ? ': ' + core.map((i) => i.problem).join('; ') : ''}`);
const missing = collectLocalBridgeIssues({ ...normalized, formation: undefined }, 'fr', FORMATION_FOCUS_230);
assert(missing.some((i) => i.field === 'formation' && i.severity === 'core'), 'a formation bridge without the block is sent back');
const claims = extractBridgeClaims(normalized, 'fr', FORMATION_FOCUS_230);
for (const id of ['formation.recipe', 'formation.lookalike', 'formation.irregulars', 'formation.practice[0]', 'formation.usage']) {
  assert(claims.some((c) => c.id === id), `verifier checks ${id}`);
}
const stripped = stripSecondaryIssues(normalized, [
  { field: 'formation.irregulars', severity: 'secondary', problem: 'x' },
  { field: 'formation.practice[1]', severity: 'secondary', problem: 'x' },
]);
assert(!stripped.formation?.irregulars && stripped.formation?.practice?.length === 2, 'rejected irregulars / quiz item are dropped, the rest ships');
assert(salvageRejectedBridge(normalized, [{ field: 'formation.recipe', severity: 'core', problem: 'wrong' }]) === null, 'a wrong recipe never ships');

// ── 6. Verb bank overrides the model table ──────────────────────────────────
const merged = mergeFormationTable(
  normalized.formation!,
  { je: 'je travaillerais', tu: 'tu travaillerais', 'il/elle/on': 'il travaillerait', nous: 'nous travaillerions', vous: 'vous travailleriez', 'ils/elles': 'ils travailleraient' },
  (p, f) => f.replace(new RegExp(`^${p.split('/')[0]}\\s+`), ''),
);
assert(merged.table.rows.every((r) => r.highlight), 'bank forms keep the highlights');

// ── 7. Screens ──────────────────────────────────────────────────────────────
const steps = buildGrammarSteps(normalized, 'fr', 'VERB', FORMATION_FOCUS_230);
const types = steps.map((s) => s.type);
console.log(`   screens: ${types.join(' → ')}`);
assert(types[0] === 'formation-reuse', 'starts with "Você já sabe"');
for (const t of ['formation-recipe', 'formation-table', 'formation-lookalike', 'formation-irregulars', 'formation-practice', 'formation-usage', 'cuidado', 'quiz']) {
  assert(types.includes(t as never), `has the ${t} screen`);
}
assert(!types.includes('timeline') && !types.includes('decision') && !types.includes('verb-intro'), 'no timeline, no "qual eu uso?", no single-verb intro');
assert(types.indexOf('formation-recipe') < types.indexOf('formation-table') && types.indexOf('formation-table') < types.indexOf('formation-lookalike'), 'recipe → table → look-alike order');
assert(steps.length <= 11, `formation journey is short (${steps.length} screens, was 16)`);
const usage = steps.find((s) => s.type === 'formation-usage');
assert(usage?.type === 'formation-usage' && usage.data.preview === true, 'usage screen is a preview in a formation-only lesson');

// Review of the first real 230: the dialogue line came as « Tu dis : « … » » and the
// same sentence was reused on 4 screens.
assert(stripSpeechFrame('Tu dis : « Je travaillerais surtout en soirée. »') === 'Je travaillerais surtout en soirée.', 'narration around the dialogue line is stripped');
assert(stripSpeechFrame("Você diz: 'Eu trabalharia à noite.'") === 'Eu trabalharia à noite.', 'and around its translation');
assert(stripSpeechFrame('Lui : Il ne veut pas.') === 'Lui : Il ne veut pas.', 'a plain line is left alone');
assert(prompt.includes('VARIEDADE: a frase do diálogo aparece SÓ em dialogueExample'), 'prompt forbids reusing the dialogue line on other screens');
assert(prompt.includes('EXATAMENTE 2 frases de PRÉVIA'), 'usage preview shows two different uses');
assert(prompt.includes('2 pares com pessoas DIFERENTES'), 'look-alike asks two pairs with different persons');

// Practice after a formation bridge drills building the form.
const exerciseBlock = buildGrammarBridgeExerciseBlock(normalized);
assert(exerciseBlock.includes('BUILD the conditionnel présent') && exerciseBlock.includes('je pourrais'), 'practice exercises get the recipe, look-alike and irregulars');

// Older cached bridge without the block → regenerate.
assert(!isCachedBridgeCurrent({}, { tag: 'VERB', grammarFocus: FORMATION_FOCUS_230 }), 'cached pre-template bridge of 230 is regenerated');
assert(isCachedBridgeCurrent({}, { tag: 'GRAM', grammarFocus: 'Pronomes relativos qui e que' }), 'other cached bridges stay');

if (failed) {
  console.error(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log('\nall formation checks passed');
