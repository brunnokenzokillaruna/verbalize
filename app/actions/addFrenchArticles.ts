'use server';

import { callGeminiJSON } from '@/services/gemini';
import { hasDefiniteArticle, stripDefiniteArticle } from '@/lib/frenchArticle';
import { unstable_cacheLife as cacheLife } from 'next/cache';

function sameNoun(withArticle: string, bare: string): boolean {
  const norm = (text: string) => text.trim().toLowerCase().replace(/’/g, "'");
  return norm(stripDefiniteArticle(withArticle)) === norm(bare);
}

async function articlesChunkCached(words: string[]): Promise<Record<string, string>> {
  'use cache';
  cacheLife('weeks');

  const systemPrompt = 'You are a French teacher preparing vocabulary for a language app. Respond with ONLY valid JSON, no markdown.';
  const prompt = `For each French item, decide whether it is a noun. If it is a noun, write it with its definite article so a learner sees the gender: "le" or "la", "l'" before a vowel or mute h ("l'hôtel", but "le héros"), "les" only for nouns that are used in the plural ("les lunettes") or are given in the plural. Keep the item's own spelling and number exactly. If it is not a noun (adjective, adverb, verb, pronoun, number, phrase), answer "".

Items: ${JSON.stringify(words)}

Respond with ONLY: {"<item exactly as given>": "<item with its article>" | "", ...}
Example: {"poste": "le poste", "gare": "la gare", "expérience": "l'expérience", "rapide": ""}`;

  const raw = await callGeminiJSON<Record<string, string>>(prompt, systemPrompt, 2048, 0, 'lightweight');
  const out: Record<string, string> = {};
  for (const [word, value] of Object.entries(raw ?? {})) {
    const key = word.trim();
    const answer = String(value ?? '').trim().replace(/’/g, "'");
    if (!answer) {
      out[key] = '';
      continue;
    }
    // Only accept the same word with le / la / l' / les in front of it, and
    // keep the saved spelling of the word itself.
    if (!hasDefiniteArticle(answer) || !sameNoun(answer, key)) continue;
    const article = answer.slice(0, answer.length - stripDefiniteArticle(answer).length).trim().toLowerCase();
    out[key] = article === "l'" ? `l'${key}` : `${article} ${key}`;
  }
  return out;
}

/**
 * Gives saved French nouns their definite article ("poste" → "le poste"), for
 * words learned before lessons started teaching the article. Returns, for
 * each word Gemini answered, the word with its article, or "" when it is not
 * a noun; words it did not answer are left out and tried again later.
 */
export async function addFrenchArticles(words: string[]): Promise<Record<string, string>> {
  const unique = [...new Set(words.map((word) => word.trim()).filter(Boolean))];
  const result: Record<string, string> = {};
  for (let index = 0; index < unique.length; index += 40) {
    const chunk = unique.slice(index, index + 40).sort();
    try {
      Object.assign(result, await articlesChunkCached(chunk));
    } catch (err) {
      console.error('[addFrenchArticles] Error:', err);
    }
  }
  return result;
}
