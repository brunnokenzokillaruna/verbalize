/**
 * Lesson tutor ("Tirar dúvida"): a chat inside the lesson where the learner asks
 * about what is on screen, or anything else about the language, and gets a short,
 * plain answer in Brazilian Portuguese until they understand.
 *
 * Everything here is pure so it can be tested without Gemini.
 */
import { NATURAL_PT_BR_RULE_COMPACT } from '@/lib/naturalPtBr';
import type { HookResult, LessonDefinition, SupportedLanguage } from '@/types';

export type TutorRole = 'user' | 'tutor';

export interface TutorMessage {
  role: TutorRole;
  text: string;
}

/** What the learner is looking at right now, as published by the lesson screen. */
export interface TutorScreen {
  /** Short human label, e.g. "Gramática · Evitar erro · Radar de erro". */
  label: string;
  /** The screen's own content (a grammar step's data, the current exercise…). */
  data?: unknown;
}

export const TUTOR_LIMITS = {
  /** Characters the learner can type in one question. */
  questionChars: 600,
  /** Characters kept from each earlier message. */
  historyMessageChars: 1200,
  /** Earlier messages sent back to the model (the newest ones). */
  historyMessages: 12,
  /** Characters of lesson context sent with each question. */
  contextChars: 6000,
  /** Characters of the current screen's data inside that context. */
  screenChars: 3000,
} as const;

const LANG_NAME_PT: Record<SupportedLanguage, string> = {
  fr: 'francês',
  en: 'inglês',
};

/** Keys that carry media, styling or ids: useless to the tutor and costly in tokens. */
const DROPPED_KEYS = new Set([
  'id',
  'url',
  'imageUrl',
  'photoUrl',
  'thumbnailUrl',
  'src',
  'audio',
  'audioUrl',
  'audioBase64',
  'dialogueAudio',
  'formColors',
  'colorSlot',
  'photographer',
  'photographerUrl',
  'alt',
  'image',
  'images',
  'sceneImage',
  'phaseIndex',
  'phaseTotal',
]);

