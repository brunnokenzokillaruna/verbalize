import type {
  LessonRole,
  LessonTag,
  ProficiencyLevel,
  SupportedLanguage,
} from '@/types';
import {
  buildDurationGrammarFocusGuidance,
  buildPtBrLocalizationPromptBlock,
} from '@/lib/grammarBridge/ptBrLocalization';
import { buildFocusCompletenessPromptBlock } from '@/lib/grammarBridge/focusCompleteness';
import { buildSpecBridgeBlock, type LessonSpec } from '@/lib/lessonSpecs';
import {
  buildGrammarFocusGuidance,
  buildUsageFirstPromptBlock,
  resolveConjugationPreviewTense,
} from '@/lib/grammarBridge/usagePedagogy';
import { buildConcessionBridgeGuidance } from '@/lib/pedagogy/concession';
import { buildLessonRolePromptGuidance } from '@/lib/curriculum/lessonTopic';
import {
  buildLevelDepthPromptBlock,
  buildTeachingQualityPromptBlock,
  buildTopicTrapPromptBlock,
  buildVisualAidsJsonFields,
  buildVisualAidsPromptBlock,
  isUpperLevel,
} from '@/lib/grammarBridge/visualPedagogy';
import {
  buildAccessibleLanguagePromptBlock,
  buildPrecisionPromptBlock,
  LANG_LABEL,
} from '@/lib/grammarBridge/prompts/shared';
import type { BridgeKind } from '@/lib/grammarBridge/bridgeKind';

export type StandardBridgeKind = Exclude<BridgeKind, 'formation'>;

/** One paragraph that tells the model which kind of lesson this is and what to aim at. */
export function buildKindHeader(kind: StandardBridgeKind): string {
  switch (kind) {
    case 'usage':
      return `TIPO DE LIÇÃO: USO ("quando eu uso isto?" / "qual forma eu escolho?")
O aluno já sabe montar as formas (ou monta sem esforço). O foco é a SITUAÇÃO da vida real que pede cada forma e a escolha entre elas: gatilhos, contraste, o erro de escolha do brasileiro. Não gaste a ponte ensinando terminação.`;
    case 'verb':
      return `TIPO DE LIÇÃO: VERBO EM DESTAQUE (um verbo, ou poucos verbos)
O aluno precisa sair conhecendo ESTE verbo: o que significa, quando aparece na vida real, como fica nas pessoas (a tabela vem do banco) e as expressões fixas mais úteis.`;
    case 'lexical':
      return `TIPO DE LIÇÃO: VOCABULÁRIO / EXPRESSÕES
O aluno precisa sair sabendo dizer CADA termo do tema e quando usar cada um. Um item por termo; se for par de confusão, o contraste é o centro da lição.`;
    case 'social':
      return `TIPO DE LIÇÃO: SITUAÇÃO SOCIAL / CULTURA
O aluno precisa sair sabendo O QUE DIZER nessa situação, com que tom (formal, informal), e o que soaria estranho para um nativo.`;
  }
}


/**
 * Prompt for the bridge kinds that share the "regra → fórmula → padrões"
 * journey (usage, verb, lexical, social). Formation lessons have their own
 * prompt (formationPrompt.ts).
 */

