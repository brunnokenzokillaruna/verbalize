'use server';

import { callGeminiJSON } from '@/services/gemini';
import type { SupportedLanguage, VocabWordClass } from '@/types';
import { unstable_cacheLife as cacheLife } from 'next/cache';

const LANG_LABEL: Record<SupportedLanguage, string> = {
  fr: 'French',
  en: 'English',
};

const CLASSES = new Set<VocabWordClass>(['verb', 'word', 'expression']);

async function classifyChunkCached(
  words: string[],
  language: SupportedLanguage,
): Promise<Record<string, VocabWordClass>> {
  'use cache';
  cacheLife('weeks');

  const systemPrompt = `You classify ${LANG_LABEL[language]} vocabulary items for a language app. Respond with ONLY valid JSON, no markdown.`;
  const prompt = `Classify each item:
- "verb": a verb in any form, including pronominal verbs ("se lever", "s'installer") and English phrasal verbs ("give up", "look for").
- "word": one noun, adjective, adverb, pronoun, preposition, number or other single word that is not a verb. A noun with its article ("la gare") is still "word".
- "expression": a fixed phrase, idiom, greeting or sentence chunk ("ça marche", "il y a", "how are you", "à bientôt").

Items: ${JSON.stringify(words)}

Respond with ONLY: {"<item exactly as given>": "verb" | "word" | "expression", ...}`;

  const raw = await callGeminiJSON<Record<string, string>>(prompt, systemPrompt, 2048, 0, 'lightweight');
  const out: Record<string, VocabWordClass> = {};
  for (const [word, value] of Object.entries(raw ?? {})) {
    const cls = String(value).trim().toLowerCase() as VocabWordClass;
    if (CLASSES.has(cls)) out[word.trim()] = cls;
  }
  return out;
}

/**
 * Sorts saved vocabulary into verb / word / expression, for learners whose
 * older items were stored without that (every "vocabulário novo" was saved as
 * a noun). Returns only the items Gemini answered; the rest stay unclassified
 * and are tried again on a later visit.
 */
export async function classifyVocabWords(
  words: string[],
  language: SupportedLanguage,
): Promise<Record<string, VocabWordClass>> {
  const unique = [...new Set(words.map((word) => word.trim()).filter(Boolean))];
  const result: Record<string, VocabWordClass> = {};
  for (let index = 0; index < unique.length; index += 40) {
    const chunk = unique.slice(index, index + 40).sort();
    try {
      Object.assign(result, await classifyChunkCached(chunk, language));
    } catch (err) {
      console.error('[classifyVocabWords] Error:', err);
    }
  }
  return result;
}