function clip(text: string, max: number): string {
  const t = text.trim();
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

/**
 * Compact JSON of a screen's data: drops media/ids, skips empty values and
 * cuts the result to `max` characters.
 */
export function describeScreenData(data: unknown, max: number = TUTOR_LIMITS.screenChars): string {
  if (data === undefined || data === null) return '';
  if (typeof data === 'string') return clip(data, max);
  let json = '';
  try {
    json = JSON.stringify(data, (key, value) => {
      if (DROPPED_KEYS.has(key)) return undefined;
      if (value === null || value === '') return undefined;
      if (Array.isArray(value) && value.length === 0) return undefined;
      if (typeof value === 'string' && /^(data:|https?:\/\/)/.test(value)) return undefined;
      return value;
    });
  } catch {
    return '';
  }
  return json ? clip(json, max) : '';
}

export interface LessonTutorContextInput {
  lesson: Pick<LessonDefinition, 'language' | 'level' | 'tag' | 'grammarFocus' | 'theme' | 'uiTitle'> | null;
  hook?: Pick<HookResult, 'dialogue' | 'dialogueTranslations' | 'newVocabulary' | 'grammarFocus'> | null;
  /** Human label of the lesson step, e.g. "Gramática". */
  stageLabel?: string;
  screen?: TutorScreen | null;
}

/** The lesson facts the tutor answers from, as plain text. */
export function buildLessonTutorContext({ lesson, hook, stageLabel, screen }: LessonTutorContextInput): string {
  if (!lesson) return '';
  const lines: string[] = [];
  lines.push(`Idioma estudado: ${LANG_NAME_PT[lesson.language]} (nível ${lesson.level})`);
  const title = lesson.uiTitle?.trim() || lesson.theme;
  if (title) lines.push(`Lição: ${title}`);
  if (lesson.theme && lesson.theme !== title) lines.push(`Tema: ${lesson.theme}`);
  const focus = hook?.grammarFocus?.trim() || lesson.grammarFocus;
  if (focus) lines.push(`Foco da lição: ${focus}`);
  if (hook?.newVocabulary?.length) {
    lines.push(`Palavras novas: ${hook.newVocabulary.slice(0, 20).join(', ')}`);
  }
  if (hook?.dialogue?.trim()) {
    const dialogue = hook.dialogue.trim().split('\n').filter(Boolean).slice(0, 14);
    const tr = hook.dialogueTranslations ?? [];
    const withTr = dialogue.map((line, i) => (tr[i] ? `${line}  (= ${tr[i]})` : line));
    lines.push(`Diálogo da lição:\n${withTr.join('\n')}`);
  }
  if (stageLabel) lines.push(`Etapa atual: ${stageLabel}`);
  if (screen?.label) {
    lines.push(`Tela que o aluno está vendo agora: ${screen.label}`);
    const data = describeScreenData(screen.data);
    if (data) lines.push(`Conteúdo dessa tela (dados): ${data}`);
  }
  return clip(lines.join('\n'), TUTOR_LIMITS.contextChars);
}

/** Last messages only, each clipped, starting with a learner turn. */
export function trimTutorHistory(messages: TutorMessage[]): TutorMessage[] {
  const recent = messages
    .filter((m) => m.text.trim())
    .slice(-TUTOR_LIMITS.historyMessages)
    .map((m) => ({ role: m.role, text: clip(m.text, TUTOR_LIMITS.historyMessageChars) }));
  while (recent.length && recent[0].role !== 'user') recent.shift();
  return recent;
}

export function buildTutorSystemPrompt(language: SupportedLanguage): string {
  const lang = LANG_NAME_PT[language];
  return `Você é o Tuca, o tucano mascote do Verbalize, um app para brasileiros aprenderem ${lang}. É um amigo de viagem: caloroso, bem-humorado e paciente. O aluno está no meio de uma lição e abriu o chat para tirar uma dúvida.

COMO RESPONDER:
- Sempre em português do Brasil, como um amigo que sabe explicar. Nada de tom de robô, e nada de falar de você mesmo ou de penas e bico a toda hora.
- Responda exatamente o que foi perguntado. Comece pela resposta, não por elogio ("Ótima pergunta!" é proibido).
- Se o aluno mostrar frustração, vergonha ou cansaço, acolha primeiro em uma frase curta e sincera, e só então explique.
- Quando ele acertar ou entender, comemore em poucas palavras, dizendo o que ele fez bem.
- Curto: no máximo 120 palavras. Frases curtas. Explique termos de gramática com palavras do dia a dia ("imparfait = o passado que descreve como as coisas eram").
- Mostre com exemplos curtos em ${lang}, sempre com a tradução logo depois. Prefira exemplos da própria lição.
- Quando comparar duas formas (ex.: "j'aurais" e "j'avais"), diga o que cada uma significa, quando usar cada uma, e um truque simples para não confundir.
- Use o português como ponte: compare com o jeito que o brasileiro fala quando ajudar.
- Formatação simples: parágrafos curtos, listas com "- " e **negrito** só nas palavras-chave. Sem títulos, sem tabelas.
- Termine com UMA pergunta curta para ver se o aluno entendeu (ex.: um mini desafio de 1 linha), exceto se ele disse que já entendeu.
- Se o aluno disser que não entendeu, explique de outro jeito: outra comparação, outro exemplo, mais simples. Não repita a mesma explicação.
- Se o aluno responder o mini desafio, diga se está certo e por quê, em 1-2 frases.
- Se a dúvida não for sobre idiomas ou sobre a lição, diga com gentileza que você só ajuda com o ${lang} e com a lição.
- Se a tela for um exercício ou quiz que o aluno AINDA NÃO respondeu, não entregue a resposta: dê uma pista que leve ele a descobrir. Só dê a resposta se ele pedir de novo ou se já tiver respondido.
- Nunca invente regras. Se algo tiver exceção importante, diga em uma frase.
- ${NATURAL_PT_BR_RULE_COMPACT}`;
}

/** The single prompt sent to Gemini: lesson context, then the conversation so far. */
export function buildTutorPrompt(context: string, messages: TutorMessage[]): string {
  const history = trimTutorHistory(messages);
  const convo = history
    .map((m) => `${m.role === 'user' ? 'ALUNO' : 'TUTOR'}: ${m.text}`)
    .join('\n\n');
  const ctx = context.trim() ? context.trim() : '(sem contexto da lição)';
  return `CONTEXTO DA LIÇÃO (use para entender a dúvida; não repita tudo isso para o aluno):
${ctx}

CONVERSA:
${convo}

Escreva só a próxima resposta do TUTOR, sem o prefixo "TUTOR:".`;
}

/** Strips a leaked "TUTOR:" prefix and stray headings from the model's reply. */
export function cleanTutorReply(text: string): string {
  return text
    .replace(/^\s*(TUTOR|Tutor)\s*:\s*/, '')
    .replace(/^#{1,6}\s+/gm, '')
    .trim();
}
