import type { LessonTag, ProficiencyLevel, SupportedLanguage } from '@/types';

/**
 * Where the French dialogue happens. The same locale drives the TTS accent,
 * so a Québec voice never reads Parisian slang (and the other way around).
 */
export type DialogueLocale = 'fr-FR' | 'fr-CA' | 'en-US';

const QUEBEC_HINT = /qu[ée]bec|montr[ée]al|qu[ée]b[ée]cois|canad/i;
const FRANCE_HINT = /\bparis|marseille|lyon|france|bordeaux|toulouse|lille|nice\b/i;

/**
 * Picks the place of the scene. A theme that names Québec (or France) wins;
 * otherwise France / Québec at random, like the TTS used to do.
 */
export function pickDialogueLocale(
  language: SupportedLanguage,
  context: string,
  random: () => number = Math.random,
): DialogueLocale {
  if (language !== 'fr') return 'en-US';
  const hasQc = QUEBEC_HINT.test(context);
  const hasFr = FRANCE_HINT.test(context);
  if (hasQc && !hasFr) return 'fr-CA';
  if (hasFr && !hasQc) return 'fr-FR';
  return random() < 0.5 ? 'fr-FR' : 'fr-CA';
}

/** Region of a native-phrase bank entry that may appear in this locale's dialogue. */
export function phraseRegionFits(region: 'fr' | 'qc' | 'both', locale?: DialogueLocale): boolean {
  if (!locale || locale === 'en-US') return true;
  if (region === 'both') return true;
  return locale === 'fr-CA' ? region === 'qc' : region === 'fr';
}

/** Setting + regional speech for the scene, so the dialogue sounds like one real place. */
export function dialogueLocaleGuidance(locale: DialogueLocale, level: ProficiencyLevel): string {
  if (locale === 'fr-CA') {
    const beginner = level === 'A1';
    return `SETTING — QUÉBEC: the scene happens in Montréal or Québec City (a dépanneur, the métro, a café on Mont-Royal, a bureau, an appartement in Rosemont…). Both speakers are Québécois.
- Use everyday Québec French: déjeuner = breakfast, dîner = lunch, souper = dinner, la fin de semaine, magasiner, c'est correct, tantôt, mon chum / ma blonde, un char (B1+), pas pire, ben là.${beginner ? ' A1: keep it light — standard words plus one or two of these.' : ''}
- "Tu" questions can take "-tu": "T'as-tu faim ?", "Tu viens-tu ?" (A2+, at most once).
- NEVER France-only slang: "le taf", "grave", "ouf", "meuf", "kiffer", "le week-end", "trop bien" every line.
- Prices in Canadian dollars, places and habits from Québec (the STM, Tim Hortons, poutine, -20 °C in January).`;
  }
  if (locale === 'fr-FR') {
    return `SETTING — FRANCE: the scene happens in a real French city (Paris, Lyon, Marseille, Lille…): a boulangerie, the métro, a terrasse, a bureau, a flat share.
Both speakers are French. Places and habits from France, but every price in Canadian dollars ("dollars"), never in euros.
- NEVER Québec-only words: "dépanneur", "magasiner", "char", "blonde/chum", "tantôt", "dîner" for lunch, "fin de semaine", "-tu" questions, "icitte".`;
  }
  return '';
}

/**
 * The core realism contract. Short on purpose: the model follows a few
 * concrete rules with examples better than a long checklist.
 */
export function realConversationContract(language: SupportedLanguage, tag: LessonTag): string {
  const fr = language === 'fr';
  const exampleBad = fr
    ? `❌ BAD — the question is ignored:
Camille: "Tu rentres à quelle heure ce soir ?"
Hugo: "Ah bon ?" ← not an answer
Camille: "On mange des pâtes ?"
Hugo: "J'aime bien le cinéma." ← ignores the question, new topic`
    : `❌ BAD — the question is ignored:
Emma: "What time are you back tonight?"
Jake: "Really?" ← not an answer
Emma: "Pasta for dinner?"
Jake: "I like movies." ← ignores the question, new topic`;
  const exampleGood = fr
    ? `✅ GOOD — each question gets a real answer:
Camille: "Tu rentres à quelle heure ce soir ?"
Hugo: "Vers huit heures. Pourquoi ?"
Camille: "Je fais des pâtes. T'en veux ?"
Hugo: "Ouais, carrément. J'achète du pain en passant ?"
Camille: "Ouais, une baguette."
Hugo: "OK. À ce soir."`
    : `✅ GOOD — each question gets a real answer:
Emma: "What time are you back tonight?"
Jake: "Around eight. Why?"
Emma: "I'm making pasta. Want some?"
Jake: "Yeah, for sure. Should I grab bread on the way?"
Emma: "Yeah, a baguette."
Jake: "Okay. See you tonight."`;

  const sceneCard = tag === 'MISS'
    ? `Before writing, decide (do not output): where exactly the learner is, what they need, and what the local knows or has that solves it.`
    : `Before writing, decide (do not output): where they are right now, how they know each other, what each one WANTS in this moment, and one small real problem or choice. The conversation exists because of that want.`;

  return `REAL CONVERSATION — the most important rule:
- ${sceneCard}
- Write what two native speakers would really say in that moment, not a lesson. Nobody explains what both already know.
- EVERY QUESTION GETS A REAL ANSWER in the next line: a "where" gets a place, a "when" gets a time, a "how much" gets a price, a yes/no gets yes/no plus a detail. Allowed: one short clarifying question ("Laquelle ?" / "Which one?") — then the answer comes right after.
- A short reaction ("Ah bon ?", "Ouais.", "Carrément.") NEVER replaces the answer to a question. Use it only after news or a statement.
- No new topic until the current question or problem is settled. Do not end on an open question.
- If you need more lines, add a real next step of the same situation (a detail, a small problem, a change of plan). Never pad with filler or a second unrelated question.
${exampleBad}
${exampleGood}`;
}