export function buildTagBridgeGuidance(tag: LessonTag | undefined): string {
  switch (tag) {
    case 'GRAM':
      return 'PRIORIDADE: insight de USO (quando usar na vida real) + bridge + structureFormulas com hint de "quando" (se 2+ usos) + patterns de contraste de uso + brazilianTrap. Garanta COMPLETUDE: todo termo/uso do grammarFocus deve aparecer em insight, explanation e structureFormulas/patterns. NÃO entregue só fórmula sem gatilho de uso.';
    case 'VERB':
      return 'PRIORIDADE: verbSpotlight (personality = QUANDO usar o verbo na vida real) + patterns de uso + brazilianTrap. NÃO omita patterns. Conjugação sem situação = conteúdo incompleto.';
    case 'EXPR':
    case 'VOC':
      return 'PRIORIDADE: items (UM item por termo do tema — se o foco for "Amener e Emmener", items DEVE ter os dois) + dialogueExample + additionalExamples. Em cada item.logic (se houver) diga QUANDO usar. Se o tema for par de confusão/lista, NÃO ensine só o primeiro termo. bridge/patterns podem ser null.';
    case 'DIAL':
    case 'CULT':
      return 'PRIORIDADE: usageContext + culturalNote + additionalExamples + dialogueExample — mostre em que situação social a fala aparece.';
    default:
      return 'Use bridge + patterns para regras sistêmicas, ou items para listas de expressões. Sempre diga quando usar.';
  }
}

export function buildVerbBlocks(grammarFocus: string, language: SupportedLanguage, isVerbLesson: boolean) {
  if (!isVerbLesson) return { verbSpotlightBlock: '', verbRulesBlock: '' };

  const conjugationTense = resolveConjugationPreviewTense(grammarFocus, language);

  const verbSpotlightBlock = `,
  "verbSpotlight": {
    "infinitive": "o verbo-alvo em infinitivo (ex: 'être', 'avoir', 'to be'). DEVE ser extraído de '${grammarFocus}'. Se o foco for um TEMPO (ex: Imparfait) e não um verbo único, escolha o verbo principal do diálogo.",
    "meaning": "significado em PT-BR, curto. ex: 'ser / estar', 'ter / haver'. MAX 6 palavras.",
    "personality": "1 frase em PT-BR SIMPLES: QUANDO usar este verbo/tempo na vida real. MAX 15 palavras. Tom de amigo. Sem jargão.",
    "frequencyNote": "1 frase curtinha sobre a importância/frequência dele. ex: 'É o verbo mais usado do francês' ou 'Aparece em quase toda conversa'. MAX 12 palavras.",
    "idiomaticExpressions": [
      { "target": "1 expressão FIXA real na língua-alvo usando esse verbo (ex: 'être en train de', 'avoir faim')", "portuguese": "tradução natural em PT-BR" },
      { "target": "outra expressão comum", "portuguese": "tradução" }
    ],
    "conjugationPreview": [],
    "alsoVerbs": ["outros infinitivos que o tema nomeia além do principal (ex: 'boire' em 'Prendre e boire'). [] se o tema é um verbo só."]
  }`;

  const verbRulesBlock = `
REGRAS EXTRA PARA LIÇÃO DE VERBO:
- verbSpotlight.infinitive: use o pronome/marcador correto da língua (ex: em FR é 'être', não 'to be'; em EN é 'to be').
- verbSpotlight.conjugationPreview: SEMPRE envie []. O servidor preenche as formas do tempo "${conjugationTense}" a partir do banco de conjugações — NÃO invente conjugações (economiza tokens e evita erro).
- verbSpotlight.alsoVerbs: se o tema nomeia 2+ verbos ("Prendre e boire", "Dire, lire e écrire"), o principal vai em infinitive e os OUTROS aqui (só o infinitivo). O servidor monta a tabela de cada um. Cada verbo do tema também aparece em patterns ou structureFormulas, com uma frase de uso.
- verbSpotlight.idiomaticExpressions: FORNEÇA 1-2 expressões fixas reais, não invente. Se não houver expressão canônica com esse verbo, deixe como array vazio []. NUNCA misture palavras em português nos textos da língua-alvo (ex: "jouer avec le feu", NUNCA "jouer avec o feu").
- verbSpotlight.personality e frequencyNote: linguagem SIMPLES, uma frase COMPLETA com ponto final. A frase tem de falar DESTE verbo (cite o infinitivo) e do momento em que a gente usa. PROIBIDO truque genérico que sirva para qualquer verbo ("decorar a forma", "muda conforme a pessoa"). Se não couber em 15 palavras sem cortar, escreva menos — nunca deixe a frase pela metade.
- insight: UMA sacada de USO que só existe para ESTE verbo/tempo (quando usar, a confusão específica com o português). Cite o infinitivo ou a forma conjugada da frase-exemplo. PROIBIDO insight genérico ("o verbo muda conforme a pessoa") e PROIBIDO insight só de morfologia sem situação de uso.
- bridge.difference: frase completa comparando os dois exemplos. Sem ela, a tela de "A regra" só mostra o rótulo usageContext — isso é erro.
- analogy: null, a menos que mencione ESTE verbo e termine com ponto final em até 20 palavras.
- structureFormula: funções por extenso. Escreva [Sujeito], nunca [Suj] ou [Subj].
- brazilianTrap nesta lição:
  - wrongPortuguese: português NATURAL e gramatical, o pensamento do brasileiro ("Eu leio o livro"). NUNCA português quebrado ("Eu ler o livro", "Eu lire o livro").
  - wrong: a frase ERRADA na língua-alvo que sai desse pensamento ("Je lire le livre"). Tem que ser um erro real com ESTE verbo, não uma frase aleatória.
  - rightPortuguese: português natural da frase certa. Pode repetir o wrongPortuguese quando o pensamento está certo e só a forma na língua-alvo está errada.`;

  return { verbSpotlightBlock, verbRulesBlock };
}

