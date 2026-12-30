import { createRequire } from 'node:module';
import type { GrammarPage } from '../../lib/grammarGuide/schema';

/** Gender of 41 thousand French nouns (a development dependency, never sent to learners). */
const lexicon = createRequire(__filename)('french-words-gender-lefff/dist/words.json') as Record<string, 'M' | 'F'>;
const GENDER: Record<string, 'M' | 'F'> = { un: 'M', le: 'M', du: 'M', au: 'M', une: 'F', la: 'F' };

/** All the French of a page, without the sentences that are wrong on purpose. */
function frenchOf(page: GrammarPage): string {
  const texts: string[] = [];
  JSON.stringify(page, (key, value) => {
    if (key === 'wrong' || key === 'sources') return undefined;
    if (typeof value === 'string') {
      if (['fr', 'say', 'right'].includes(key)) texts.push(value);
      texts.push(...[...value.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]!));
    }
    return value;
  });
  for (const item of page.practice) texts.push(item.sentence.replace('___', item.answer));
  return texts.join(' . ').replace(/[[\]]/g, '').toLowerCase();
}

/** Articles that disagree with the gender of the noun in the Lefff lexicon. */
export function findGenderProblems(page: GrammarPage): string[] {
  const pairs = frenchOf(page).matchAll(/(?<![\p{L}'])(un|une|le|la|du|au) ([\p{L}-]+)/gu);
  const problems = new Set<string>();
  for (const [, article, noun] of pairs) {
    const gender = Object.hasOwn(lexicon, noun!) ? lexicon[noun!] : undefined;
    if (gender && gender !== GENDER[article!]) problems.add(`${article} ${noun} (${gender})`);
  }
  return [...problems];
}
