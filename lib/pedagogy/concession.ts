import type { ProficiencyLevel, SupportedLanguage } from '@/types';

/**
 * French concessive structures ("embora / mesmo que / por mais que").
 *
 * A broad focus such as "Estruturas Concessivas Avançadas" names no form, so
 * the hook picked two stray ones (avoir beau + quitte à) and the bridge taught
 * only those. These blocks give every concessive lesson the same map: which
 * tool, which mood after it, and how Portuguese says it.
 */

const CONCESSIVE_FOCUS =
  /concessiv|\bbien que\b|\bquoique\b|\bm[êe]me si\b|quand bien m[êe]me|avoir beau|\bmalgr[ée]\b|en d[ée]pit de/i;

export function isFrenchConcessiveFocus(grammarFocus: string, language: SupportedLanguage): boolean {
  return language === 'fr' && CONCESSIVE_FOCUS.test(grammarFocus);
}

/** C1/C2 "advanced" lessons get the whole family; earlier ones the core trio. */
function wantsFullInventory(grammarFocus: string, level?: ProficiencyLevel): boolean {
  if (level === 'C1' || level === 'C2') return true;
  return /avan[çc]ad|advanced|avanc[ée]/i.test(grammarFocus);
}

/** The model sometimes "translates" même inside a French expression: "quand bien mesmo". */
export function repairFrenchConcessiveTerms(text: string): string;
export function repairFrenchConcessiveTerms(text: string | undefined): string | undefined;
export function repairFrenchConcessiveTerms(text: string | undefined): string | undefined {
  if (!text) return text;
  return text
    .replace(/\bquand bien mesmo\b/gi, (m) => (m[0] === 'Q' ? 'Quand bien même' : 'quand bien même'))
    .replace(/\bquand bien meme\b/gi, (m) => (m[0] === 'Q' ? 'Quand bien même' : 'quand bien même'));
}

/** One line for the hook prompts: the dialogue must show more than one tool. */
export function buildConcessionHookHint(
  grammarFocus: string,
  language: SupportedLanguage,
  level?: ProficiencyLevel,
): string {
  if (!isFrenchConcessiveFocus(grammarFocus, language)) return '';
  const full = wantsFullInventory(grammarFocus, level);
  return full
    ? `CONCESSION: use 2 or 3 DIFFERENT concessive structures (bien que/quoique + subjonctif, même si + indicatif, quand bien même + conditionnel, avoir beau + infinitif, malgré + noun…), one of them "même si" or "bien que". Spread them out with ordinary lines in between so it sounds like two friends talking, not a grammar drill — the lesson teaches the rest of the family later. "quitte à" is NOT a concessive structure for this lesson. In the "grammarFocus" sentence, write the French expressions exactly ("quand bien même", never "quand bien mesmo").`
    : `CONCESSION: contrast bien que/quoique + subjonctif with même si + indicatif (and malgré + noun if it fits). Write French expressions exactly in "grammarFocus".`;
}

const MOOD_TABLE = `1. bien que / quoique + SUBJONCTIF → fato real que você admite. "Bien qu'il soit tard, on continue." = "Embora seja tarde, a gente continua." ("quoique" junto = embora; "quoi que" separado = o que quer que.)
2. même si + INDICATIF (NUNCA subjonctif, NUNCA conditionnel) → fato ou hipótese. "Même s'il pleut, je sors." = "Mesmo que chova, eu saio." Hipótese: "Même s'il pleuvait, je sortirais." = "Mesmo que chovesse, eu sairia."
3. quand bien même + CONDITIONNEL → hipótese extrema, tom formal. "Quand bien même il pleuvrait, je sortirais." = "Ainda que chovesse, eu sairia." A oração principal costuma ir no conditionnel, mas pode ficar no presente ou futuro ("…, je refuse").
4. avoir beau + INFINITIF → esforço real que não adianta. "J'ai beau chercher, je ne trouve pas." = "Por mais que eu procure, não acho." Sem "de", sem particípio, sem "mais" depois da vírgula.
5. si / aussi + ADJETIVO + que + SUBJONCTIF → "Si difficile que ce soit, on doit essayer." = "Por mais difícil que seja, temos que tentar."
6. quel que soit + NOME / quoi que + SUBJONCTIF → "Quelle que soit la décision, …" = "Seja qual for a decisão, …"; "Quoi qu'il dise, …" = "Diga o que disser, …". "quel" concorda com o nome (quelle, quels, quelles).
7. malgré / en dépit de + NOME → "Malgré la crise, …" = "Apesar da crise, …". Depois de malgré vem um nome, não uma frase com verbo.`;

