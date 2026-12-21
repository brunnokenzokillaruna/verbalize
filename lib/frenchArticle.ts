/**
 * French nouns are taught with their definite article ("le poste", "la
 * gare", "l'expérience", "les lunettes"). Drops that article, so lookups,
 * photos and A–Z order go by the noun itself.
 */
export function stripDefiniteArticle(word: string): string {
  return word
    .trim()
    .replace(/^l['’]\s*/i, '')
    .replace(/^(?:le|la|les)\s+/i, '');
}

/** "le poste", "l'hôtel", "les lunettes" → true; "poste", "rapide" → false. */
export function hasDefiniteArticle(word: string): boolean {
  return stripDefiniteArticle(word) !== word.trim();
}
