import type { SupportedLanguage } from '@/types';
import { focusNeedsDecisionGuide, focusNeedsTimeline } from '@/lib/grammarBridge/visualPedagogy';
import {
  isVandertrampFocus,
  VANDERTRAMP_ACRONYM,
  VANDERTRAMP_TRAP_HINT,
} from '@/lib/pedagogy/vandertramp';

/**
 * Extra prompt rules when the grammar focus needs exercise types that avoid
 * misleading error-correction highlights (pronoun placement, word order, etc.).
 */
export function buildGrammarFocusExerciseGuidance(
  grammarFocus: string,
  language: SupportedLanguage,
): string {
  const focus = grammarFocus.toLowerCase();

  if (language === 'fr') {
    if (isVandertrampFocus(grammarFocus)) {
      return `
⚠️ AUXILIAR ÊTRE / ${VANDERTRAMP_ACRONYM} — EXERCÍCIO OBRIGATÓRIO ⚠️
- Pelo menos 1 exercício (além do conjugation-speed, se houver) DEVE testar AVOIR vs ÊTRE no passé composé.
- Prefira nesta ordem:
  1. "grammar-trap" ou "bridge-choice" — 3–4 frases; só uma com o auxiliar correto (être com verbo de movimento).
  2. "context-choice" — lacuna no auxiliar: "Je ___ allé au marché." blankWord: "suis" (distratores: "ai", "étais").
  3. "error-correction" — apenas se a correção for TROCAR o auxiliar (ai→suis), sem reordenar palavras.
- Armadilha brasileira: "j'ai allé", "j'ai venu", "j'ai arrivé".
- No campo explanation (feedback pós-erro): cite o mnemônico em 1 linha (ex: "${VANDERTRAMP_TRAP_HINT}").
- Use 2–3 verbos do diálogo/história da lição — NÃO peça para memorizar os 16 de uma vez.
- NÃO use conjugation-speed só no présent: se for conjugação, priorize passé composé (être + particípio).`;
    }

    const isCoi =
      focus.includes('coi') ||
      focus.includes('objeto indireto') ||
      /\blui\b/.test(focus) ||
      focus.includes('leur');

    const isCod =
      focus.includes('cod') ||
      focus.includes('objeto direto') ||
      (focus.includes('le ') && focus.includes('pronome')) ||
      focus.includes(' la ') ||
      focus.includes(' les ');

    const isCliticPlacement = isCoi || isCod;

    const isNegation =
      focus.includes('negation') ||
      focus.includes('negativo') ||
      focus.includes('ne ') ||
      focus.includes(' pas');

    const isAdverbPlacement =
      focus.includes('advérbio') ||
      focus.includes('adverb') ||
      focus.includes('posição') ||
      focus.includes('posicao');

    if (isCliticPlacement) {
      return `
⚠️ PRONOMES CLÍTICOS (COI/COD) — TIPOS DE EXERCÍCIO OBRIGATÓRIOS ⚠️
- NUNCA use "error-correction" quando a correção exige MOVER o pronome antes do verbo.
  Exemplo PROIBIDO: "je parle à lui" → "je lui parle" (destacar "à lui" confunde o aluno).
- PREFIRA nesta ordem:
  1. "sentence-builder" — palavras embaralhadas para montar "je lui parle" / "je le vois".
  2. "grammar-trap" ou "bridge-choice" — 3–4 frases completas; só uma com pronome na posição correta.
  3. "context-choice" — lacuna ANTES do verbo: "Le gérant est là, je ___ parle." blankWord: "lui".
- Armadilha brasileira: manter "à/de + pronome" depois do verbo (calque de "falar com ele / ver ele").`;
    }

    if (isNegation) {
      return `
⚠️ NEGAÇÃO (ne … pas) — EVITE error-correction com reordenação ⚠️
- Não use "error-correction" quando o aluno precisa reposicionar "ne" ou "pas" em relação ao verbo.
- Prefira "sentence-builder" ou "context-choice" com lacuna na posição correta de "ne" / "pas".`;
    }

    if (isAdverbPlacement) {
      return `
⚠️ POSIÇÃO DE ADVÉRBIO — EVITE error-correction com reordenação ⚠️
- Não use "error-correction" quando a correção muda a ordem advérbio + verbo.
- Prefira "sentence-builder" para o aluno montar a ordem correta.
- Em "reverse-translation", use portuguese_sentence com advérbio explícito ("rapidamente", não "rápido" ambíguo após substantivo) quando a tradução-alvo usar advérbio (-ment / vite).`;
    }

    const isDuration =
      focus.includes('pendant') ||
      focus.includes('duração') ||
      focus.includes('duracao');

    if (isDuration) {
      return `
⚠️ PENDANT / DURAÇÃO — LOCALIZAÇÃO PT-BR NOS EXERCÍCIOS ⚠️
- Em reverse-translation e word-bank-translation: prefira portuguese_sentence com "durante + período" (ex: "Eu trabalhei durante duas horas"), não só "por duas horas".
- Em listening-comprehension e bridge-choice: opções/explicações em PT-BR devem usar "durante" quando a ideia for duração equivalente a pendant.`;
    }
  }

  return '';
}

/**
 * Tense / time-reference lessons: the practice must make the learner pick the
 * tense from the story's logic, not only recognise one form.
 */
export function buildTenseChoiceExerciseGuidance(
  grammarFocus: string,
  language: SupportedLanguage,
): string {
  if (!focusNeedsTimeline(grammarFocus)) return '';
  const contrast = focusNeedsDecisionGuide(grammarFocus);
  const aspectLine =
    language === 'fr'
      ? 'PT-BR translations keep the aspect: imparfait → "estava/era/tinha" or -ava/-ia (never "fiquei/foi" for an imparfait), passé composé → pretérito perfeito, plus-que-parfait → "tinha + particípio".'
      : 'PT-BR translations keep the aspect: past continuous → "estava + gerúndio", past perfect → "tinha + particípio".';
  return `
⚠️ TEMPO VERBAL — PRÁTICA DE ESCOLHA ⚠️
- ${aspectLine}
- Prefer "fill-gap-production" as a mini-story: the blank is the VERB, and the sentence gives the infinitive in parentheses, e.g. "Quand je ___ (arriver) à la gare, il pleuvait." blankWord: "suis arrivé".${
    contrast
      ? `
- At least one item must contrast the SAME verb in two tenses decided by its role in the story (e.g. "j'ai attendu deux heures" = bounded block that moves the story vs. "pendant que j'attendais, …" = background).`
      : ''
  }
- In every explanation, name the trigger that decided the tense (déjà, pendant que, soudain, depuis, tous les jours, une heure…).`;
}