export function buildConcessionBridgeGuidance(
  grammarFocus: string,
  language: SupportedLanguage,
  level?: ProficiencyLevel,
): string {
  if (!isFrenchConcessiveFocus(grammarFocus, language)) return '';
  const full = wantsFullInventory(grammarFocus, level);

  const scope = full
    ? `O TEMA É A FAMÍLIA INTEIRA — o diálogo é só o ponto de partida. Mesmo que o diálogo use só 1-2 estruturas, ensine o quadro abaixo.
- structureFormulas: 4 itens no mínimo, cada um com hint de QUANDO usar: (a) bien que/quoique + subjonctif, (b) même si + indicatif × quand bien même + conditionnel (podem ser 2 itens), (c) avoir beau + infinitif, (d) si/aussi + adj + que + subjonctif OU quel que soit / quoi que.
- explanation: um item diz que modo vem depois de cada uma (subjonctif / indicatif / conditionnel / infinitif / nome com malgré).
- "quitte à" NÃO é o foco (é "nem que", risco aceito). Se estiver no diálogo, no máximo cite em additionalExamples.`
    : `Ensine o contraste central: bien que/quoique + subjonctif × même si + indicatif (e malgré + nome). Se o tema nomeia formas específicas, elas são as principais; o contraste com même si entra como apoio.`;

  return `
⚠️ CONCESSÃO ("embora / mesmo que / por mais que") — MAPA OBRIGATÓRIO ⚠️
${scope}

Quadro de referência (frases corretas; use como modelo):
${MOOD_TABLE}

O PORTUGUÊS É O CONTRÁRIO DO FRANCÊS AQUI (nunca diga "igual ao português"):
- O português põe SUBJUNTIVO depois de "embora / mesmo que / ainda que". O francês só faz isso com bien que/quoique. Depois de "même si" vem indicativo; depois de "quand bien même", conditionnel.
- Tradução fiel: quand bien même + conditionnel → "ainda que / mesmo que + imperfeito do subjuntivo" (viesse, fosse, votassem) — NUNCA "seja / venha / votem". avoir beau → "por mais que + subjuntivo" ("Ils ont beau négocier" = "Por mais que eles negociem").

brazilianTrap — escolha UM destes erros reais (calque do subjuntivo português), como par mínimo:
- "Même s'il soit tard" → "Même s'il est tard" (calque de "mesmo que seja").
- "Quand bien même il vienne" → "Quand bien même il viendrait" (calque de "ainda que venha").
- "Bien qu'il est tard" → "Bien qu'il soit tard".
NÃO use como armadilha erros que brasileiro não comete ("beaucoup" no lugar de "beau", "quitte" sem "à").

decisionGuide "Qual concessiva eu uso?" (perguntas de sim/não, cada forma uma vez):
- "Depois vem só um nome (a crise, o atraso)?" → malgré + nome
- "É uma hipótese que você acha pouco provável?" → quand bien même + conditionnel
- "É um esforço repetido que não adianta?" → avoir beau + infinitif
- otherwise: bien que + subjonctif (fato admitido) — cite même si + indicatif no "when".

retentionCheck: a pergunta obriga a escolher o modo certo depois da conjunção (ex: opções com "même s'il est" / "même s'il soit" / "même s'il serait").`;
}