type JsonField =
  | 'insight'
  | 'analogy'
  | 'explanation'
  | 'survivalTip'
  | 'culturalNote'
  | 'structureFormula'
  | 'formulaExample'
  | 'structureFormulas'
  | 'usageContext'
  | 'brazilianTrap'
  | 'retentionCheck'
  | 'patterns'
  | 'bridge'
  | 'items'
  | 'dialogueExample'
  | 'additionalExamples';

const ALL_FIELDS: JsonField[] = [
  'insight',
  'analogy',
  'explanation',
  'survivalTip',
  'culturalNote',
  'structureFormula',
  'formulaExample',
  'structureFormulas',
  'usageContext',
  'brazilianTrap',
  'retentionCheck',
  'patterns',
  'bridge',
  'items',
  'dialogueExample',
  'additionalExamples',
];

/** What each kind asks for. Fields a kind never shows are not requested (smaller prompt and answer). */
export const FIELDS_BY_KIND: Record<StandardBridgeKind, JsonField[]> = {
  usage: ALL_FIELDS,
  // One verb: the spotlight, its patterns and formulas; never a list of items.
  verb: ALL_FIELDS.filter((f) => f !== 'items'),
  // Words and expressions: one item per term, no grammar formula screens.
  lexical: [
    'insight',
    'analogy',
    'survivalTip',
    'culturalNote',
    'usageContext',
    'brazilianTrap',
    'retentionCheck',
    'items',
    'dialogueExample',
    'additionalExamples',
  ],
  // What to say in a situation and how it sounds; the bridge row compares the Brazilian way with the native one.
  social: [
    'insight',
    'survivalTip',
    'culturalNote',
    'usageContext',
    'brazilianTrap',
    'retentionCheck',
    'bridge',
    'items',
    'dialogueExample',
    'additionalExamples',
  ],
};

