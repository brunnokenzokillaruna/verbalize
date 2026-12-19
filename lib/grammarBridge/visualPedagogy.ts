import type { GrammarBridgeResult, ProficiencyLevel, SupportedLanguage } from '@/types';

/**
 * Visual grammar aids (timeline, "which one do I use?" decision guide) and the
 * prompt blocks that ask Gemini for their data. The app draws them in SVG, so
 * the model only returns small structured objects — never images.
 */

export type GrammarTimeline = NonNullable<GrammarBridgeResult['timeline']>;
export type GrammarTimelineEvent = GrammarTimeline['events'][number];
export type GrammarDecisionGuide = NonNullable<GrammarBridgeResult['decisionGuide']>;

/** Tense / time-reference topics where a timeline shows the rule better than words. */
const TIME_FOCUS_PATTERNS: RegExp[] = [
  /pass[ée] compos[ée]/i,
  /\bimparfait\b/i,
  /plus-que-parfait/i,
  /pass[ée] r[ée]cent/i,
  /futur (simple|proche|ant[ée]rieur)/i,
  /futuro (pr[óo]ximo|simples)/i,
  /conditionnel pass[ée]/i,
  /\bdepuis\b/i,
  /\bil y a\b.*(temps|tempo|ago|atr[áa]s)/i,
  /\bpendant\b/i,
  /narrativa/i,
  /tempos? (verba(l|is)|do passado|do futuro)/i,
  /present perfect/i,
  /past (simple|continuous|perfect)/i,
  /simple past/i,
  /past perfect/i,
  /future (simple|perfect|continuous)/i,
  /\bwill\b.*going to|going to.*\bwill\b/i,
  /\bused to\b/i,
  /\b(for|since)\b.*\b(for|since)\b/i,
  // Hypotheses tie a condition and a result to different moments (past → now, always → then).
  // Only hypotheses whose halves sit at different moments, not "je voudrais" politeness.
  /condiciona(l|is) mist|condition mixte|mixed conditional/i,
  /hip[óo]teses? sobre o passado|3[ªa] condicional|third conditional/i,
  /concord[âa]ncia (dos|de) tempos|concordance des temps/i,
  /discurso indireto|discours (rapport[ée]|indirect)|reported (speech|statements)/i,
];

/** Topics that oppose two or more forms: a decision guide ends the guessing. */
const CONTRAST_FOCUS_PATTERNS: RegExp[] = [
  /\bvs\.?\b/i,
  /\bversus\b/i,
  /par de confus[ãa]o/i,
  /\bconfus/i,
  /\bou\b.*\?/i,
  /\bx\b/i,
  /×/,
  /\bmist[ao]s?\b|\bmixed?\b|\bmixte\b/i,
  // Several concessive tools, each with its own mood after it (bien que, même si, quand bien même…).
  /\bconcessiv/i,
  /indicati(f|vo).*subjonti(f|vo)|subjonti(f|vo).*indicati(f|vo)|subjonctif.*indicatif|indicatif.*subjonctif/i,
];

const FORM_NAME_PATTERNS: RegExp[] = [
  /pass[ée] compos[ée]/i,
  /\bimparfait\b/i,
  /plus-que-parfait/i,
  /futur simple/i,
  /futur proche/i,
  /futur ant[ée]rieur/i,
  /conditionnel/i,
  /subjonctif/i,
  /\bindicatif\b/i,
  /present perfect/i,
  /past simple|simple past/i,
  /past continuous/i,
  /past perfect/i,
];

function countNamedForms(grammarFocus: string): number {
  return FORM_NAME_PATTERNS.filter((re) => re.test(grammarFocus)).length;
}

export function focusNeedsTimeline(grammarFocus: string): boolean {
  return TIME_FOCUS_PATTERNS.some((re) => re.test(grammarFocus));
}

export function focusNeedsDecisionGuide(grammarFocus: string): boolean {
  return (
    CONTRAST_FOCUS_PATTERNS.some((re) => re.test(grammarFocus)) || countNamedForms(grammarFocus) >= 2
  );
}

export function isUpperLevel(level?: ProficiencyLevel): boolean {
  return level === 'B1' || level === 'B2' || level === 'C1' || level === 'C2';
}

