/**
 * Lesson specs: every committed spec parses, passes the local checks, and the
 * prompt blocks / completeness check behave. Offline.
 * Run: npx tsx test-lesson-specs.ts
 */
import type { GrammarBridgeResult } from './types';
import { LESSON_SPEC_DATA } from './lib/curriculum/specs/registry';
import { getLessonById } from './lib/curriculum';
import {
  buildSpecBridgeBlock,
  buildSpecHookBlock,
  buildSpecPracticeBlock,
  findMissingSpecForms,
  formKey,
  getLessonSpec,
} from './lib/lessonSpecs';
import { collectSpecIssues, isInformalRegisterFocus } from './lib/lessonSpecs/checks';
import { lessonSpecSchema, type LessonSpec } from './lib/lessonSpecs/schema';
import { collectLocalBridgeIssues, salvageRejectedBridge } from './lib/grammarBridge/verifyGrammarBridge';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`FAIL: ${message}`);
    process.exit(1);
  }
  console.log(`OK: ${message}`);
}

// 1. Every committed spec is valid and belongs to a real lesson.
for (const [id, raw] of Object.entries(LESSON_SPEC_DATA)) {
  const parsed = lessonSpecSchema.safeParse(raw);
  assert(parsed.success, `${id}: spec matches the schema`);
  if (!parsed.success) continue;
  const lesson = getLessonById(id);
  assert(Boolean(lesson), `${id}: lesson exists in the curriculum`);
  assert(parsed.data.lessonId === id && parsed.data.language === lesson?.language && parsed.data.level === lesson?.level, `${id}: id/language/level match the curriculum`);
  const issues = collectSpecIssues(parsed.data);
  assert(issues.length === 0, `${id}: no local issues ${issues.map((i) => i.problem).join('; ')}`);
  assert(getLessonSpec(id) !== null, `${id}: getLessonSpec loads it`);
}

// 2. No spec → no prompt change, no completeness change.
assert(getLessonSpec('does-not-exist') === null, 'unknown lesson has no spec');
assert(getLessonSpec(undefined) === null, 'missing id has no spec');
assert(buildSpecBridgeBlock(null) === '' && buildSpecHookBlock(null) === '' && buildSpecPracticeBlock(null) === '', 'null spec adds nothing to prompts');

// 3. Fixture spec drives the blocks and the completeness check.
const spec: LessonSpec = {
  lessonId: 'fixture',
  language: 'fr',
  level: 'B2',
  focusSummary: 'Escolher entre bien que + subjonctif e même si + indicatif.',
  forms: [
    { name: 'bien que + subjonctif', whenToUse: 'fato aceito', pattern: '[bien que] + [subjonctif]', ptEquivalent: 'embora + subjuntivo', example: { target: "Bien qu'il soit tard, je reste.", pt: 'Embora seja tarde, eu fico.' } },
    { name: 'même si + indicatif', whenToUse: 'hipótese ou fato', pattern: '[même si] + [indicatif]', ptEquivalent: 'mesmo que + subjuntivo (diferente!)', example: { target: 'Même si il pleut, je sors.', pt: 'Mesmo que chova, eu saio.' } },
  ],
  mainContrast: 'bien que pede subjonctif; même si pede indicatif.',
  brazilianTraps: [{ wrong: "Même s'il soit tard, je reste.", right: "Même s'il est tard, je reste.", ptThought: 'Mesmo que seja tarde, eu fico.', why: 'même si nunca leva subjonctif' }],
  modelSentences: Array.from({ length: 8 }, (_, i) =>
    i % 2
      ? { target: "Même s'il est tard, je reste.", pt: 'Mesmo sendo tarde, eu fico.', form: 'même si + indicatif' }
      : { target: "Bien qu'il soit tard, je reste.", pt: 'Embora seja tarde, eu fico.', form: 'bien que + subjonctif' },
  ),
  outOfScope: ['quand bien même'],
  visualHint: 'decision',
};
assert(lessonSpecSchema.safeParse(spec).success, 'fixture spec is valid');
assert(collectSpecIssues(spec).length === 0, 'fixture spec has no local issues');
assert(formKey('même si + indicatif') === 'même si', 'formKey keeps the keyword');
assert(formKey('Present perfect (have/has + past participle)') === 'present perfect', 'formKey drops the formula');
assert(buildSpecBridgeBlock(spec).includes('AUTORITATIVA') && buildSpecBridgeBlock(spec).includes('bien que + subjonctif'), 'bridge block lists the forms');
assert(buildSpecPracticeBlock(spec).includes("wrong \"Même s'il soit tard"), 'practice block uses the trap as distractor');
assert(buildSpecHookBlock(spec).includes('même si'), 'hook block names the forms');

const bridgeOnlyBienQue = {
  insight: "Bien que pede subjonctif: bien qu'il soit tard.",
  explanation: [],
  structureFormula: '[bien que] + [subjonctif]',
} as unknown as GrammarBridgeResult;
assert(findMissingSpecForms(bridgeOnlyBienQue, spec).join() === 'même si + indicatif', 'missing spec form is detected');
const issues = collectLocalBridgeIssues(bridgeOnlyBienQue, 'fr', 'concessão', spec);
assert(issues.some((i) => i.field === 'specCompleteness' && i.severity === 'core' && /même si/.test(i.problem)), 'bridge gate flags the missing spec form as core');
assert(salvageRejectedBridge(bridgeOnlyBienQue, issues.filter((i) => i.field === 'specCompleteness')) !== null, 'salvage keeps the rule when only a spec form is missing');
assert(formKey("Can't / Couldn't have + past participle") === "can't / couldn't have", 'formKey keeps apostrophes');
const modals = { ...spec, forms: [{ ...spec.forms[0], name: "Can't / Couldn't have + past participle" }] } as LessonSpec;
assert(
  findMissingSpecForms({ insight: 'Use can’t/couldn’t have + particípio para dizer que é impossível.' } as unknown as GrammarBridgeResult, modals).length === 0,
  'curly apostrophes and slashes still match the form',
);

const bridgeBoth = { ...bridgeOnlyBienQue, insight: "Bien que + subjonctif; même si + indicatif." } as GrammarBridgeResult;
assert(findMissingSpecForms(bridgeBoth, spec).length === 0, 'complete bridge passes the spec check');

// 4. Local checks catch broken specs.
const broken: LessonSpec = {
  ...spec,
  forms: [{ ...spec.forms[0], example: { target: "Je sais pas s'il vient.", pt: 'Não sei se ele vem.' } }, spec.forms[1]],
  brazilianTraps: [{ wrong: 'Il pleut.', right: 'Demain nous irons tous ensemble au grand marché du port.', ptThought: '-', why: '-' }],
};
const brokenIssues = collectSpecIssues(broken).map((i) => i.problem).join(' | ');
assert(/without "ne"/.test(brokenIssues), 'missing "ne" in a model sentence is caught');
assert(/not a minimal pair/.test(brokenIssues), 'non-minimal trap pair is caught');
assert(
  !collectSpecIssues(broken, { informalRegister: true }).some((i) => /without "ne"/.test(i.problem)),
  'informal-register lessons may drop "ne"',
);
assert(isInformalRegisterFocus('Francês Informal, Argot e Verlan (Gírias Modernas)'), 'slang lesson is informal register');
assert(!isInformalRegisterFocus('Subjonctif Présent: Formação e Quando Usar'), 'grammar lesson is standard register');

console.log('\nAll lesson-spec tests passed.');