function jsonField(field: JsonField, grammarFocus: string): string {
  switch (field) {
    case 'insight':
      return `"insight": "1-2 frases em PT-BR SIMPLES — a sacada central: QUANDO usar na vida real (não só como formar)."`;
    case 'analogy':
      return `"analogy": "Opcional. 1 frase tipo 'Pensa assim: ...' — analogia do dia a dia. MAX 20 palavras. null se não ajudar."`;
    case 'explanation':
      return `"explanation": [
    "Item 1 (MAX 15 palavras): como montar a frase na prática, com exemplo PT → língua-alvo.",
    "Item 2 (MAX 15 palavras): por que brasileiros erram nesse ponto OU segundo uso da regra."
  ]`;
    case 'survivalTip':
      return `"survivalTip": "Âncora memorizável (mnemônico), NÃO reexplica a regra. MAX 12 palavras."`;
    case 'culturalNote':
      return `"culturalNote": "Detalhe cultural real de uso. MAX 15 palavras."`;
    case 'structureFormula':
      return `"structureFormula": "fórmula única quando há só UMA construção. Use colchetes e '+'. Escreva [Sujeito], nunca [Suj]. null se usar structureFormulas."`;
    case 'formulaExample':
      return `"formulaExample": { "target": "Frase real que instancia a fórmula única", "portuguese": "Tradução natural PT-BR" }`;
    case 'structureFormulas':
      return `"structureFormulas": [
    {
      "label": "Opção A (ex: necessidade geral)",
      "hint": "QUANDO usar esta construção. MAX 20 palavras.",
      "formula": "[il faut] + [verbo no infinitivo]",
      "example": { "target": "Il faut ranger.", "portuguese": "É preciso organizar." }
    },
    {
      "label": "Opção B (ex: obrigação pessoal)",
      "hint": "QUANDO usar esta construção. MAX 20 palavras.",
      "formula": "[Sujeito] + [devoir conjugado] + [verbo no infinitivo]",
      "example": { "target": "Je dois ranger.", "portuguese": "Eu preciso organizar." }
    }
  ]`;
    case 'usageContext':
      return `"usageContext": "Rótulo de 1-3 palavras do contexto DESTA frase (ex: 'No trabalho'). Nunca copie um exemplo genérico. Este campo NÃO substitui insight."`;
    case 'brazilianTrap':
      return `"brazilianTrap": {
    "wrong": "frase ERRADA na língua-alvo, o erro clássico do brasileiro com este ponto",
    "right": "frase CORRETA na língua-alvo",
    "wrongPortuguese": "português natural e gramatical do que a pessoa pensa. NUNCA infinitivo quebrado tipo 'Eu ler'.",
    "rightPortuguese": "tradução natural PT-BR da frase correta",
    "subtitle": "Subtítulo curto do erro",
    "explanation": "só o motivo do erro clássico. MAX 2 frases curtas."
  }`;
    case 'retentionCheck':
      return `"retentionCheck": {
    "question": "Prefira 'Como você diria X?' em PT-BR",
    "options": ["erro provável 1", "opção correta", "erro provável 2"],
    "correctIndex": 1
  }`;
    case 'patterns':
      return `"patterns": [
    { "label": "Afirmação", "target": "I speak", "portuguese": "Eu falo" },
    { "label": "Negação", "target": "I do not speak", "portuguese": "Eu não falo" },
    { "label": "Outra variação (opcional)", "target": "...", "portuguese": "..." }
  ]`;
    case 'bridge':
      return `"bridge": {
    "portuguese": "Use ^^ para destacar. ex: 'Eu ^^falo^^'",
    "target": "Use ^^ para destacar. ex: 'I ^^speak^^'",
    "difference": "O que muda entre as duas frases, citando a palavra ou forma concreta. MAX 20 palavras. Se funciona igual, comece com 'Igual ao português:'"
  }`;
    case 'items':
      return `"items": [
    { "target": "Expressão 1", "portuguese": "Tradução PT-BR", "logic": "Sacada curta (OPCIONAL)" }
  ]`;
    case 'dialogueExample':
      return `"dialogueExample": {
    "target": "Frase do diálogo acima que ilustra '${grammarFocus}' — VERBATIM",
    "portuguese": "Tradução natural PT-BR"
  }`;
    case 'additionalExamples':
      return `"additionalExamples": [
    { "target": "Exemplo extra 1 com vocabulário diferente, forma do tema entre ^^", "portuguese": "Equivalente PT-BR" },
    { "target": "Exemplo extra 2 com vocabulário diferente, forma do tema entre ^^", "portuguese": "Equivalente PT-BR" }
  ]`;
  }
}

