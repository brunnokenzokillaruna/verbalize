import type { FormationBlock, GrammarBridgeResult, SupportedLanguage } from '@/types';
import { formationAlsoTeachesUsage } from '@/lib/grammarBridge/bridgeKind';
import type { BridgeIssue } from '@/lib/grammarBridge/verifyGrammarBridge';

/**
 * Formation lessons ("Conditionnel présent: formação", "Futur simple: verbos
 * regulares", "Present perfect: formação"…): the learner has to leave able to
 * BUILD the form. The screens go: what you already know → recipe → model table
 * → the look-alike form → irregulars → build it yourself → what it is for.
 */

const LANG_LABEL: Record<SupportedLanguage, string> = {
  fr: 'French',
  en: 'American English',
};

// ─── Sanitizing (the model's JSON is never trusted as-is) ──────────────────────

function str(v: unknown): string {
  return typeof v === 'string' ? v.trim() : '';
}

function pair(v: unknown): { label: string; target: string; portuguese: string } | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const target = str(o.target);
  const portuguese = str(o.portuguese);
  if (!target || !portuguese) return null;
  return { label: str(o.label), target, portuguese };
}

function choice(v: unknown): { prompt: string; options: string[]; correctIndex: number; explanation?: string } | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const prompt = str(o.prompt);
  const options = Array.isArray(o.options) ? o.options.map(str).filter(Boolean) : [];
  const correctIndex = typeof o.correctIndex === 'number' ? o.correctIndex : -1;
  if (!prompt || options.length < 2 || options.length > 4) return null;
  if (correctIndex < 0 || correctIndex >= options.length) return null;
  if (new Set(options.map((x) => x.toLowerCase())).size !== options.length) return null;
  const explanation = str(o.explanation);
  return { prompt, options: options.slice(0, 4), correctIndex, ...(explanation ? { explanation } : {}) };
}

