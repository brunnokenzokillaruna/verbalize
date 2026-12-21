/**
 * Verb Explorer tense summaries + per-use examples (no Gemini / Firestore).
 * Run: npx tsx test-verb-tense-guides.ts
 */
import { buildTenseExamplesPrompt, extractTenseExamples, FULL_TABLE_TENSES_BY_LANG } from './lib/verbs/generateVerbTable';
import {
  getTenseCategories,
  getTenseUsage,
  mergeTenseGuides,
  missingCategoryKeys,
  missingTenseGuideKeys,
  resolveTenseExamples,
} from './lib/verbs/tenseUsage';
import type { VerbDocument } from './types';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`FAIL: ${message}`);
    process.exit(1);
  }
  console.log(`OK: ${message}`);
}

// Copy: every generated tense has a summary and at least one use, with unique keys.
for (const lang of ['fr', 'en'] as const) {
  for (const tense of FULL_TABLE_TENSES_BY_LANG[lang]) {
    const summary = getTenseUsage(tense, lang);
    const cats = getTenseCategories(tense, lang);
    assert(summary.startsWith('Use '), `${lang}.${tense} summary tells when to use`);
    assert(!/em português/i.test(summary), `${lang}.${tense} summary has no "Em português"`);
    assert(cats.length >= 1, `${lang}.${tense} has usage categories`);
    assert(new Set(cats.map((c) => c.key)).size === cats.length, `${lang}.${tense} category keys unique`);
  }
}
assert(
  getTenseCategories('imperfect', 'fr').map((c) => c.label).join('|') ===
    'Situações e estados|Hábitos no passado|Contexto de uma história',
  'imparfait has the three uses from the request',
);

const forms = { je: 'je parlais', tu: 'tu parlais', il: 'il parlait', elle: 'elle parlait', on: 'on parlait', nous: 'nous parlions', vous: 'vous parliez', ils: 'ils parlaient', elles: 'elles parlaient' };

// A verb saved before categories: old whenToUse + one example per tense.
const legacy: VerbDocument = {
  infinitive: 'parler',
  language: 'fr',
  translation: 'falar',
  tableVersion: 3,
  conjugations: { present: forms, imperfect: forms },
  tenseGuides: {
    imperfect: {
      whenToUse: 'Use para descrever… Em português: pretérito imperfeito.',
      example: { target: 'Je parlais avec ma mère.', portuguese: 'Eu falava com minha mãe.' },
    },
  },
  exampleSentences: [],
};

assert(
  missingTenseGuideKeys(legacy.conjugations, legacy.tenseGuides, 'fr', ['present', 'imperfect']).join() ===
    'present,imperfect',
  'legacy verb needs examples for both tenses',
);
assert(
  missingCategoryKeys('imperfect', 'fr', legacy.tenseGuides?.imperfect).join() === 'states,habits,background',
  'legacy imperfect misses all three uses',
);

const shown = resolveTenseExamples(legacy.tenseGuides?.imperfect, 'imperfect', 'fr');
assert(shown.length === 1 && shown[0].label === null, 'legacy example still shown until upgraded');

// Partial AI answer: one use missing, one unknown key, one empty.
const partial = extractTenseExamples({
  tenseExamples: {
    imperfect: {
      states: { target: 'Il parlait doucement.', portuguese: 'Ele falava baixinho.' },
      habits: { target: 'Enfant, je parlais beaucoup.', portuguese: 'Criança, eu falava muito.' },
      invented: { target: 'x', portuguese: 'y' },
    },
    present: { now: { target: '', portuguese: '' } },
  },
});
const merged1 = mergeTenseGuides('fr', legacy.conjugations, legacy.tenseGuides, partial);
assert(Object.keys(merged1?.imperfect?.examples ?? {}).join() === 'states,habits', 'unknown and empty keys dropped');
assert(Boolean(merged1?.imperfect?.example), 'legacy example kept while a use is still missing');
assert(merged1?.imperfect?.whenToUse === undefined, 'old stored whenToUse is not carried forward');
assert(merged1?.present === undefined, 'no empty guide for a tense without examples');
assert(!JSON.stringify(merged1).includes('undefined'), 'no undefined values (Firestore rejects them)');

// Second pass fills the gap without overwriting what exists.
const merged2 = mergeTenseGuides('fr', legacy.conjugations, merged1, {
  imperfect: {
    states: { target: 'OVERWRITE', portuguese: 'OVERWRITE' },
    background: { target: 'Je parlais quand il est entré.', portuguese: 'Eu estava falando quando ele entrou.' },
  },
});
assert(merged2?.imperfect?.examples?.states?.target === 'Il parlait doucement.', 'existing example not overwritten');
assert(merged2?.imperfect?.example === undefined, 'legacy example dropped once every use has its own');
const shown2 = resolveTenseExamples(merged2?.imperfect, 'imperfect', 'fr');
assert(
  shown2.map((e) => e.label).join('|') === 'Situações e estados|Hábitos no passado|Contexto de uma história',
  'examples shown in category order with labels',
);
assert(
  missingTenseGuideKeys(legacy.conjugations, merged2, 'fr', ['imperfect']).length === 0,
  'imperfect complete after second pass',
);

// Prompt only asks for what is missing.
const { prompt } = buildTenseExamplesPrompt('parler', 'fr', { imperfect: ['background'], present: ['now', 'facts'] });
assert(prompt.includes('"background"') && !prompt.includes('"habits"'), 'prompt asks only missing uses');
assert(prompt.includes('"present"') && prompt.includes('"facts"'), 'prompt lists every missing tense');

console.log('\nAll verb tense guide tests passed.');
