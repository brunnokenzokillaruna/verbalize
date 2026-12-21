/**
 * French nouns are taught with their article ("le poste"). These checks make
 * sure the article never breaks matching, photos, A–Z order or word classes.
 * Run: npx tsx test-french-articles.ts
 */
import assert from 'node:assert/strict';
import { hasDefiniteArticle, stripDefiniteArticle } from './lib/frenchArticle';
import { matchesVocab, lookupVocabTranslation } from './lib/wordTooltipUtils';
import { wordClassOf } from './lib/vocabWordClass';
import { vocabImageBankKey } from './lib/vocabImageBankSync';
import { filterKnownFromNewVocabulary } from './lib/hookVocabulary';
import { buildKnownVocabularyMatcher } from './lib/vocabCanonical';
import { findLeakedTargetWord } from './lib/practiceExercises/validatePtBrText';
import { resolveProductionVocabulary } from './lib/vocabProductionWords';
import { newVocabularyArticleRule } from './lib/hookGeneration/buildHookContext';
import type { Exercise } from './types';

function check(name: string, fn: () => void) {
  fn();
  console.log(`OK: ${name}`);
}

check('strips le / la / l\' / les only', () => {
  assert.equal(stripDefiniteArticle('le poste'), 'poste');
  assert.equal(stripDefiniteArticle('la gare'), 'gare');
  assert.equal(stripDefiniteArticle("l'expérience"), 'expérience');
  assert.equal(stripDefiniteArticle('l’hôtel'), 'hôtel');
  assert.equal(stripDefiniteArticle('les lunettes'), 'lunettes');
  assert.equal(stripDefiniteArticle('lecture'), 'lecture');
  assert.equal(stripDefiniteArticle('un poste'), 'un poste');
  assert.ok(hasDefiniteArticle('le cv'));
  assert.ok(!hasDefiniteArticle('rapide'));
  assert.ok(!hasDefiniteArticle('lent'));
});

check('dialogue word "poste" is highlighted for "le poste"', () => {
  assert.ok(matchesVocab('poste', ['le poste', 'la gare']));
  assert.ok(matchesVocab('expérience', ["l'expérience"]));
  assert.ok(!matchesVocab('le', ['le poste']));
});

check('tapping "poste" finds the translation saved for "le poste"', () => {
  const result = lookupVocabTranslation('poste', { 'le poste': { translation: 'vaga' } as never });
  assert.equal((result as { translation: string } | undefined)?.translation, 'vaga');
});

check('a noun with its article is a word, not an expression', () => {
  assert.equal(wordClassOf({ word: 'le poste' }), 'word');
  assert.equal(wordClassOf({ word: "l'expérience" }), 'word');
  assert.equal(wordClassOf({ word: 'ça marche' }), 'expression');
});

check('"le poste" and "poste" share one photo', () => {
  assert.equal(vocabImageBankKey('le poste', 'fr'), 'poste_fr');
  assert.equal(vocabImageBankKey('poste', 'fr'), 'poste_fr');
});

check('a learned "poste" blocks "le poste" and the other way round', () => {
  assert.ok(buildKnownVocabularyMatcher(['poste'])('le poste'));
  assert.ok(buildKnownVocabularyMatcher(['le poste'])('poste'));
});

check('backfill does not add a bare "poste" next to "le poste"', () => {
  const words = filterKnownFromNewVocabulary(
    ['le poste', 'rapide'],
    'Julien: Le poste est intéressant.\nLucas: Oui, poste intéressant.',
    ['rapide'],
  );
  assert.equal(words[0], 'le poste');
  assert.ok(!words.slice(1).some((word) => stripDefiniteArticle(word) === 'poste'));
});

check('reverse-translation leak check still sees "poste"', () => {
  assert.equal(findLeakedTargetWord('Eu quero o poste', ['le poste']), 'poste');
});

check('writing "poste" counts as producing "le poste"', () => {
  const exercise = { type: 'fill-gap-production', data: { blankWord: 'poste' } } as unknown as Exercise;
  assert.deepEqual(resolveProductionVocabulary(exercise, ['le poste', 'la gare']), ['le poste']);
});

check('French prompts ask for the article, English ones do not', () => {
  assert.match(newVocabularyArticleRule('fr'), /le poste/);
  assert.equal(newVocabularyArticleRule('en'), '');
});

console.log('\nAll French article checks passed.');