export function buildVisualAidsPromptBlock(
  grammarFocus: string,
  opts: { timeline?: boolean } = {},
): string {
  const wantsTimeline = (opts.timeline ?? true) && focusNeedsTimeline(grammarFocus);
  const wantsDecision = focusNeedsDecisionGuide(grammarFocus);
  if (!wantsTimeline && !wantsDecision) return '';

  const parts: string[] = [
    `\n⚠️ RECURSOS VISUAIS (o app desenha a partir destes dados) ⚠️`,
  ];

  if (wantsTimeline) {
    parts.push(`- "timeline" (OBRIGATÓRIO neste tema): a mesma mini-história contada em 3-5 fatos, posicionados numa linha do tempo.
  {
    "caption": "1 frase PT-BR do que a linha mostra (ex: 'O que aconteceu antes, o cenário e a ação')",
    "events": [
      { "target": "frase curta na língua-alvo", "portuguese": "tradução FIEL, mesmo tempo/aspecto",
        "form": "nome da forma (ex: 'imparfait', 'passé composé', 'plus-que-parfait')",
        "kind": "point" | "span" | "background",
        "start": 0-10, "end": 0-10 (só para span/background),
        "note": "por que esta forma, MAX 8 palavras" }
    ]
  }
  - kind: "point" = fato pontual; "span" = duração com começo e fim definidos (ex: "j'ai attendu deux heures"); "background" = cenário, descrição, hábito ou ação em andamento.
  - start/end = posição RELATIVA no tempo (0 = mais antigo, 10 = mais recente). O que aconteceu antes fica à esquerda.
  - Use TODAS as formas do tema, e de preferência frases do diálogo. "form" usa sempre o MESMO nome para a mesma forma.`);
  }

  if (wantsDecision) {
    parts.push(`- "decisionGuide" (OBRIGATÓRIO neste tema): fluxograma "qual eu uso?" com 1-3 perguntas de sim/não.
  {
    "title": "pergunta-guia curta (ex: 'Qual tempo do passado eu uso?')",
    "questions": [
      { "question": "pergunta de sim/não em PT-BR simples, MAX 10 palavras", "yesForm": "forma a usar se SIM",
        "example": { "target": "exemplo", "portuguese": "tradução fiel" } }
    ],
    "otherwise": { "form": "forma a usar se todas as respostas forem NÃO", "when": "quando, MAX 8 palavras",
                   "example": { "target": "exemplo", "portuguese": "tradução fiel" } }
  }
  - As perguntas são testes que o aluno consegue fazer de cabeça (ex: "Aconteceu ANTES de outro fato passado?", "Faz a história andar?").
  - Cada forma do tema aparece exatamente uma vez (em yesForm ou otherwise). Use os mesmos nomes de forma da timeline.`);
  }

  return parts.join('\n');
}

/**
 * The same fields inside the JSON template. Asking only in the rules block was not
 * enough: the model fills the template it is shown and skipped both aids.
 */
export function buildVisualAidsJsonFields(
  grammarFocus: string,
  opts: { timeline?: boolean } = {},
): string {
  const fields: string[] = [];
  if ((opts.timeline ?? true) && focusNeedsTimeline(grammarFocus)) {
    fields.push(`  "timeline": {
    "caption": "o que a linha mostra, 1 frase PT-BR",
    "events": [
      { "target": "fato mais antigo", "portuguese": "tradução fiel", "form": "nome da forma", "kind": "point", "start": 2, "note": "por que esta forma" },
      { "target": "fato seguinte", "portuguese": "tradução fiel", "form": "nome da forma", "kind": "background", "start": 5, "end": 10, "note": "por que esta forma" }
    ]
  }`);
  }
  if (focusNeedsDecisionGuide(grammarFocus)) {
    fields.push(`  "decisionGuide": {
    "title": "Qual forma eu uso?",
    "questions": [
      { "question": "pergunta de sim/não", "yesForm": "forma se SIM", "example": { "target": "exemplo", "portuguese": "tradução fiel" } }
    ],
    "otherwise": { "form": "forma se todas forem NÃO", "when": "quando", "example": { "target": "exemplo", "portuguese": "tradução fiel" } }
  }`);
  }
  return fields.length ? `,\n${fields.join(',\n')}` : '';
}