const JOURNEY_ORDER: JsonField[] = [
  'insight',
  'analogy',
  'bridge',
  'explanation',
  'patterns',
  'dialogueExample',
  'additionalExamples',
  'brazilianTrap',
  'survivalTip',
  'retentionCheck',
];

/** "Jornada" line per field: what each field is FOR, so the model does not repeat itself. */
function journeyLine(field: JsonField, isGram: boolean, explanationRange: string): string | null {
  switch (field) {
    case 'insight':
      return '- insight = modelo mental (1 ideia de impacto)';
    case 'analogy':
      return '- analogy = opcional, 1 frase "pensa assim…" (analogia do dia a dia) — NÃO repita o insight';
    case 'bridge':
      return '- bridge.difference = o que muda, concretamente, entre bridge.portuguese e bridge.target (1 frase)';
    case 'explanation':
      return `- explanation = mecanismo/como montar + por quê${isGram ? ` — OBRIGATÓRIO em lições GRAM (${explanationRange})` : ' — omita se redundante'}`;
    case 'patterns':
      return '- patterns = 2-3 variações (contraste quando possível: Afirmação/Negação etc.)';
    case 'dialogueExample':
      return '- dialogueExample = frase verbatim do diálogo acima';
    case 'additionalExamples':
      return '- additionalExamples = até 2 itens, vocabulário DIFERENTE dos patterns, para generalização';
    case 'brazilianTrap':
      return '- brazilianTrap = erro que brasileiro cometeria (só aparece DEPOIS da regra no app)';
    case 'survivalTip':
      return '- survivalTip = âncora memorizável — NÃO reexplica a regra; é o mnemônico curto';
    case 'retentionCheck':
      return '- retentionCheck = preferência: "Como você diria X?" com 2-3 opções';
    default:
      return null;
  }
}