export function buildConcessionExerciseGuidance(
  grammarFocus: string,
  language: SupportedLanguage,
  level?: ProficiencyLevel,
): string {
  if (!isFrenchConcessiveFocus(grammarFocus, language)) return '';
  const full = wantsFullInventory(grammarFocus, level);
  return `
⚠️ CONCESSÃO — PRÁTICA ⚠️
- ${
    full
      ? 'Os exercícios de gramática usam PELO MENOS 3 estruturas concessivas diferentes do Grammar Bridge (bien que/quoique, même si, quand bien même, avoir beau, si/aussi + adj + que, quel que soit, malgré). Não faça todos com a mesma.'
      : 'Os exercícios de gramática alternam bien que/quoique + subjonctif e même si + indicatif (malgré + nome se couber).'
  }
- Pelo menos 1 exercício de escolha (grammar-trap, bridge-choice ou context-choice) em que o aluno decide o MODO depois da conjunção: même si + indicatif × bien que + subjonctif × quand bien même + conditionnel.
- Opção "errada" precisa estar errada de verdade. O erro fica DEPOIS da conjunção (même si + subjonctif/conditionnel, bien que + indicatif, quand bien même + subjonctif/indicatif, avoir beau + de/particípio). NÃO marque como errada uma frase só porque a oração principal está no presente ou futuro: "Quand bien même il serait d'accord, je refuse" está CERTA.
- Tradução PT-BR fiel ao modo: quand bien même + conditionnel → "ainda que / mesmo que + imperfeito do subjuntivo" (fosse, viesse, votassem), nunca "seja/venha"; bien que → "embora + subjuntivo"; même si + presente → "mesmo que + subjuntivo presente" ou "mesmo se + futuro do subjuntivo"; avoir beau → "por mais que + subjuntivo".
- Em grammar-trap, cada opção tem a SUA tradução (não copie a tradução da certa em todas).
- "quoique" (embora) e "quoi que" (o que quer que) são respostas DIFERENTES: nunca aceite as duas no mesmo exercício.
- Nas explicações, nunca diga que o português usa conditionnel aqui: o português usa subjuntivo. Escreva os termos franceses certos ("quand bien même", nunca "quand bien mesmo").`;
}

/* ── Deterministic checks for model sentences ─────────────────────────── */

/**
 * Conditional = future stem + -ais/-ait/-ions/-iez/-aient. The stems listed here
 * (…er-, …ir-, …rr-, …dr-, …ttr-, aur-, dev-r…) keep the imparfait of -rer verbs
 * ("préparait", "durait", "entrait") out.
 */
const CONDITIONAL_VERB =
  /(?<!\p{L})(?:\p{L}*(?:er|ir|rr|dr|ttr|aur)|\p{L}*(?:dev|cev|viv|suiv|pleuv|mouv)r)(?:ais|ait|ions|iez|aient)(?!\p{L})/iu;
const NOT_A_CONDITIONAL = /(?<!\p{L})(?:attrait|abstrait|distrait|soustrait|extrait|retrait|portrait)(?!\p{L})/giu;

/** The words of the clause right after a conjunction, up to the next comma or full stop. */
function clauseAfter(text: string, conjunction: RegExp): string | null {
  const m = conjunction.exec(text);
  if (!m) return null;
  const rest = text.slice(m.index + m[0].length);
  const end = rest.search(/[,;.!?]/);
  return (end === -1 ? rest : rest.slice(0, end)).replace(/\^\^/g, '');
}

function hasConditional(clause: string): boolean {
  return CONDITIONAL_VERB.test(clause.replace(NOT_A_CONDITIONAL, ' '));
}

/**
 * A sentence presented as correct that breaks the mood rule of its concessive
 * conjunction. Returns the problem, or null.
 */