const WH_QUESTION_FR =
  /(?<!\p{L})(où|quand|combien|pourquoi|comment|qui|quel(le)?s?|lequel|laquelle|lesquel(le)?s|qu['’]est-ce|quoi|à quelle heure)(?!\p{L})/iu;
const WH_QUESTION_EN = /\b(where|when|how much|how many|how|why|who|which|what time|what)\b/i;

/** Lines that react but carry no information — never an answer to a where/when/how question. */
const NON_ANSWER_REACTIONS = new Set([
  'ah bon', 'ah ouais', 'ah oui', 'ouais', 'oui', 'non', 'nan', 'carrement', 'grave', 'ca marche',
  'trop bien', 'genial', 'serieux', 'ouf', "d'accord", 'dac', 'ok', 'okay', 'cool', 'super',
  'parfait', 'top', 'trop cool', "c'est vrai", 'vraiment', 'ah', 'oh', 'bof', "c'est correct",
  'pas pire', 'tiguidou', 'yeah', 'yes', 'no', 'nah', 'really', 'no way', 'got it', 'sure', 'nice',
  'great', 'perfect', 'right', 'wow', 'oh really', 'awesome', 'sounds good', 'ah ok', 'ah okay',
]);

function normalizeLine(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[«»"“”!?.…,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function lineContents(dialogue: string): Array<{ speaker: string; text: string }> {
  return dialogue
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const m = line.match(/^([^:]{1,30}):\s*(.*)$/);
      return m
        ? { speaker: m[1].trim(), text: m[2].replace(/^["“«]\s*|\s*["”»]$/g, '').trim() }
        : { speaker: '', text: line };
    })
    .filter((l) => l.text.length > 0);
}

/** The last question in a line ("Vers huit heures. Pourquoi ?" → "Pourquoi ?"). */
function lastQuestion(text: string): string | null {
  if (!text.includes('?')) return null;
  const parts = text.split(/(?<=[.!?…])\s+/);
  for (let i = parts.length - 1; i >= 0; i--) {
    if (parts[i].includes('?')) return parts[i];
  }
  return null;
}

/**
 * Local gate (no API call) for the break that hurts immersion most: a question
 * that the other speaker does not answer.
 */
export function unansweredQuestionBreaks(dialogue: string): string[] {
  const lines = lineContents(dialogue);
  if (lines.length < 2) return [];
  const breaks: string[] = [];

  for (let i = 0; i < lines.length - 1; i++) {
    const question = lastQuestion(lines[i].text);
    if (!question) continue;
    // "Tu viens ou quoi ?" / "How about pizza?" are yes/no or suggestions, not info questions.
    const probe = question.replace(/\bou quoi\b|\bn['’]importe quoi\b|\b(how|what) about\b|\bwhy not\b/gi, '');
    // "Thé ou café ?" asks for a choice: "Ouais." does not answer it. "…ou pas ?" is yes/no.
    const isChoice = /(?<!\p{L})(ou|or)(?!\p{L})(?!\s+(pas|non|not))/iu.test(probe);
    const isWh = isChoice || WH_QUESTION_FR.test(probe) || WH_QUESTION_EN.test(probe);
    if (!isWh) continue;
    const reply = normalizeLine(lines[i + 1].text);
    const replyWords = reply.split(' ').filter(Boolean);
    const onlyReaction =
      replyWords.length <= 3 && (NON_ANSWER_REACTIONS.has(reply) || replyWords.every((w) => NON_ANSWER_REACTIONS.has(w)));
    if (onlyReaction) {
      breaks.push(
        `Line ${i + 2} ("${lines[i + 1].text}") does not answer the question in line ${i + 1} ("${question.trim()}"). Answer it with the information asked.`,
      );
    }
  }

  const last = lines[lines.length - 1];
  if (last.text.trim().endsWith('?')) {
    breaks.push(`The dialogue ends on an unanswered question ("${last.text}"). End with the answer or a decision.`);
  }

  return breaks;
}