/** The mistake Brazilians really make on a topic, so the error radar and quiz target it. */
export function buildTopicTrapPromptBlock(grammarFocus: string, language: SupportedLanguage): string {
  const isHypothesis = /condicion|condition mixte|conditionnel|conditional|hip[óo]tese|\bsi \+|\bif \+/i.test(grammarFocus);
  if (!isHypothesis) return '';
  if (language === 'fr') {
    return `
⚠️ ERRO Nº 1 DO BRASILEIRO NESTE TEMA ⚠️
- Depois de "si" o francês NUNCA usa condicional: "Si j'aurais su" e "Si tu serais" estão ERRADOS ("Si j'avais su", "Si tu étais"). O português aceita "se eu saberia" na fala, por isso o erro é comum.
- brazilianTrap mostra ESTE erro (condicional depois de "si"), como par mínimo da frase certa. retentionCheck tem uma opção errada com condicional depois de "si".
- Em condicionais mistas, diga sempre QUANDO é cada parte (a condição é passado ou permanente? o resultado é agora ou passado?) — use marcadores como "aujourd'hui", "maintenant", "hier" nos exemplos.`;
  }
  return `
⚠️ ERRO Nº 1 DO BRASILEIRO NESTE TEMA ⚠️
- In English the "if" clause never takes "would": "If I would have known" is wrong ("If I had known"). Use this as brazilianTrap and as one wrong quiz option.
- In mixed conditionals, always make WHEN each half happens explicit (past condition vs. present result), with markers like "now", "today", "yesterday".`;
}

export function buildLevelDepthPromptBlock(level?: ProficiencyLevel): string {
  if (!isUpperLevel(level)) return '';
  return `
⚠️ NÍVEL ${level}: PROFUNDIDADE ⚠️
- O aluno já é intermediário. explanation pode ter ATÉ 4 itens de até 25 palavras: como formar (com as terminações/auxiliar reais), quando usar cada forma e os gatilhos típicos (palavras que costumam vir junto).
- Pode usar termos como "particípio", "auxiliar", "infinitivo", sempre com um exemplo do lado.
- Fórmulas de formação mostram as peças reais (ex: "[radical de 'nous' no presente] + [-ais, -ais, -ait, -ions, -iez, -aient]"), nunca "[terminações do X]" sem dizer quais.`;
}

/** Rules every bridge gets: register, faithful tense translation, minimal-pair trap, stronger quiz. */
export function buildTeachingQualityPromptBlock(
  language: SupportedLanguage,
  opts: { withVariety?: boolean } = {},
): string {
  const withVariety = opts.withVariety ?? true;
  const registerLine =
    language === 'fr'
      ? `- REGISTRO: toda frase marcada como certa (bridge.target, patterns, fórmulas, brazilianTrap.right, quiz, timeline, decisionGuide) usa o francês padrão: a negação TEM "ne" ("mon dossier ne s'ouvrait pas"). Mesmo que o diálogo use "s'ouvrait pas", corrija ao reaproveitar a frase em outros campos. Só dialogueExample fica igual ao diálogo (verbatim).`
      : `- REGISTRO: toda frase marcada como certa usa o inglês padrão (sem "ain't", "gonna" etc., a não ser que o tema seja esse).`;
  return `
⚠️ QUALIDADE DO ENSINO ⚠️
${registerLine}
- TRADUÇÃO FIEL AO TEMPO VERBAL: a tradução PT-BR mantém o tempo e o aspecto. ${
    language === 'fr'
      ? 'imparfait → imperfeito ou "estava/era/tinha" ("j\'étais gêné" = "eu estava com vergonha", NUNCA "fiquei"); passé composé → pretérito perfeito; plus-que-parfait → "tinha + particípio".'
      : 'past continuous → "estava + gerúndio"; present perfect → "já fiz / tenho feito" conforme o caso; past perfect → "tinha + particípio".'
  }
${language === 'fr' ? '- FALSOS COGNATOS: compromis = acordo/meio-termo (NUNCA "compromisso"); prétendre = alegar; actuellement = atualmente; éventuellement = possivelmente.\n' : ''}- PORTUGUÊS CORRETO: com "a gente", verbo e adjetivo ficam no singular ("a gente estaria tranquilo", NUNCA "tranquilos"/"presos"). Se preferir plural, use "nós" ("nós estaríamos tranquilos").
- RADAR DE ERRO = PAR MÍNIMO: brazilianTrap.wrong e brazilianTrap.right são a MESMA frase, mudando SÓ a forma ensinada. Mesma polaridade (as duas afirmativas ou as duas negativas), mesmo vocabulário. Escolha o erro que brasileiros REALMENTE cometem neste tema (não um erro que o português já evita).
- TESTE RÁPIDO: retentionCheck tem 3 opções (no máximo 4). As erradas são os erros mais prováveis do brasileiro. A certa NÃO pode ser a única com uma palavra a mais que entrega a resposta (ex: só ela ter "déjà"). Se o tema tem 2+ formas, a pergunta exige escolher entre elas.${withVariety ? '\n- VARIEDADE: patterns, fórmulas e additionalExamples usam frases DIFERENTES entre si. A frase do diálogo aparece só em dialogueExample (e no máximo mais um campo). Preencha additionalExamples com 2 frases de outro contexto.' : ''}`;
}