/** Keeps only the parts of the formation block that are complete enough to show. */
export function sanitizeFormation(raw: unknown): FormationBlock | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const o = raw as Record<string, unknown>;

  const tenseLabel = str(o.tenseLabel);
  const anchorLine = str(o.anchorLine);

  const recipeRaw = (o.recipe ?? {}) as Record<string, unknown>;
  const steps = Array.isArray(recipeRaw.steps) ? recipeRaw.steps.map(str).filter(Boolean).slice(0, 4) : [];
  const examples = (Array.isArray(recipeRaw.examples) ? recipeRaw.examples : [])
    .map((e) => {
      const x = (e ?? {}) as Record<string, unknown>;
      const chain = Array.isArray(x.chain) ? x.chain.map(str).filter(Boolean).slice(0, 5) : [];
      const infinitive = str(x.infinitive);
      const portuguese = str(x.portuguese);
      return infinitive && chain.length >= 2 ? { infinitive, chain, portuguese } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .slice(0, 3);

  const tableRaw = (o.table ?? {}) as Record<string, unknown>;
  const rows = (Array.isArray(tableRaw.rows) ? tableRaw.rows : [])
    .map((r) => {
      const x = (r ?? {}) as Record<string, unknown>;
      const pronoun = str(x.pronoun);
      const form = str(x.form);
      const highlight = str(x.highlight);
      return pronoun && form ? { pronoun, form, highlight: form.includes(highlight) ? highlight : '' } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .slice(0, 8);

  // Without the recipe and the table there is nothing to teach on these screens.
  if (!tenseLabel || steps.length === 0 || rows.length < 3) return undefined;

  const reuse = (Array.isArray(o.reuse) ? o.reuse : [])
    .map((r) => {
      const p = pair(r);
      const takeaway = str((r as Record<string, unknown> | null)?.takeaway);
      return p && takeaway ? { ...p, takeaway } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .slice(0, 2);

  const lookRaw = o.lookalike as Record<string, unknown> | undefined;
  const lookPairs = (Array.isArray(lookRaw?.pairs) ? lookRaw.pairs : [])
    .map((p) => {
      const x = (p ?? {}) as Record<string, unknown>;
      const left = pair(x.left);
      const right = pair(x.right);
      return left && right ? { left, right } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .slice(0, 3);
  const lookalike =
    lookRaw && lookPairs.length > 0 && str(lookRaw.tip)
      ? { title: str(lookRaw.title) || 'Parecido, mas diferente', pairs: lookPairs, tip: str(lookRaw.tip) }
      : undefined;

  const irregulars = (Array.isArray(o.irregulars) ? o.irregulars : [])
    .map((r) => {
      const x = (r ?? {}) as Record<string, unknown>;
      const infinitive = str(x.infinitive);
      const stem = str(x.stem);
      const form = str(x.form);
      return infinitive && form ? { infinitive, stem, form, portuguese: str(x.portuguese) } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .slice(0, 9);

  const usage = (Array.isArray(o.usage) ? o.usage : [])
    .map((r) => {
      const p = pair(r);
      const when = str((r as Record<string, unknown> | null)?.when);
      return p ? { ...p, ...(when ? { when } : {}) } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .slice(0, 3);

  const practice = (Array.isArray(o.practice) ? o.practice : [])
    .map(choice)
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .slice(0, 3);

  const tableNote = str(tableRaw.note);

  return {
    tenseLabel,
    anchorLine,
    ...(reuse.length ? { reuse } : {}),
    recipe: { steps, examples },
    table: { infinitive: str(tableRaw.infinitive), rows, ...(tableNote ? { note: tableNote } : {}) },
    ...(lookalike ? { lookalike } : {}),
    ...(irregulars.length ? { irregulars } : {}),
    ...(usage.length ? { usage } : {}),
    ...(practice.length ? { practice } : {}),
  };
}

// ─── Prompt ────────────────────────────────────────────────────────────────────

/** Guidance + rules for the formation template. */
export function buildFormationPromptBlock(
  grammarFocus: string,
  language: SupportedLanguage,
  previewTense: string,
): string {
  const lang = LANG_LABEL[language];
  const withUsage = formationAlsoTeachesUsage(grammarFocus) || !/forma[çc][ãa]o/i.test(grammarFocus);

  return `
⚠️ TIPO DE LIÇÃO: FORMAÇÃO ("como eu monto esta forma?") ⚠️
O aluno precisa sair desta ponte CONSEGUINDO MONTAR a forma "${previewTense}" sozinho, com qualquer verbo do tipo ensinado.
Aqui a morfologia É o conteúdo: radical, terminação, auxiliar, particípio. Ensine isso de forma prática e visual, sem decoreba.

Sequência que o app mostra (cada campo tem UMA função — não repita conteúdo entre eles):
1. "Você já sabe" (formation.reuse): mostre o que o aluno JÁ conhece e que esta forma reaproveita (ex.: o radical do futur "je parler-ai" e a terminação do imparfait "je parl-ais"). Se a forma não reaproveita nada que ele já viu, deixe [].
2. "A receita" (formation.recipe): 2-4 passos curtos e concretos que funcionam para TODOS os verbos do tema, e 1-3 verbos montados passo a passo na frente do aluno (de preferência um de cada grupo: -er, -ir, -re em francês; regular e irregular em inglês quando fizer sentido).
3. "A tabela" (formation.table): um verbo-modelo com TODAS as pessoas. "highlight" = o pedaço que o aluno tem de notar (a terminação, ou o auxiliar). O servidor confere as formas no banco de conjugações.
4. "Parecido, mas diferente" (formation.lookalike): a forma com que o brasileiro confunde ESTA (ex.: futur "je parlerai" × conditionnel "je parlerais"; "il a parlé" × "il parlait"). Pares mínimos, mesma frase, só a forma muda. Dê 2 pares com pessoas DIFERENTES (ex.: um com je, outro com ils/nous), porque a diferença não é só o -s. Se não houver forma parecida de verdade, null.
5. "Irregulares que valem a pena" (formation.irregulars): só os MAIS FREQUENTES na fala (até 9), com o radical irregular e a forma com "je"/"I". Se o tema é só de regulares, []. Se o tema é só de irregulares, este é o bloco principal.
6. "Monte você" (formation.practice): 2-3 perguntas rápidas de PRODUÇÃO ("nous + finir → ?") com 3 opções: a certa + os erros típicos do brasileiro (radical errado, terminação da forma parecida, esquecer letra muda).
7. "Para que serve" (formation.usage): ${
    withUsage
      ? '2-3 usos reais desta forma, cada um com label curto, "when" (quando usar, MAX 12 palavras) e uma frase do dia a dia. Esta lição ensina formação E uso: o uso tem que ficar claro.'
      : 'EXATAMENTE 2 frases de PRÉVIA, uma para cada uso diferente (ex.: um pedido educado "Je voudrais un café" e uma hipótese "À ta place, je partirais"). Cada label nomeia UM uso só (nunca "X ou Y"). O uso completo é outra lição: não aprofunde.'
  }

Regras desta lição:
- insight: a ideia central de COMO a forma funciona, dita de um jeito que tira o medo (ex.: "O conditionnel não é um tempo novo: ele junta duas coisas que você já sabe."). Pode e deve falar de radical e terminação.
- formation.anchorLine: frase-âncora curtinha e memorizável (MAX 12 palavras). ex.: "O futuro dá o radical. O imparfait dá a terminação."
- recipe.steps: cada passo MAX 14 palavras, verbo no imperativo ("Pegue…", "Tire…", "Cole…"), com um exemplo entre parênteses quando ajudar.
- recipe.examples[].chain: a transformação em 3-4 etapas curtas, SÓ formas da língua-alvo (ex.: ["finir", "je finirai", "finir-", "je finirais"]). portuguese = tradução da forma final.
- table.rows: TODAS as pessoas na ordem normal (${language === 'fr' ? 'je, tu, il/elle/on, nous, vous, ils/elles' : 'I, you, he/she/it, we, you, they'}). form = forma completa SEM o pronome. highlight = substring EXATA de form.
- table.note: 1 frase só se houver detalhe que muda a escrita ou a pronúncia (ex.: "-ais, -ait e -aient soam igual."). Senão, omita.
- lookalike: marque com ^^ SÓ o pedaço que muda entre as duas frases (ex.: "Je travailler^^ai^^ lundi." × "Je travailler^^ais^^ lundi.").
- lookalike.tip: o truque para não confundir, MAX 18 palavras (ex.: "Futuro promete, conditionnel imagina: o -s do je muda tudo.").
- brazilianTrap: o erro de MONTAGEM mais comum (radical do presente, terminação da forma parecida, esquecer o -s…). wrong e right diferem SÓ na forma ensinada.
- retentionCheck: pergunta de montar ou reconhecer a forma (ex.: "Como fica 'nós poderíamos'?"), opções = a forma certa + 2 erros típicos.
- survivalTip: igual ou parecido com anchorLine é aceitável; NÃO repita o insight inteiro.
- NÃO envie timeline, decisionGuide, verbSpotlight, structureFormulas nem patterns nesta lição.
- VARIEDADE: a frase do diálogo aparece SÓ em dialogueExample. lookalike, usage, brazilianTrap e practice usam frases e verbos DIFERENTES dela e entre si; o aluno precisa ver a forma em várias frases, não a mesma frase 4 vezes.
- Toda forma ${lang} (chain, table, lookalike, irregulars, practice, usage) tem que estar CERTA. Se não tiver certeza de um irregular, não coloque.`;
}

/** The JSON template for a formation lesson (only the fields the screens use). */
export function buildFormationJsonTemplate(grammarFocus: string): string {
  return `{
  "insight": "1-2 frases PT-BR simples: a lógica de COMO a forma funciona, tirando o medo.",
  "survivalTip": "âncora curta, MAX 12 palavras",
  "formation": {
    "tenseLabel": "nome do tempo/modo como o aluno vê (ex: 'conditionnel présent')",
    "anchorLine": "frase-âncora MAX 12 palavras",
    "reuse": [
      { "label": "o que ele já sabe (ex: 'Futur simple')", "target": "je ^^parler^^ai", "portuguese": "eu falarei", "takeaway": "o que esta forma pega dali, MAX 10 palavras (ex: 'Daqui vem o radical: parler-')" }
    ],
    "recipe": {
      "steps": ["Passo 1 curto", "Passo 2 curto", "Passo 3 curto"],
      "examples": [
        { "infinitive": "parler", "chain": ["parler", "je parlerai", "parler-", "je parlerais"], "portuguese": "eu falaria" }
      ]
    },
    "table": {
      "infinitive": "verbo-modelo",
      "rows": [ { "pronoun": "je", "form": "parlerais", "highlight": "ais" } ],
      "note": "opcional"
    },
    "lookalike": {
      "title": "ex: 'Futur ou conditionnel?'",
      "pairs": [
        { "left": { "label": "futur", "target": "Je parler^^ai^^ avec lui.", "portuguese": "Eu falarei com ele." },
          "right": { "label": "conditionnel", "target": "Je parler^^ais^^ avec lui.", "portuguese": "Eu falaria com ele." } }
      ],
      "tip": "truque MAX 18 palavras"
    },
    "irregulars": [ { "infinitive": "être", "stem": "ser-", "form": "je serais", "portuguese": "eu seria" } ],
    "practice": [
      { "prompt": "nous + finir → ?", "options": ["nous finissions", "nous finirions", "nous finirons"], "correctIndex": 1, "explanation": "1 frase curta do porquê" }
    ],
    "usage": [ { "label": "Pedido educado", "when": "quando usar, MAX 12 palavras", "target": "Je ^^voudrais^^ un café.", "portuguese": "Eu queria um café." } ]
  },
  "brazilianTrap": {
    "wrong": "forma montada errado (o erro típico)",
    "right": "a mesma frase com a forma certa",
    "wrongPortuguese": "o que a pessoa quis dizer, em português natural",
    "rightPortuguese": "tradução natural da frase certa",
    "subtitle": "subtítulo curto do erro",
    "explanation": "só o motivo do erro. MAX 2 frases curtas."
  },
  "retentionCheck": { "question": "Como fica …?", "options": ["erro 1", "certo", "erro 2"], "correctIndex": 1 },
  "dialogueExample": { "target": "frase do diálogo com a forma '${grammarFocus}' — VERBATIM", "portuguese": "tradução natural" }
}`;
}

// ─── Hydration: the table comes from the conjugation bank when we have it ─────

function fold(s: string): string {
  return s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[’]/g, "'").trim();
}

/**
 * Replace the model's table forms with the verb bank's, keeping the highlight
 * only where it still matches. Rows the bank has no pronoun for stay as written.
 */
export function mergeFormationTable(
  formation: FormationBlock,
  bankForms: Record<string, string>,
  stripPronoun: (pronoun: string, form: string) => string,
): FormationBlock {
  const bank = new Map<string, { pronoun: string; form: string }>();
  for (const [pronoun, form] of Object.entries(bankForms)) {
    if (form?.trim()) bank.set(pronounKey(pronoun), { pronoun, form: stripPronoun(pronoun, form.trim()) });
  }
  if (bank.size < 3) return formation;

  let replaced = 0;
  const rows = formation.table.rows.map((row) => {
    const hit = bank.get(pronounKey(row.pronoun));
    if (!hit) return row;
    replaced++;
    const hl = row.highlight;
    return { pronoun: row.pronoun, form: hit.form, highlight: hl && hit.form.includes(hl) ? hl : '' };
  });
  if (replaced === 0) return formation;
  return { ...formation, table: { ...formation.table, rows } };
}

/** "il/elle/on" and "il" are the same row; so are "I" and "i". */
export function pronounKey(pronoun: string): string {
  return fold(pronoun).split(/[\/|,(]/)[0].trim();
}

// ─── Gate: local checks and claims for the linguistic verifier ─────────────────

export function collectFormationIssues(bridge: GrammarBridgeResult): BridgeIssue[] {
  const f = bridge.formation;
  if (!f) {
    return [
      {
        field: 'formation',
        severity: 'core',
        problem: 'formation lesson without a usable formation block (recipe steps + table of 3+ rows)',
        fixHint: 'Fill formation.tenseLabel, formation.recipe.steps, formation.recipe.examples and formation.table.rows with every person.',
      },
    ];
  }
  const issues: BridgeIssue[] = [];
  if (f.recipe.examples.length === 0) {
    issues.push({
      field: 'formation.recipe.examples',
      severity: 'core',
      problem: 'recipe has no worked verb',
      fixHint: 'Build 1-3 verbs step by step in recipe.examples[].chain.',
    });
  }
  if (f.table.rows.length < 5) {
    issues.push({
      field: 'formation.table',
      severity: 'secondary',
      problem: 'table does not cover every person',
      fixHint: 'Give every person in table.rows.',
    });
  }
  if (f.table.rows.filter((r) => r.highlight).length < Math.ceil(f.table.rows.length / 2)) {
    issues.push({
      field: 'formation.table.highlight',
      severity: 'secondary',
      problem: 'table highlights are missing or are not substrings of the forms',
      fixHint: 'highlight must be the exact ending (or auxiliary) as it appears inside form.',
    });
  }
  return issues;
}

function plain(text: string): string {
  return text.replace(/\^\^/g, '');
}

export type FormationClaim = { id: string; field: string; severity: 'core' | 'secondary'; claim: string };

export function extractFormationClaims(bridge: GrammarBridgeResult, language: SupportedLanguage): FormationClaim[] {
  const f = bridge.formation;
  if (!f) return [];
  const lang = LANG_LABEL[language];
  const claims: FormationClaim[] = [];

  claims.push({
    id: 'formation.recipe',
    field: 'formation.recipe',
    severity: 'core',
    claim: `RECIPE for ${f.tenseLabel}: steps=${JSON.stringify(f.recipe.steps)}; worked verbs=${f.recipe.examples
      .map((e) => `${e.infinitive}: ${e.chain.join(' → ')} (= "${e.portuguese}")`)
      .join(' | ')}. The steps must be a TRUE way to build the ${lang} ${f.tenseLabel}, and every form in the chains must be correct.`,
  });

  if (f.lookalike) {
    claims.push({
      id: 'formation.lookalike',
      field: 'formation.lookalike',
      severity: 'secondary',
      claim: `LOOK-ALIKE pairs: ${f.lookalike.pairs
        .map((p) => `[${p.left.label}] "${plain(p.left.target)}" = "${p.left.portuguese}" vs [${p.right.label}] "${plain(p.right.target)}" = "${p.right.portuguese}"`)
        .join(' | ')}. Tip: "${f.lookalike.tip}". Each sentence must be correct ${lang}, really use the labelled form, and the PT must keep the same tense/mood.`,
    });
  }

  if (f.irregulars?.length) {
    claims.push({
      id: 'formation.irregulars',
      field: 'formation.irregulars',
      severity: 'secondary',
      claim: `IRREGULARS in ${f.tenseLabel}: ${f.irregulars
        .map((i) => `${i.infinitive} → stem "${i.stem}" → "${i.form}" (= "${i.portuguese}")`)
        .join('; ')}. Every stem and form must be the correct ${lang} ${f.tenseLabel}.`,
    });
  }

  f.practice?.forEach((q, i) => {
    claims.push({
      id: `formation.practice[${i}]`,
      field: `formation.practice[${i}]`,
      severity: 'secondary',
      claim: `BUILD QUIZ "${q.prompt}" marked correct="${q.options[q.correctIndex]}" options=[${q.options.join(' | ')}] — the marked option must be the only correct ${lang} ${f.tenseLabel} form.`,
    });
  });

  if (f.usage?.length) {
    claims.push({
      id: 'formation.usage',
      field: 'formation.usage',
      severity: 'secondary',
      claim: `USAGE examples: ${f.usage
        .map((u) => `[${u.label}] "${plain(u.target)}" = "${u.portuguese}"`)
        .join(' | ')}. Each must be correct ${lang} using the ${f.tenseLabel}, with a faithful PT-BR translation.`,
    });
  }

  return claims;
}

/** Drop the formation parts the verifier rejected; keep the rest. */
export function stripFormationFields(formation: FormationBlock, fields: Set<string>): FormationBlock {
  const next: FormationBlock = { ...formation };
  if (fields.has('formation.lookalike')) delete next.lookalike;
  if (fields.has('formation.irregulars')) delete next.irregulars;
  if (fields.has('formation.usage')) delete next.usage;
  if (next.practice) {
    next.practice = next.practice.filter((_, i) => !fields.has(`formation.practice[${i}]`));
    if (next.practice.length === 0) delete next.practice;
  }
  return next;
}
