/**
 * Per-kind Grammar Bridge templates (verb, lexical, social): what each prompt
 * asks for and which screens each kind gets. No Gemini call.
 * Run: npx tsx test-bridge-kinds.ts
 */
import type { GrammarBridgeResult } from './types';
import { buildStandardUserPrompt, buildVerbBlocks } from './lib/grammarBridge/prompts/standardPrompt';
import { buildGrammarSteps } from './lib/grammarBridge/buildGrammarSteps';
import { normalizeGrammarBridgeResult } from './lib/schemas/grammarBridge';

let failed = 0;
function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`FAIL: ${message}`);
    failed++;
  } else {
    console.log(`ok - ${message}`);
  }
}

function prompt(kind: 'usage' | 'verb' | 'lexical' | 'social', tag: string, focus: string, level = 'A1') {
  const verb = tag === 'VERB' && kind !== 'lexical' && kind !== 'social';
  return buildStandardUserPrompt({
    kind,
    dialogue: 'D',
    grammarFocus: focus,
    curriculumFocus: focus,
    language: 'fr',
    tag: tag as never,
    level: level as never,
    spec: null,
    ...buildVerbBlocks(focus, 'fr', verb),
  });
}

// ── Verb ────────────────────────────────────────────────────────────────────
{
  const p = prompt('verb', 'VERB', 'Prendre e boire no presente');
  assert(p.includes('TIPO DE LIÇÃO: VERBO EM DESTAQUE'), 'verb prompt names its kind');
  assert(p.includes('"alsoVerbs"'), 'verb prompt asks for the other verbs the lesson names');
  assert(!p.includes('"items": ['), 'verb prompt asks for no item list');

  const bridge = normalizeGrammarBridgeResult(
    {
      insight: "Prendre é o verbo de pegar um transporte ou pedir comida; boire é beber.",
      bridge: { portuguese: 'Eu ^^pego^^ o metrô', target: 'Je ^^prends^^ le métro', difference: 'Em francês, prendre serve para transporte e comida.' },
      patterns: [
        { label: 'prendre', target: 'Je prends un café.', portuguese: 'Eu tomo um café.' },
        { label: 'boire', target: 'Je bois de l’eau.', portuguese: 'Eu bebo água.' },
      ],
      verbSpotlight: {
        infinitive: 'prendre',
        meaning: 'pegar / tomar',
        personality: 'Prendre aparece quando você pega transporte ou pede comida.',
        conjugationPreview: [
          { pronoun: 'je', form: 'prends' }, { pronoun: 'tu', form: 'prends' }, { pronoun: 'il', form: 'prend' },
          { pronoun: 'nous', form: 'prenons' }, { pronoun: 'vous', form: 'prenez' }, { pronoun: 'ils', form: 'prennent' },
        ],
        alsoVerbs: ['boire'],
        extraConjugations: [
          { infinitive: 'boire', forms: [
            { pronoun: 'je', form: 'bois' }, { pronoun: 'tu', form: 'bois' }, { pronoun: 'il', form: 'boit' },
            { pronoun: 'nous', form: 'buvons' }, { pronoun: 'vous', form: 'buvez' }, { pronoun: 'ils', form: 'boivent' },
          ] },
        ],
      },
    } as GrammarBridgeResult,
    'fr',
  )!;
  const steps = buildGrammarSteps(bridge, 'fr', 'VERB', 'Prendre e boire no presente');
  const conj = steps.filter((s) => s.type === 'conjugation');
  assert(conj.some((s) => s.type === 'conjugation' && s.data.infinitive === 'boire'), 'the second verb (boire) gets its own table');
  assert(conj.every((s) => s.type === 'conjugation' && s.data.tenseLabel === 'présent'), 'tables carry their tense');
  const future = buildGrammarSteps(bridge, 'fr', 'VERB', 'Futur simple: irregulares');
  assert(future.some((s) => s.type === 'conjugation' && s.data.tenseLabel === 'futur simple'), 'the table label follows the lesson tense (it said "Presente" for every tense)');
}

// @@MORE@@

if (failed) {
  console.error(`\n${failed} check(s) failed`);
  process.exit(1);
}
console.log('\nall kind checks passed');