export function frenchConcessiveMoodError(text: string | undefined): string | null {
  if (!text) return null;
  const afterMemeSi = clauseAfter(text, /(?<!\p{L})m[êe]me s(?:i\s+|['’])/iu);
  if (afterMemeSi !== null && hasConditional(afterMemeSi)) {
    return '"même si" followed by a conditional (même si + indicatif: "même s\'il pleuvait", never "même s\'il pleuvrait")';
  }
  const afterQuandBienMeme = clauseAfter(text, /quand bien m[êe]me\s+/iu);
  if (afterQuandBienMeme !== null && afterQuandBienMeme.trim().split(/\s+/).length >= 2 && !hasConditional(afterQuandBienMeme)) {
    return '"quand bien même" without a conditional in its clause ("quand bien même il viendrait", never "il vienne/vient")';
  }
  return null;
}

const PT_IMPERFECT_SUBJUNCTIVE = /(?<!\p{L})\p{L}{2,}(?:sse|sses|ssem|ssemos)(?!\p{L})/iu;
/** Words ending in -sse that are not an imperfect subjunctive. */
const PT_NOT_SUBJUNCTIVE = /(?<!\p{L})(?:esse|nesse|desse|disse|classe|interesse|posse|tosse|bossa)(?!\p{L})/giu;

/**
 * "Quand bien même il viendrait" translated "ainda que ele venha": Portuguese
 * needs the imperfect subjunctive (viesse) to carry the same unlikely hypothesis.
 */
export function quandBienMemeTranslatedWithoutImperfectSubjunctive(
  target: string,
  portuguese: string,
): boolean {
  if (!/quand bien m[êe]me/i.test(target)) return false;
  if (!portuguese.trim()) return false;
  return !PT_IMPERFECT_SUBJUNCTIVE.test(portuguese.replace(/\^\^/g, '').replace(PT_NOT_SUBJUNCTIVE, ' '));
}

/* ── Practice exercises ───────────────────────────────────────────────── */

type LooseExercise = { type: string; data: unknown };
type Pair = { target: string; portuguese: string };

function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}

function joinTiles(tiles: unknown): string {
  return Array.isArray(tiles) ? tiles.filter((t) => typeof t === 'string').join(' ').replace(/\s+([,.!?;:])/g, '$1') : '';
}

function fillBlank(sentence: string, answer: string): string {
  return sentence.replace(/_{2,}/, answer);
}

/** The answer key (sentence the app treats as right) and its PT-BR prompt/translation. */
function answerKeyPairs(type: string, d: Record<string, unknown>): Pair[] {
  const pairs: Pair[] = [];
  const add = (target: string, ...pts: unknown[]) => {
    if (!target) return;
    for (const pt of pts) if (str(pt)) pairs.push({ target, portuguese: str(pt) });
    if (!pts.some((pt) => str(pt))) pairs.push({ target, portuguese: '' });
  };
  switch (type) {
    case 'reverse-translation':
    case 'translation-with-constraint':
      add(str(d.target_translation), d.portuguese_sentence);
      break;
    case 'sentence-builder':
    case 'word-bank-translation':
      add(joinTiles(d.correctOrder) || str(d.french_sentence), d.portuguese_sentence, d.translation);
      break;
    case 'error-correction':
      add(str(d.corrected_sentence), d.translation);
      break;
    case 'fill-gap-production':
    case 'context-choice':
      if (str(d.sentence) && str(d.blankWord)) add(fillBlank(str(d.sentence), str(d.blankWord)), d.translation);
      break;
    case 'grammar-trap': {
      const options = Array.isArray(d.options) ? (d.options as Array<Record<string, unknown>>) : [];
      const right = options.find((o) => o?.isCorrect === true);
      if (right) add(str(right.sentence), right.translation);
      break;
    }
    case 'bridge-choice': {
      const options = Array.isArray(d.options) ? (d.options as Array<Record<string, unknown>>) : [];
      const right = typeof d.correctIndex === 'number' ? options[d.correctIndex] : undefined;
      if (right) add(str(right.sentence), right.translation);
      break;
    }
  }
  return pairs;
}

const CONCESSIVE_OPENER = /(?<!\p{L})(?:quand bien m[êe]me\s+|bien qu(?:e\s+|['’])|quoiqu(?:e\s+|['’])|m[êe]me s(?:i\s+|['’]))/iu;

/** The conjunction + its clause (up to the comma), normalised, or null. */
function concessiveClause(sentence: string): string | null {
  const m = CONCESSIVE_OPENER.exec(sentence);
  if (!m) return null;
  const clause = clauseAfter(sentence, CONCESSIVE_OPENER);
  return clause === null ? null : `${m[0]}${clause}`.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, ' ').trim();
}

/**
 * A French practice exercise that would teach a concessive structure wrong.
 * Returns the reason, or null when the exercise is fine (or not concessive).
 */
export function concessiveExerciseProblem(ex: LooseExercise): string | null {
  if (!ex?.data || typeof ex.data !== 'object') return null;
  const d = ex.data as Record<string, unknown>;

  for (const pair of answerKeyPairs(ex.type, d)) {
    const moodError = frenchConcessiveMoodError(pair.target);
    if (moodError) return `answer key: ${moodError}`;
    if (pair.portuguese && quandBienMemeTranslatedWithoutImperfectSubjunctive(pair.target, pair.portuguese)) {
      return 'PT-BR for "quand bien même" + conditionnel lacks the imperfect subjunctive ("ainda que ele viesse", not "venha")';
    }
  }

  for (const key of ['explanation', 'constraint_explanation', 'trapRule', 'explanationPt', 'hint']) {
    if (claimsConcessiveMoodMatchesPortuguese(str(d[key]))) {
      return `${key} says the French mood works "like Portuguese" (Portuguese uses the subjunctive there)`;
    }
  }

  // After "quand bien même …," the main clause may be in the present: "le soldat refuse" is
  // not an error, so an error-correction that only conditionalises it teaches a false rule.
  if (ex.type === 'error-correction') {
    const wrong = str(d.sentence_with_error);
    const errorWord = str(d.error_word);
    const opener = /quand bien m[êe]me\s+/iu.exec(wrong);
    if (opener && errorWord) {
      const clause = clauseAfter(wrong, /quand bien m[êe]me\s+/iu) ?? '';
      const clauseEnd = opener.index + opener[0].length + clause.length;
      const errorAt = wrong.indexOf(errorWord, clauseEnd);
      if (hasConditional(clause) && errorAt > clauseEnd && hasConditional(str(d.correct_word))) {
        return 'error-correction "fixes" the main clause after quand bien même into a conditional, but the present there is correct';
      }
    }
  }

  // "quoi que" (whatever) and "quoique" (although) are different answers.
  const answers = [str(d.blankWord), ...(Array.isArray(d.acceptable_variants) ? d.acceptable_variants.map(str) : [])]
    .map((a) => a.toLowerCase());
  if (answers.some((a) => /^quoi qu/.test(a)) && answers.some((a) => /^quoiqu/.test(a))) {
    return '"quoi que" and "quoique" accepted as the same answer';
  }

  // A wrong option with the very same concessive clause as the right one only changes
  // the main clause, whose tense is free ("Bien que le traité prévoie des aides, le doute
  // persistait" is correct too), so the item has two right answers.
  if (ex.type === 'grammar-trap' || ex.type === 'bridge-choice') {
    const options = Array.isArray(d.options) ? (d.options as Array<Record<string, unknown>>) : [];
    const rightIndex =
      ex.type === 'grammar-trap'
        ? options.findIndex((o) => o?.isCorrect === true)
        : typeof d.correctIndex === 'number'
          ? d.correctIndex
          : -1;
    const rightClause = rightIndex >= 0 ? concessiveClause(str(options[rightIndex]?.sentence)) : null;
    if (rightClause) {
      const ambiguous = options.some(
        (o, i) => i !== rightIndex && concessiveClause(str(o?.sentence)) === rightClause,
      );
      if (ambiguous) {
        return 'a "wrong" option keeps the right concessive clause and only changes the main clause, which is also correct';
      }
    }
  }
  return null;
}

/**
 * The two tools every concessive lesson must contrast: bien que/quoique (+ subjonctif)
 * and même si (+ indicatif). Returns the ones the bridge never teaches.
 */
export function missingConcessiveEssentials(bridge: {
  insight?: string;
  explanation?: string[] | string;
  structureFormulas?: Array<{ label?: string; formula?: string; hint?: string; example?: { target?: string } }>;
  patterns?: Array<{ label?: string; target?: string }>;
  decisionGuide?: { questions?: Array<{ yesForm?: string }>; otherwise?: { form?: string; when?: string } };
}): string[] {
  const text = [
    bridge.insight,
    ...(Array.isArray(bridge.explanation) ? bridge.explanation : [bridge.explanation]),
    ...(bridge.structureFormulas ?? []).flatMap((f) => [f.label, f.formula, f.hint, f.example?.target]),
    ...(bridge.patterns ?? []).flatMap((p) => [p.label, p.target]),
    ...(bridge.decisionGuide?.questions ?? []).map((q) => q.yesForm),
    bridge.decisionGuide?.otherwise?.form,
    bridge.decisionGuide?.otherwise?.when,
  ]
    .filter((t): t is string => typeof t === 'string')
    .join(' \n ');
  const missing: string[] = [];
  if (!/(?<!\p{L})(?:bien qu|quoiqu)/iu.test(text)) missing.push('bien que / quoique + subjonctif');
  if (!/(?<!\p{L})m[êe]me s(?:i(?!\p{L})|['’])/iu.test(text)) missing.push('même si + indicatif');
  return missing;
}

/**
 * "même si pede indicativo, igualzinho ao português ('mesmo que chova')": the
 * opposite is true — Portuguese puts a subjunctive where French does not.
 */
export function claimsConcessiveMoodMatchesPortuguese(text: string | undefined): boolean {
  if (!text) return false;
  return text
    .split(/(?<=[.!?])\s+/)
    .some(
      (sentence) =>
        /m[êe]me si|quand bien m[êe]me|bien que|quoique|avoir beau|conditionnel|condicional|indicati/i.test(sentence) &&
        /(igualzinho|igual(?:\s+a|\s+ao|\s+no|\s+como)?|mesmo jeito|exatamente como|espelhando|assim como no)[^.]{0,40}portugu/i.test(sentence) &&
        // "o francês NÃO usa subjuntivo com même si igualzinho ao português" says the right thing.
        !/(?<!\p{L})(?:não|nao|nunca|nem|diferente|ao contrário)(?!\p{L})/iu.test(sentence),
    );
}