/** Stable colour slot per grammatical form so the same form looks the same on every screen. */
export function buildFormColorMap(bridge: GrammarBridgeResult): Map<string, number> {
  const map = new Map<string, number>();
  const add = (form?: string) => {
    const key = normalizeFormKey(form);
    if (!key || map.has(key)) return;
    map.set(key, map.size % FORM_COLOR_COUNT);
  };
  bridge.timeline?.events.forEach((e) => add(e.form));
  bridge.decisionGuide?.questions.forEach((q) => add(q.yesForm));
  add(bridge.decisionGuide?.otherwise.form);
  return map;
}

export const FORM_COLOR_COUNT = 4;

export function normalizeFormKey(form?: string): string {
  return (form ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function formColorSlot(form: string | undefined, map: Map<string, number>): number {
  return map.get(normalizeFormKey(form)) ?? 0;
}

const KINDS = new Set(['point', 'span', 'background']);

function clampPosition(value: unknown): number | null {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.min(10, Math.max(0, n));
}

/** Keeps only drawable timelines: 2–6 events with text, a known kind and a position. */
export function sanitizeTimeline(raw: unknown): GrammarTimeline | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as { caption?: unknown; events?: unknown };
  if (!Array.isArray(obj.events)) return undefined;

  const events: GrammarTimelineEvent[] = [];
  for (const item of obj.events) {
    if (!item || typeof item !== 'object') continue;
    const e = item as Record<string, unknown>;
    const target = typeof e.target === 'string' ? e.target.trim() : '';
    const portuguese = typeof e.portuguese === 'string' ? e.portuguese.trim() : '';
    const form = typeof e.form === 'string' ? e.form.trim() : '';
    const kind = typeof e.kind === 'string' && KINDS.has(e.kind) ? (e.kind as GrammarTimelineEvent['kind']) : null;
    const start = clampPosition(e.start);
    if (!target || !portuguese || !form || !kind || start === null) continue;
    let end = kind === 'point' ? undefined : clampPosition(e.end) ?? undefined;
    if (end !== undefined && end <= start) end = undefined;
    events.push({
      target,
      portuguese,
      form,
      kind: kind !== 'point' && end === undefined ? 'point' : kind,
      start,
      ...(end !== undefined ? { end } : {}),
      ...(typeof e.note === 'string' && e.note.trim() ? { note: e.note.trim() } : {}),
    });
    if (events.length >= 6) break;
  }

  if (events.length < 2) return undefined;
  return {
    ...(typeof obj.caption === 'string' && obj.caption.trim() ? { caption: obj.caption.trim() } : {}),
    events,
  };
}

function sanitizeExample(raw: unknown): { target: string; portuguese: string } | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const e = raw as Record<string, unknown>;
  if (typeof e.target !== 'string' || typeof e.portuguese !== 'string') return undefined;
  if (!e.target.trim() || !e.portuguese.trim()) return undefined;
  return { target: e.target.trim(), portuguese: e.portuguese.trim() };
}

/** Keeps only decision guides with 1–3 yes/no questions and a fallback form. */
export function sanitizeDecisionGuide(raw: unknown): GrammarDecisionGuide | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as { title?: unknown; questions?: unknown; otherwise?: unknown };
  if (!Array.isArray(obj.questions) || !obj.otherwise || typeof obj.otherwise !== 'object') {
    return undefined;
  }

  const questions: GrammarDecisionGuide['questions'] = [];
  for (const item of obj.questions) {
    if (!item || typeof item !== 'object') continue;
    const q = item as Record<string, unknown>;
    const question = typeof q.question === 'string' ? q.question.trim() : '';
    const yesForm = typeof q.yesForm === 'string' ? q.yesForm.trim() : '';
    if (!question || !yesForm) continue;
    const example = sanitizeExample(q.example);
    questions.push({ question, yesForm, ...(example ? { example } : {}) });
    if (questions.length >= 3) break;
  }

  const o = obj.otherwise as Record<string, unknown>;
  const form = typeof o.form === 'string' ? o.form.trim() : '';
  if (questions.length === 0 || !form) return undefined;
  const example = sanitizeExample(o.example);

  return {
    ...(typeof obj.title === 'string' && obj.title.trim() ? { title: obj.title.trim() } : {}),
    questions,
    otherwise: {
      form,
      ...(typeof o.when === 'string' && o.when.trim() ? { when: o.when.trim() } : {}),
      ...(example ? { example } : {}),
    },
  };
}