export function buildStandardUserPrompt(params: {
  dialogue: string;
  grammarFocus: string;
  language: SupportedLanguage;
  tag?: LessonTag;
  lessonRole?: LessonRole;
  level?: ProficiencyLevel;
  curriculumFocus?: string;
  spec?: LessonSpec | null;
  verbSpotlightBlock: string;
  verbRulesBlock: string;
  correctionBlock?: string;
  kind?: StandardBridgeKind;
}): string {
  const {
    dialogue,
    grammarFocus,
    language,
    tag,
    lessonRole,
    level,
    curriculumFocus,
    spec,
    verbSpotlightBlock,
    verbRulesBlock,
    correctionBlock,
    kind = 'usage',
  } = params;

  const fields = new Set(FIELDS_BY_KIND[kind]);
  const has = (f: JsonField) => fields.has(f);
  const lang = LANG_LABEL[language];

  const tagGuidance = buildTagBridgeGuidance(tag);
  const roleGuidance = buildLessonRolePromptGuidance(lessonRole);
  const ruleKind = kind === 'usage' || kind === 'verb';
  const focusGuidance = ruleKind ? buildGrammarFocusGuidance(grammarFocus, language) : '';
  const usageFirstGuidance = ruleKind ? buildUsageFirstPromptBlock() : '';
  const durationGuidance = ruleKind ? buildDurationGrammarFocusGuidance(grammarFocus, language) : '';
  const completenessGuidance = buildFocusCompletenessPromptBlock(grammarFocus);
  const ptBrLocalizationBlock = buildPtBrLocalizationPromptBlock();
  const isGram = tag === 'GRAM' || !tag;
  const upperLevel = isUpperLevel(level);
  const explanationRange = upperLevel ? '2-4 itens' : '1-2 itens';
  const visualFocus = [curriculumFocus, grammarFocus].filter(Boolean).join(' — ');
  // Grammar-rule blocks only where the kind has rule screens; a word list or a
  // social situation never gets a timeline, a formula or the usage-first rules.
  const visualOpts = { timeline: ruleKind };
  const visualAidsBlock = kind === 'social' ? '' : buildVisualAidsPromptBlock(visualFocus, visualOpts);
  const visualAidsJsonFields = kind === 'social' ? '' : buildVisualAidsJsonFields(visualFocus, visualOpts);
  const levelDepthBlock = ruleKind ? buildLevelDepthPromptBlock(level) : '';
  const concessionGuidance = ruleKind ? buildConcessionBridgeGuidance(visualFocus, language, level) : '';
  const kindRules = buildKindRules(kind, lang);
  const teachingQualityBlock =
    buildTeachingQualityPromptBlock(language) +
    buildTopicTrapPromptBlock([curriculumFocus, grammarFocus].filter(Boolean).join(' — '), language);

  const bridgeBlock = has('bridge')
    ? `
⚠️ CAMPO bridge — FRASES EXEMPLO, NUNCA META-EXPLICAÇÃO ⚠️
bridge.portuguese e bridge.target são EXCLUSIVAMENTE um par de frases exemplo paralelas (PT-BR ↔ ${lang}).
A explicação comparativa vai em insight, bridge.difference e explanation — NUNCA dentro de bridge.portuguese ou bridge.target.

ERRADO (meta-explicação — rejeitado pelo app):
{ "portuguese": "No português, a gente omite o objeto. No francês, você substitui pelo 'en'.", "target": "Em português, a gente omite. Em francês, você insere o 'en' antes do verbo." }

CERTO (frases concretas ilustrando a regra):
{ "portuguese": "Eu ^^quero mais^^", "target": "J'^^en^^ veux plus", "difference": "O francês exige 'en' para retomar o objeto; o português permite omitir." }

Regras do bridge:
- portuguese: frase curta em PT-BR como alguém falaria (pode omitir objeto se a regra for omissão).
- target: tradução/equivalente 100% em ${lang} — zero português neste campo.
- difference: única frase dizendo o que MUDA entre as duas frases acima, apontando o elemento concreto: uma palavra que só existe em um idioma, a ordem das palavras, ou a forma que muda. Cite as palavras entre aspas.
  CERTO: "Em português dizemos 'gostaria DE falar'; em francês não entra o 'de': 'voudrais parler'."
  ERRADO (vago, não mostra diferença nenhuma): "Os dois idiomas usam o condicional para amaciar o tom."
- Se os dois idiomas montam a frase do MESMO jeito, diga isso e aponte o que é igual, começando com "Igual ao português:". Ex.: "Igual ao português: 'pourrais' faz o papel de 'poderia', na mesma posição."
- PROIBIDO em difference: "os dois idiomas", "ambos", "assim como no português" sem citar a palavra que muda ou que é igual.
`
    : '';

  const journey = JOURNEY_ORDER.filter(has)
    .map((f) => journeyLine(f, isGram, explanationRange))
    .filter(Boolean)
    .join('\n');

  const json = `{
${ALL_FIELDS.filter(has)
  .map((f) => `  ${jsonField(f, grammarFocus)}`)
  .join(',\n')}${visualAidsJsonFields}${verbSpotlightBlock}
}`;

  const rules = buildCrucialRules(kind, has, explanationRange);

  return `Explique o padrão gramatical "${grammarFocus}" para um brasileiro aprendendo ${lang}.
${curriculumFocus && curriculumFocus !== grammarFocus ? `Tema da lição no currículo: "${curriculumFocus}" — ensine TODAS as formas que ele nomeia.
` : ''}
Contexto do diálogo:
"${dialogue}"

${buildKindHeader(kind)}

ORIENTAÇÃO POR TIPO DE LIÇÃO (tag: ${tag ?? 'GRAM'}):
${tagGuidance}
${roleGuidance ? `\nORIENTAÇÃO POR PAPEL PEDAGÓGICO:\n${roleGuidance}\n` : ''}
${usageFirstGuidance}
${focusGuidance}
${concessionGuidance}
${completenessGuidance}
${durationGuidance}
${ptBrLocalizationBlock}
${teachingQualityBlock}
${levelDepthBlock}
${visualAidsBlock}
${buildSpecBridgeBlock(spec ?? null)}
${correctionBlock ?? ''}

Você está falando com um falante nativo de português brasileiro. Use isso a seu favor: compare diretamente com o português, aponte os erros clássicos que brasileiros cometem e explique POR QUÊ a estrutura funciona diferente e QUANDO usar na vida real.
${bridgeBlock}
⚠️ FORMATO DE EXIBIÇÃO — JORNADA PEDAGÓGICA v3 ⚠️
Ordem cognitiva no app: Sacada → Fórmula → Exemplos → Radar de erro → Âncora → Quiz.
Cada campo do JSON tem uma FUNÇÃO COGNITIVA distinta. NÃO repita a mesma sacada em campos diferentes.
${journey}

⚠️ MISSÃO CENTRAL: ENTENDER PARA USAR (não decoreba) ⚠️
O objetivo é que o aluno REALMENTE ENTENDA a regra e saiba QUANDO aplicar na conversa — claro e suficiente, não raso e não só fórmula.
Você DEVE:
- Explicar com calma, usando comparações diretas com o português ("No português a gente faz X, mas no ${lang} faz Y porque...").
- Sempre responder: "em que situação da vida real eu uso isso?"
- Dar MÚLTIPLOS exemplos paralelos (PT-BR → ${lang}) para que o aluno veja o padrão se repetindo.
- Usar analogias do dia a dia quando ajudar (campo analogy).
- Incluir equivalências explícitas: para cada conceito, mostrar COMO se diz em português, COMO se diz na língua-alvo, e QUANDO escolher.
Mas NUNCA escreva como um livro acadêmico. Escreva como um amigo paciente explicando.
${buildPrecisionPromptBlock(grammarFocus)}
${buildAccessibleLanguagePromptBlock(upperLevel)}

Output ONLY este JSON (sem markdown):
${json}
${verbRulesBlock}${kindRules}

Regras Cruciais:
${rules}`;
}

