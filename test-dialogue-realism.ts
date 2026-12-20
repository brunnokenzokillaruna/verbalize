/**
 * Dialogue realism checks — no Gemini call.
 * Run: npx tsx test-dialogue-realism.ts
 */
import {
  dialogueLocaleGuidance,
  phraseRegionFits,
  pickDialogueLocale,
  unansweredQuestionBreaks,
} from './lib/hookGeneration/dialogueRealism';
import { buildMinimalHookPrompt } from './lib/hookGeneration/buildHookContext';
import { pickNativePhrasesForLesson } from './lib/pedagogy/nativePhrases';

let failures = 0;
function assert(condition: boolean, message: string) {
  if (condition) {
    console.log(`  ✓ ${message}`);
  } else {
    failures++;
    console.error(`  ✗ ${message}`);
  }
}

/** Written by hand as the target quality: Paris, flatmates, Saturday morning. */
export const GOOD_PARIS = `Léa: Tu descends à la boulangerie ?
Julien: Ouais, dans cinq minutes. Tu veux quoi ?
Léa: Une tradition et deux croissants.
Julien: Deux croissants ? T'as des invités ?
Léa: Ma sœur passe vers dix heures.
Julien: Ah, cool. Elle reste déjeuner ?
Léa: Non, elle a un train à midi.
Julien: Dommage. T'as de la monnaie ? J'ai que ma carte.
Léa: Prends dix euros sur la table.
Julien: Nickel. J'y vais.`;

/** Written by hand as the target quality: Montréal, friends, winter weekend. */
export const GOOD_MONTREAL = `Florence: Tu fais quoi en fin de semaine ?
Gabriel: Rien de spécial. Pourquoi ?
Florence: On va patiner au lac aux Castors samedi. Tu viens-tu ?
Gabriel: Ouais, mais j'ai pas de patins.
Florence: C'est pas grave, tu peux en louer là-bas.
Gabriel: C'est combien ?
Florence: Une quinzaine de dollars, je pense.
Gabriel: C'est correct. On se rejoint où ?
Florence: Au métro Mont-Royal, à une heure. Après, on prend le 11.
Gabriel: Parfait. J'apporte du chocolat chaud.`;

/** The kind of dialogue the app was producing: questions left hanging. */
const BAD_IGNORED_QUESTIONS = `Camille: Tu rentres à quelle heure ce soir ?
Hugo: Ah bon ?
Camille: On mange où demain ?
Hugo: Carrément !
Camille: Tu préfères le cinéma ou le théâtre ?
Hugo: Ouais.
Camille: Et ton frère, il vient quand ?`;

console.log('\n--- unanswered questions (local, no API) ---');
assert(unansweredQuestionBreaks(GOOD_PARIS).length === 0, 'Paris dialogue: every question answered');
assert(unansweredQuestionBreaks(GOOD_MONTREAL).length === 0, 'Montréal dialogue: every question answered');
const bad = unansweredQuestionBreaks(BAD_IGNORED_QUESTIONS);
assert(bad.length === 4, `bad dialogue: 3 ignored questions + open ending flagged (got ${bad.length})`);
assert(
  unansweredQuestionBreaks(`A: Tu viens ou quoi ?\nB: Ouais.\nA: Ça marche, on y va.`).length === 0,
  '"ou quoi ?" is a yes/no question — "Ouais." answers it',
);
assert(
  unansweredQuestionBreaks(`A: Tu viens ou pas ?\nB: Ouais.\nA: Super, on y va.`).length === 0,
  '"ou pas ?" is a yes/no question',
);
assert(
  unansweredQuestionBreaks(`A: Il est où, le café ?\nB: Sur la table.\nA: Merci, je le prends.`).length === 0,
  'a short fragment ("Sur la table.") is a real answer',
);
assert(
  unansweredQuestionBreaks(`A: How about pizza?\nB: Sure.\nA: Great, I'll order.`).length === 0,
  '"How about…?" is a suggestion — "Sure." answers it',
);

console.log('\n--- locale (France vs Québec) ---');
assert(pickDialogueLocale('fr', 'O francês do Québec', () => 0) === 'fr-CA', 'Québec theme → fr-CA');
assert(pickDialogueLocale('fr', 'Um dia em Paris', () => 0.9) === 'fr-FR', 'Paris theme → fr-FR');
assert(pickDialogueLocale('fr', 'Paris, Marselha e Québec', () => 0.9) === 'fr-CA', 'mixed theme → random');
assert(pickDialogueLocale('en', 'Québec', () => 0) === 'en-US', 'English → en-US');
assert(!phraseRegionFits('qc', 'fr-FR') && phraseRegionFits('both', 'fr-FR'), 'QC phrase kept out of France scene');
assert(!phraseRegionFits('fr', 'fr-CA') && phraseRegionFits('qc', 'fr-CA'), 'France phrase kept out of Québec scene');
assert(dialogueLocaleGuidance('fr-CA', 'A2').includes('Montréal'), 'Québec guidance names the setting');

const frPicks = pickNativePhrasesForLesson({
  language: 'fr', level: 'B1', tag: 'DIAL', theme: 'Reações nativas', grammarFocus: 'reações', locale: 'fr-FR',
});
assert(frPicks.length > 0 && frPicks.every((p) => p.region !== 'qc'), 'France scene draws no QC phrase');
const qcPicks = pickNativePhrasesForLesson({
  language: 'fr', level: 'B1', tag: 'DIAL', theme: 'Reações nativas', grammarFocus: 'reações', locale: 'fr-CA',
});
assert(qcPicks.length > 0 && qcPicks.every((p) => p.region !== 'fr'), 'Québec scene draws no France-only phrase');

console.log('\n--- prompt carries the realism contract ---');
const built = buildMinimalHookPrompt({
  language: 'fr', level: 'A2', tag: 'VOC', interests: [], theme: 'No café', grammarFocus: 'Vocabulário: café',
  knownVocabulary: [], dialogueLocale: 'fr-CA',
});
assert(built.dialogueLocale === 'fr-CA', 'locale returned with the prompt');
assert(built.prompt.includes('EVERY QUESTION GETS A REAL ANSWER'), 'prompt has the question → answer rule');
assert(built.prompt.includes('SETTING — QUÉBEC'), 'prompt has the Québec setting');
assert(!built.prompt.includes('Add beats until you hit the line count'), 'no more padding instruction');

async function main() {
  console.log('\n--- textbook gate on the hand-written dialogues ---');
  // The validator module pulls in the Gemini client, which needs a key to load (never called here).
  process.env.GEMINI_API_KEY ??= 'test-key-not-used';
  const { textbookSpokenBreaks } = await import('./lib/validateDialogueCoherence');
  assert(textbookSpokenBreaks(GOOD_PARIS).length === 0, 'Paris dialogue: passes the textbook gate');
  assert(textbookSpokenBreaks(GOOD_MONTREAL).length === 0, 'Montréal dialogue: passes the textbook gate');

  if (failures > 0) {
    console.error(`\n${failures} check(s) failed`);
    process.exit(1);
  }
  console.log('\nAll dialogue realism checks passed.');
}

void main();
