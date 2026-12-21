'use server';

import { NATURAL_PT_BR_RULE, PT_BR_WORD_TRANSLATION_RULE, normalizeToEverydayPtBr } from '@/lib/naturalPtBr';
import { callGeminiJSON } from '@/services/gemini';
import type { SupportedLanguage } from '@/types';
import { unstable_cacheLife as cacheLife } from 'next/cache';

const LANG_LABEL: Record<SupportedLanguage, string> = {
  fr: 'French',
  en: 'English',
};

export interface VocabWordDescription {
  /** Everyday PT-BR gloss: the main meaning, not one narrow use. */
  translation: string;
  /** Short English Pexels query that shows that meaning; null for abstract words. */
  imageKeyword: string | null;
}

async function describeVocabWordCached(
  word: string,
  language: SupportedLanguage,
  knownTranslation: string,
): Promise<VocabWordDescription> {
  'use cache';
  cacheLife('weeks');

  const systemPrompt = `You are a careful bilingual lexicographer for Brazilian Portuguese speakers learning ${LANG_LABEL[language]}. Respond with ONLY valid JSON, no markdown, no explanation.`;

  const translationTask = knownTranslation
    ? `The learner's card already says it means "${knownTranslation}". Keep that meaning: copy it to "translation" unless it is plainly wrong for "${word}", in which case write the correct gloss.`
    : `There is NO sentence context. Give the MAIN, most frequent meaning a beginner meets first, as a dictionary would list it first.
- Do not pick a narrow idiom or one special use (e.g. "décrocher" is "tirar do gancho / atender (o telefone)", never only one of those as if it were the whole word; "louer" → "alugar", not "elogiar").
- When the word has two common, clearly different meanings, give both separated by " / ", the most common first (max 2).
- Verbs in the infinitive ("tirar", "atender"), nouns without article, adjectives in the masculine.`;

  const prompt = `${LANG_LABEL[language]} vocabulary card: "${word}".

${translationTask}

Then write "imageKeyword": an English stock-photo search (1 to 3 words) whose photo clearly shows the FIRST meaning of your translation, so a learner looking at the photo guesses the word.
- Concrete nouns: the object itself ("red apple", "train station").
- Verbs: a person doing that exact action ("person answering phone", "man running").
- Adjectives / states: a scene that shows the quality ("tired woman", "crowded street").
- null when no photo can show the meaning (articles, prepositions, conjunctions, pronouns, abstract words such as "cependant", "parce que", "however"). A misleading photo is worse than none.

Respond with ONLY this JSON:
{"translation":"PT-BR gloss","imageKeyword":"english query or null"}

Rules for "translation":
- 1 to 5 words per meaning, no explanation, no parentheses except "(o telefone)"-style objects.
${PT_BR_WORD_TRANSLATION_RULE}
${NATURAL_PT_BR_RULE}`;

  const result = await callGeminiJSON<{ translation?: string; imageKeyword?: string | null }>(
    prompt,
    systemPrompt,
    256,
    0,
    'lightweight',
  );
  const keyword = typeof result?.imageKeyword === 'string' ? result.imageKeyword.trim() : '';
  return {
    translation: normalizeToEverydayPtBr(result?.translation ?? '').trim(),
    imageKeyword: keyword && keyword.toLowerCase() !== 'null' ? keyword.slice(0, 60) : null,
  };
}

/**
 * Gloss + photo query for a word saved without context (the "Completar"
 * button in the vocabulary library). One call answers both, so the photo is
 * searched with the same meaning the card shows, in English, where Pexels'
 * alt texts can be checked against it.
 */
export async function describeVocabWord(
  word: string,
  language: SupportedLanguage,
  knownTranslation?: string,
): Promise<VocabWordDescription | null> {
  try {
    return await describeVocabWordCached(word.trim(), language, knownTranslation?.trim() ?? '');
  } catch (err) {
    console.error('[describeVocabWord] Error:', err);
    return null;
  }
}