/** Rules only one kind needs (lexical / social). Usage and verb keep the shared ones. */
function buildKindRules(kind: StandardBridgeKind, lang: string): string {
  if (kind === 'lexical') {
    return `
REGRAS DESTA LIÇÃO (VOCABULÁRIO / EXPRESSÕES):
- items: UM item por termo que o tema nomeia (até 5), na ordem do tema. target = o termo em ${lang} dentro de uma frase curta e real (ex.: "J'ai ^^le CV^^ ici."), portuguese = tradução fiel.
- items[].logic: OBRIGATÓRIO. QUANDO usar este termo e não o outro (MAX 15 palavras). Em par de confusão, cada logic diz a diferença ("amener: levar alguém e ficar junto").
- insight: a ideia que organiza a lista ou o par (ex.: "amener e emmener: o que muda é se você fica ou vai embora").
- brazilianTrap: o termo trocado ou a tradução ao pé da letra que o brasileiro faz com ESTE vocabulário.
- retentionCheck: "Como você diria X?" com os termos do tema como opções.
- NÃO envie bridge, patterns, explanation nem fórmulas nesta lição.`;
  }
  if (kind === 'social') {
    return `
REGRAS DESTA LIÇÃO (SITUAÇÃO SOCIAL / CULTURA):
- insight: o que muda nessa situação em relação ao Brasil (tom, formalidade, o que se espera dizer).
- items: 2-3 frases-chave da situação, prontas para usar. logic = QUANDO e com QUEM usar (formal/informal), MAX 15 palavras.
- bridge: como o brasileiro diria (tradução literal do português) × como o nativo diz. difference = por que a versão nativa soa melhor.
- culturalNote: OBRIGATÓRIO, um costume real ligado à situação.
- brazilianTrap: o erro de tom ou a tradução literal que soa estranha para o nativo.
- NÃO envie patterns, explanation nem fórmulas nesta lição.`;
  }
  return '';
}

