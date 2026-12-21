/**
 * Forms keep their accents and are compared with them, so "à" is never
 * read as "a" (avoir) nor "du" as "dû" (devoir).
 *
 * Present-tense and participle forms of common irregular verbs that do not
 * start like their infinitive ("suis" → être, "vais" → aller, "went" → go),
 * so a new verb is highlighted in the dialogue whatever form it takes.
 */
const IRREGULAR_FORMS: Record<string, string[]> = {
  // French
  etre: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont', 'été', 'étais', 'était', 'étions', 'étiez', 'étaient', 'serai', 'sera', 'serons', 'serez', 'seront', 'serais', 'serait', 'sois', 'soit', 'soyons', 'soyez', 'soient'],
  avoir: ['ai', 'as', 'a', 'avons', 'avez', 'ont', 'eu', 'aurai', 'aura', 'aurons', 'aurez', 'auront', 'aurais', 'aurait', 'aie', 'ait', 'ayons', 'ayez', 'aient'],
  aller: ['vais', 'vas', 'va', 'vont', 'irai', 'ira', 'irons', 'irez', 'iront', 'irais', 'irait', 'aille', 'ailles', 'aillent'],
  faire: ['fais', 'fait', 'faisons', 'faites', 'font', 'ferai', 'fera', 'ferons', 'ferez', 'feront', 'ferais', 'ferait', 'fasse', 'fassent'],
  pouvoir: ['peux', 'peut', 'pouvons', 'pouvez', 'peuvent', 'pu', 'pourrai', 'pourra', 'pourrais', 'pourrait', 'puisse'],
  vouloir: ['veux', 'veut', 'voulons', 'voulez', 'veulent', 'voudrais', 'voudrait', 'voudrions', 'voudriez', 'voudrai', 'veuille'],
  devoir: ['dois', 'doit', 'devons', 'devez', 'doivent', 'dû', 'devrai', 'devrais', 'devrait'],
  savoir: ['sais', 'sait', 'savons', 'savez', 'savent', 'su', 'saurai', 'saurais', 'sache'],
  venir: ['viens', 'vient', 'venons', 'venez', 'viennent', 'venu', 'venue', 'viendrai', 'viendra'],
  tenir: ['tiens', 'tient', 'tiennent', 'tenu', 'tiendrai'],
  prendre: ['prends', 'prend', 'prenons', 'prenez', 'prennent', 'pris', 'prise'],
  mettre: ['mets', 'met', 'mis', 'mise'],
  voir: ['vois', 'voit', 'voyons', 'voyez', 'voient', 'vu', 'verrai', 'verra'],
  dire: ['dis', 'dit', 'disons', 'dites', 'disent'],
  boire: ['bois', 'boit', 'buvons', 'buvez', 'boivent', 'bu'],
  // English
  be: ['am', 'is', 'are', 'was', 'were', 'been', 'being'],
  have: ['has', 'had', 'having'],
  do: ['does', 'did', 'done', 'doing'],
  go: ['goes', 'went', 'gone', 'going'],
  get: ['gets', 'got', 'gotten', 'getting'],
  make: ['makes', 'made', 'making'],
  take: ['takes', 'took', 'taken', 'taking'],
  see: ['sees', 'saw', 'seen', 'seeing'],
  come: ['comes', 'came', 'coming'],
  buy: ['buys', 'bought', 'buying'],
  bring: ['brings', 'brought', 'bringing'],
  think: ['thinks', 'thought', 'thinking'],
  eat: ['eats', 'ate', 'eaten', 'eating'],
  drink: ['drinks', 'drank', 'drunk', 'drinking'],
  give: ['gives', 'gave', 'given', 'giving'],
  pay: ['pays', 'paid', 'paying'],
  say: ['says', 'said', 'saying'],
  tell: ['tells', 'told', 'telling'],
  leave: ['leaves', 'left', 'leaving'],
  find: ['finds', 'found', 'finding'],
  feel: ['feels', 'felt', 'feeling'],
  know: ['knows', 'knew', 'known', 'knowing'],
};

/** Lower case, French elision dropped ("j'ai" → "ai"); accents kept. */
function normalizeVerbToken(value: string): string {
  return value.normalize('NFC').toLowerCase().replace(/^\p{L}+['’]/u, '').trim();
}

function infinitiveKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/^(to|se)\s+/, '')
    .replace(/^s['’]/, '');
}

/** True when the token is an irregular form of one of the infinitives. */
export function isIrregularFormOf(token: string, infinitives: string[]): boolean {
  const form = normalizeVerbToken(token);
  if (!form) return false;
  return infinitives.some((infinitive) => IRREGULAR_FORMS[infinitiveKey(infinitive)]?.includes(form) ?? false);
}