function buildCrucialRules(
  kind: StandardBridgeKind,
  has: (f: JsonField) => boolean,
  explanationRange: string,
): string {
  const lines: string[] = [];
  const add = (text: string) => lines.push(text);

  if (kind === 'usage') {
    add("1. Se o tema for uma REGRA SISTÊMICA (ex: Plural, Passado), use 'bridge' e 'patterns' (2-3). Deixe 'items' como null.");
    add("2. Se o tema for uma LISTA de expressões, preencha 'items' (máx. 3). Deixe 'bridge' e 'patterns' como null.");
  }
  add('3. brazilianTrap: FOQUE no erro clássico DESTE ponto. wrongPortuguese é o pensamento em português natural e gramatical ("Eu leio o livro"), NUNCA português quebrado ("Eu ler o livro"). wrong é a frase errada na língua-alvo ("Je lire le livre"). right DEVE estar correto na língua-alvo. SEMPRE preencha wrongPortuguese e rightPortuguese.');
  if (has('bridge')) add('4. Destaque Visual: Use ^^ em bridge.target e bridge.portuguese.');
  if (has('explanation')) {
    add(`5. explanation: array de ${explanationRange.replace(' itens', '')} strings em GRAM. Nunca repita insight nem bridge.difference.`);
  }
  if (has('structureFormulas')) {
    add('5b. structureFormulas: use quando a regra tiver 2+ construções OU 2+ gatilhos de uso. Cada item com label + hint (QUANDO usar) + formula + example. Hint nunca pode ser vazio.');
  }
  if (has('formulaExample')) {
    add('5b2. formulaExample: quando usar structureFormula única, inclua 1 frase real + tradução PT-BR.');
  }
  add('5c. retentionCheck: prefira "Como você diria X?". correctIndex aponta para a opção certa de verdade.');
  add('6. dialogueExample.target: DEVE ser uma linha real do diálogo acima.');
  add(
    `7. additionalExamples: até 2 exemplos com vocabulário diferente dos ${has('patterns') ? 'patterns' : 'outros campos'}, SEMPRE ilustrando o mesmo grammarFocus; portuguese fiel ao target (sem inventar "por sua vez").`,
  );
  add('8. Todo texto em PT-BR exceto as frases na língua-alvo.');
  add(
    `9. ANTES DE RESPONDER: releia insight, ${has('explanation') ? 'explanation, ' : ''}brazilianTrap.explanation${has('bridge') ? ' e bridge.difference' : ''}. Se usou palavra proibida OU um brasileiro com ensino fundamental teria dificuldade, REESCREVA mais simples.`,
  );
  add('10. IDIOMA 100% PURO NA LÍNGUA-ALVO: zero português em campos target.');
  add(
    [
      '11. EVITE REPETIÇÕES:',
      '    - insight: modelo mental (A Sacada)',
      has('analogy') ? '    - analogy: analogia diferente do insight' : null,
      has('bridge') ? '    - bridge.difference: só estrutura do exemplo' : null,
      has('explanation') ? '    - explanation: como/por quê' : null,
      '    - brazilianTrap.explanation: só o motivo do erro',
      '    - survivalTip: só mnemônico (não repete insight)',
    ]
      .filter(Boolean)
      .join('\n'),
  );
  if (kind === 'usage') {
    add("12. ESTRUTURA E COMPLETUDE EM FRANCÊS: preposições + artigos → cobrir au / à la / aux / à l' quando aplicável.");
  }
  add('13. COMPLETUDE EM REGRAS COM MÚLTIPLOS USOS/TERMOS: se o grammarFocus nomeia 2+ itens (ex: "Amener e Emmener", "X VS Y"), ensine TODOS — structureFormulas/items/patterns + insight. Omitir um termo = conteúdo inválido.');
  return lines.join('\n');
}
