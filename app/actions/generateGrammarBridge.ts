'use server';

import { callGeminiJSON } from '@/services/gemini';
import { normalizeGrammarBridgeResult } from '@/lib/schemas/grammarBridge';
import {
  buildDurationGrammarFocusGuidance,
  buildPtBrLocalizationPromptBlock,
} from '@/lib/grammarBridge/ptBrLocalization';
import { buildFocusCompletenessPromptBlock } from '@/lib/grammarBridge/focusCompleteness';
import { buildSpecBridgeBlock, getLessonSpec, type LessonSpec } from '@/lib/lessonSpecs';
import {
  buildGrammarFocusGuidance,
  buildUsageFirstPromptBlock,
  resolveConjugationPreviewTense,
} from '@/lib/grammarBridge/usagePedagogy';
import {
  hydrateConjugationPreview,
  hydrateFormationTable,
} from '@/lib/grammarBridge/hydrateConjugationPreview';
import { resolveBridgeKind, type BridgeKind } from '@/lib/grammarBridge/bridgeKind';
import { buildFormationUserPrompt } from '@/lib/grammarBridge/prompts/formationPrompt';
import { getPreparedGrammarBridge } from '@/lib/lessonContent';
import {
  formatIssuesForRegen,
  gateGrammarBridge,
  salvageRejectedBridge,
  type BridgeIssue,
} from '@/lib/grammarBridge/verifyGrammarBridge';
import { filterUniqueSurvivalTip } from '@/lib/grammarBridgeDedup';
import { enrichBridgeWithVandertramp } from '@/lib/pedagogy/vandertramp';
import { buildConcessionBridgeGuidance, repairFrenchConcessiveTerms } from '@/lib/pedagogy/concession';
import type {
  SupportedLanguage,
  GrammarBridgeResult,
  LessonTag,
  LessonRole,
  ProficiencyLevel,
} from '@/types';
import { buildLessonRolePromptGuidance } from '@/lib/curriculum/lessonTopic';
import {
  buildLevelDepthPromptBlock,
  buildTeachingQualityPromptBlock,
  buildTopicTrapPromptBlock,
  buildVisualAidsJsonFields,
  buildVisualAidsPromptBlock,
  isUpperLevel,
} from '@/lib/grammarBridge/visualPedagogy';

const MAX_REGEN_ATTEMPTS = 2;

function buildTagBridgeGuidance(tag: LessonTag | undefined): string {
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

const LANG_LABEL: Record<SupportedLanguage, string> = {
  fr: 'French',
  en: 'American English',
};

interface GenerateGrammarBridgeParams {
  dialogue: string;
  grammarFocus: string;
  language: SupportedLanguage;
  tag?: LessonTag;
  lessonRole?: LessonRole;
  /** CEFR level of the lesson: B1+ gets deeper explanations. */
  level?: ProficiencyLevel;
  /** The curriculum's grammarFocus (grammarFocus may be the hook's paraphrase). */
  curriculumFocus?: string;
  /** Curriculum lesson id — loads the reviewed lesson spec when one exists. */
  lessonId?: string;
  /** Offline generator only: write a fresh bridge even when reviewed content exists. */
  ignorePreparedContent?: boolean;
  /** Offline generator only: a reviewer's objections to the previous draft, fixed on the first try. */
  reviewerCorrections?: string[];
}

function buildSystemPrompt(language: SupportedLanguage): string {
  return `Você é um amigo brasileiro fera em ${LANG_LABEL[language]} explicando gramática de um jeito que qualquer pessoa entende, sem parecer robô ou professor formal.
Regras de Humanidade:
- ZERO "IA-ismos": nada de "Certamente", "Aqui está seu guia", "Entender a nuance é essencial".
- Use gírias leves e naturais (tipo, né, olha só, a gente).
- Seja CLARO E SUFICIENTE: frases curtas, mas explique o mecanismo com profundidade — o aluno precisa REALMENTE entender e saber QUANDO usar na vida real (não só decorar fórmula).
- Use emojis SPARINGLY para dar um toque humano (ex: 😉, 🚀).
Respond with ONLY valid JSON, no markdown, no explanation.`;
}

function buildVerbBlocks(grammarFocus: string, language: SupportedLanguage, isVerbLesson: boolean) {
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
    "conjugationPreview": []
  }`;

  const verbRulesBlock = `
REGRAS EXTRA PARA LIÇÃO DE VERBO:
- verbSpotlight.infinitive: use o pronome/marcador correto da língua (ex: em FR é 'être', não 'to be'; em EN é 'to be').
- verbSpotlight.conjugationPreview: SEMPRE envie []. O servidor preenche as formas do tempo "${conjugationTense}" a partir do banco de conjugações — NÃO invente conjugações (economiza tokens e evita erro).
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

function buildUserPrompt(params: {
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
  } = params;

  const tagGuidance = buildTagBridgeGuidance(tag);
  const roleGuidance = buildLessonRolePromptGuidance(lessonRole);
  const focusGuidance = buildGrammarFocusGuidance(grammarFocus, language);
  const usageFirstGuidance = buildUsageFirstPromptBlock();
  const durationGuidance = buildDurationGrammarFocusGuidance(grammarFocus, language);
  const completenessGuidance = buildFocusCompletenessPromptBlock(grammarFocus);
  const ptBrLocalizationBlock = buildPtBrLocalizationPromptBlock();
  const isGram = tag === 'GRAM' || !tag;
  const upperLevel = isUpperLevel(level);
  const explanationRange = upperLevel ? '2-4 itens' : '1-2 itens';
  const visualFocus = [curriculumFocus, grammarFocus].filter(Boolean).join(' — ');
  const visualAidsBlock = buildVisualAidsPromptBlock(visualFocus);
  const visualAidsJsonFields = buildVisualAidsJsonFields(visualFocus);
  const levelDepthBlock = buildLevelDepthPromptBlock(level);
  const concessionGuidance = buildConcessionBridgeGuidance(visualFocus, language, level);
  const teachingQualityBlock =
    buildTeachingQualityPromptBlock(language) +
    buildTopicTrapPromptBlock([curriculumFocus, grammarFocus].filter(Boolean).join(' — '), language);

  return `Explique o padrão gramatical "${grammarFocus}" para um brasileiro aprendendo ${LANG_LABEL[language]}.
${curriculumFocus && curriculumFocus !== grammarFocus ? `Tema da lição no currículo: "${curriculumFocus}" — ensine TODAS as formas que ele nomeia.
` : ''}
Contexto do diálogo:
"${dialogue}"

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

⚠️ CAMPO bridge — FRASES EXEMPLO, NUNCA META-EXPLICAÇÃO ⚠️
bridge.portuguese e bridge.target são EXCLUSIVAMENTE um par de frases exemplo paralelas (PT-BR ↔ ${LANG_LABEL[language]}).
A explicação comparativa vai em insight, bridge.difference e explanation — NUNCA dentro de bridge.portuguese ou bridge.target.

ERRADO (meta-explicação — rejeitado pelo app):
{ "portuguese": "No português, a gente omite o objeto. No francês, você substitui pelo 'en'.", "target": "Em português, a gente omite. Em francês, você insere o 'en' antes do verbo." }

CERTO (frases concretas ilustrando a regra):
{ "portuguese": "Eu ^^quero mais^^", "target": "J'^^en^^ veux plus", "difference": "O francês exige 'en' para retomar o objeto; o português permite omitir." }

Regras do bridge:
- portuguese: frase curta em PT-BR como alguém falaria (pode omitir objeto se a regra for omissão).
- target: tradução/equivalente 100% em ${LANG_LABEL[language]} — zero português neste campo.
- difference: única frase explicando a diferença estrutural entre as duas frases acima.

⚠️ FORMATO DE EXIBIÇÃO — JORNADA PEDAGÓGICA v3 ⚠️
Ordem cognitiva no app: Sacada → Fórmula → Exemplos → Radar de erro → Âncora → Quiz.
Cada campo do JSON tem uma FUNÇÃO COGNITIVA distinta. NÃO repita a mesma sacada em campos diferentes.
- insight = modelo mental (1 ideia de impacto)
- analogy = opcional, 1 frase "pensa assim…" (analogia do dia a dia) — NÃO repita o insight
- bridge.difference = diferença estrutural do exemplo principal (1 frase)
- explanation = mecanismo/como montar + por quê${isGram ? ` — OBRIGATÓRIO em lições GRAM (${explanationRange})` : ' — omita se redundante'}
- patterns = 2-3 variações (contraste quando possível: Afirmação/Negação etc.)
- dialogueExample = frase verbatim do diálogo acima
- additionalExamples = até 2 itens, vocabulário DIFERENTE dos patterns, para generalização
- brazilianTrap = erro que brasileiro cometeria (só aparece DEPOIS da regra no app)
- survivalTip = âncora memorizável — NÃO reexplica a regra; é o mnemônico curto
- retentionCheck = preferência: "Como você diria X?" com 2-3 opções

⚠️ MISSÃO CENTRAL: ENTENDER PARA USAR (não decoreba) ⚠️
O objetivo é que o aluno REALMENTE ENTENDA a regra e saiba QUANDO aplicar na conversa — claro e suficiente, não raso e não só fórmula.
Você DEVE:
- Explicar com calma, usando comparações diretas com o português ("No português a gente faz X, mas no ${LANG_LABEL[language]} faz Y porque...").
- Sempre responder: "em que situação da vida real eu uso isso?"
- Dar MÚLTIPLOS exemplos paralelos (PT-BR → ${LANG_LABEL[language]}) para que o aluno veja o padrão se repetindo.
- Usar analogias do dia a dia quando ajudar (campo analogy).
- Incluir equivalências explícitas: para cada conceito, mostrar COMO se diz em português, COMO se diz na língua-alvo, e QUANDO escolher.
Mas NUNCA escreva como um livro acadêmico. Escreva como um amigo paciente explicando.

⚠️ PRECISÃO LINGUÍSTICA — CRÍTICO (não ensine errado; ensinar errado é pior do que não ensinar) ⚠️
- Toda frase na língua-alvo (bridge.target, patterns.target, formula examples, brazilianTrap.right, opção correta do quiz, conjugações) DEVE ser gramaticalmente correta e natural.
- Toda tradução PT-BR (*.portuguese) DEVE ser FIEL ao sentido da frase-alvo correspondente: mesmo sujeito, verbo, negação e complementos. NÃO acrescente conectores inventados ("por sua vez", "já", "então", "por outro lado") se a frase-alvo não tiver equivalente.
- Exemplo proibido: target "Lui, il ne veut pas venir." → portuguese "Ele, por sua vez, não quer vir." Correto: "Ele não quer vir."
- brazilianTrap.wrong é o ÚNICO lugar permitido para frase errada — e deve ser o erro clássico do brasileiro, NÃO um "certo" disfarçado.
- insight/explanation NÃO podem afirmar regra falsa (gênero, contração, ordem, conjugação inventada).
- additionalExamples devem ilustrar "${grammarFocus}" — não frases de outra regra gramatical.
- ANTES DE FECHAR O JSON: checklist mental — "cada campo marcado como certo está certo de verdade? cada portuguese diz a mesma coisa que o target?"

⚠️ LINGUAGEM ACESSÍVEL — REGRA CRÍTICA ⚠️
O público inclui brasileiros com baixa escolaridade. Escreva como se estivesse explicando para um amigo que nunca estudou gramática, não como livro didático.

PALAVRAS E EXPRESSÕES PROIBIDAS (substitua por alternativas simples):
- "estados permanentes e temporários" → dê exemplos concretos como "ser brasileiro" vs "estar cansado"
- "unificar", "unificando", "unifica os conceitos" → "junta os dois", "serve para os dois casos"
- "eliminar a distinção", "elimina a distinção" → "não separa", "não faz diferença entre"
- "equivalente direto" → "é igual a", "faz o papel de", "funciona como"
- "estrutura", "estrutura é simples" → "jeito de montar a frase", "a ordem é"
- "o contexto exige" → "quando você quer dizer", "na hora de falar de"
- "verbos auxiliares extras", "auxiliares" → "outros verbos juntos", "verbo a mais"
- "interferência do português" → "a gente tenta fazer igual ao português"
- "nuance", "distinção sutil" → "diferença pequena", "detalhe"
- "conceito", "conceitos" → "ideia", "jeito"
- "implica", "remete a", "denota" → "quer dizer", "significa"
- "portanto", "por conseguinte", "dessa forma" → "então", "aí", "por isso"
- "adjetivo", "localização", "advérbio" → dê exemplo em vez do termo técnico ("uma palavra tipo 'grande' ou 'perto'")
- "conjugado", "flexionado" → "do jeito certo pra cada pessoa (eu, você, ele...)"

ESTILO OBRIGATÓRIO:
- Frases curtas: máximo 15 palavras cada${upperLevel ? ' (no nível B1+ vale o limite do bloco de PROFUNDIDADE acima)' : ''}.
- Palavras simples: se tem uma palavra de 4 sílabas quando uma de 2 serve, troque.
- Exemplos concretos > descrições abstratas.
- Tom de amigo: "você", "a gente", "tipo", "né", "sacou".
- Prefira "você usa X" em vez de "X é usado".

EXEMPLO RUIM (NÃO escreva assim):
"O verbo 'être' é o equivalente direto de ser e estar, eliminando a distinção que fazemos entre estados permanentes e temporários."

EXEMPLO BOM (escreva assim):
"Em francês, 'être' serve pros dois verbos do português: ser e estar. 'Eu sou brasileiro' e 'eu estou cansado' usam o mesmo verbo lá."

Output ONLY este JSON (sem markdown):
{
  "insight": "1-2 frases em PT-BR SIMPLES — a sacada central: QUANDO usar na vida real (não só como formar).",
  "analogy": "Opcional. 1 frase tipo 'Pensa assim: ...' — analogia do dia a dia. MAX 20 palavras. null se não ajudar.",
  "explanation": [
    "Item 1 (MAX 15 palavras): como montar a frase na prática, com exemplo PT → língua-alvo.",
    "Item 2 (MAX 15 palavras): por que brasileiros erram nesse ponto OU segundo uso da regra."
  ],
  "survivalTip": "Âncora memorizável (mnemônico), NÃO reexplica a regra. MAX 12 palavras.",
  "culturalNote": "Detalhe cultural real de uso. MAX 15 palavras.",
  "structureFormula": "fórmula única quando há só UMA construção. Use colchetes e '+'. Escreva [Sujeito], nunca [Suj]. null se usar structureFormulas.",
  "formulaExample": { "target": "Frase real que instancia a fórmula única", "portuguese": "Tradução natural PT-BR" },
  "structureFormulas": [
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
  ],
  "usageContext": "Rótulo de 1-3 palavras do contexto DESTA frase (ex: 'No trabalho'). Nunca copie um exemplo genérico. Este campo NÃO substitui insight.",
  "brazilianTrap": {
    "wrong": "frase ERRADA na língua-alvo, o erro clássico do brasileiro com este ponto",
    "right": "frase CORRETA na língua-alvo",
    "wrongPortuguese": "português natural e gramatical do que a pessoa pensa. NUNCA infinitivo quebrado tipo 'Eu ler'.",
    "rightPortuguese": "tradução natural PT-BR da frase correta",
    "subtitle": "Subtítulo curto do erro",
    "explanation": "só o motivo do erro clássico. MAX 2 frases curtas."
  },
  "retentionCheck": {
    "question": "Prefira 'Como você diria X?' em PT-BR",
    "options": ["erro provável 1", "opção correta", "erro provável 2"],
    "correctIndex": 1
  },
  "patterns": [
    { "label": "Afirmação", "target": "I speak", "portuguese": "Eu falo" },
    { "label": "Negação", "target": "I do not speak", "portuguese": "Eu não falo" },
    { "label": "Outra variação (opcional)", "target": "...", "portuguese": "..." }
  ],
  "bridge": {
    "portuguese": "Use ^^ para destacar. ex: 'Eu ^^falo^^'",
    "target": "Use ^^ para destacar. ex: 'I ^^speak^^'",
    "difference": "Diferença estrutural em 1 frase. MAX 15 palavras."
  },
  "items": [
    { "target": "Expressão 1", "portuguese": "Tradução PT-BR", "logic": "Sacada curta (OPCIONAL)" }
  ],
  "dialogueExample": {
    "target": "Frase do diálogo acima que ilustra '${grammarFocus}' — VERBATIM",
    "portuguese": "Tradução natural PT-BR"
  },
  "additionalExamples": [
    { "target": "Exemplo extra 1 com vocabulário diferente", "portuguese": "Equivalente PT-BR" },
    { "target": "Exemplo extra 2 com vocabulário diferente", "portuguese": "Equivalente PT-BR" }
  ]${visualAidsJsonFields}${verbSpotlightBlock}
}
${verbRulesBlock}

Regras Cruciais:
1. Se o tema for uma REGRA SISTÊMICA (ex: Plural, Passado), use 'bridge' e 'patterns' (2-3). Deixe 'items' como null.
2. Se o tema for uma LISTA de expressões, preencha 'items' (máx. 3). Deixe 'bridge' e 'patterns' como null.
3. brazilianTrap: FOQUE no erro clássico DESTE ponto. wrongPortuguese é o pensamento em português natural e gramatical ("Eu leio o livro"), NUNCA português quebrado ("Eu ler o livro"). wrong é a frase errada na língua-alvo ("Je lire le livre"). right DEVE estar correto na língua-alvo. SEMPRE preencha wrongPortuguese e rightPortuguese.
4. Destaque Visual: Use ^^ em bridge.target e bridge.portuguese.
5. explanation: array de ${explanationRange.replace(' itens', '')} strings em GRAM. Nunca repita insight nem bridge.difference.
5b. structureFormulas: use quando a regra tiver 2+ construções OU 2+ gatilhos de uso. Cada item com label + hint (QUANDO usar) + formula + example. Hint nunca pode ser vazio.
5b2. formulaExample: quando usar structureFormula única, inclua 1 frase real + tradução PT-BR.
5c. retentionCheck: prefira "Como você diria X?". correctIndex aponta para a opção certa de verdade.
6. dialogueExample.target: DEVE ser uma linha real do diálogo acima.
7. additionalExamples: até 2 exemplos com vocabulário diferente dos patterns, SEMPRE ilustrando o mesmo grammarFocus; portuguese fiel ao target (sem inventar "por sua vez").
8. Todo texto em PT-BR exceto as frases na língua-alvo.
9. ANTES DE RESPONDER: releia insight, explanation, brazilianTrap.explanation e bridge.difference. Se usou palavra proibida OU um brasileiro com ensino fundamental teria dificuldade, REESCREVA mais simples.
10. IDIOMA 100% PURO NA LÍNGUA-ALVO: zero português em campos target.
11. EVITE REPETIÇÕES:
    - insight: modelo mental (A Sacada)
    - analogy: analogia diferente do insight
    - bridge.difference: só estrutura do exemplo
    - explanation: como/por quê
    - brazilianTrap.explanation: só o motivo do erro
    - survivalTip: só mnemônico (não repete insight)
12. ESTRUTURA E COMPLETUDE EM FRANCÊS: preposições + artigos → cobrir au / à la / aux / à l' quando aplicável.
13. COMPLETUDE EM REGRAS COM MÚLTIPLOS USOS/TERMOS: se o grammarFocus nomeia 2+ itens (ex: "Amener e Emmener", "X VS Y"), ensine TODOS — structureFormulas/items/patterns + insight. Omitir um termo = conteúdo inválido.`;
}

async function finalizeBridge(
  bridge: GrammarBridgeResult,
  language: SupportedLanguage,
  grammarFocus: string,
  kind: BridgeKind,
): Promise<GrammarBridgeResult> {
  const normalized = normalizeGrammarBridgeResult({ ...bridge, bridgeKind: kind }, language, grammarFocus);
  if (!normalized) return bridge;

  if (kind === 'formation') {
    // The formation screens carry their own table and examples. Drop what they never show
    // (a verb spotlight would teach one verb instead of the tense; the bridge row is
    // rebuilt from the dialogue line by the normalizer) so the verifier does not pay for it.
    for (const key of ['verbSpotlight', 'bridge', 'patterns', 'structureFormula', 'structureFormulas', 'formulaExample', 'timeline', 'decisionGuide', 'items'] as const) {
      delete normalized[key];
    }
    return hydrateFormationTable(normalized, language, grammarFocus);
  }

  const enriched = enrichBridgeWithVandertramp(normalized, grammarFocus, language);

  const tip = filterUniqueSurvivalTip(enriched.survivalTip, enriched);
  if (tip !== enriched.survivalTip) {
    enriched.survivalTip = tip;
  }

  // Fill conjugationPreview from Firestore/Gemini verb cache (generate-once).
  return hydrateConjugationPreview(enriched, language, grammarFocus);
}

/**
 * Generates a Grammar Bridge using the Portuguese Bridge Method.
 * Runs local + Gemini accuracy gate; regenerates with feedback on core issues.
 * Returns null only if generation fails or retries are exhausted (safer than teaching wrong).
 */
export async function generateGrammarBridge(
  params: GenerateGrammarBridgeParams,
): Promise<GrammarBridgeResult | null> {
  const { dialogue, language, tag, lessonRole, level, curriculumFocus } = params;
  const spec = getLessonSpec(params.lessonId);
  const grammarFocus = repairFrenchConcessiveTerms(params.grammarFocus);

  // Reviewed content: every learner gets the same checked rule, with no live call.
  const prepared = params.ignorePreparedContent ? null : getPreparedGrammarBridge(params.lessonId);
  if (prepared) {
    return hydrateConjugationPreview(prepared, language, grammarFocus);
  }

  const kind = resolveBridgeKind({ tag, grammarFocus, curriculumFocus });
  const focusForForms = curriculumFocus ?? grammarFocus;

  try {
    const systemPrompt = buildSystemPrompt(language);
    const isVerbLesson = tag === 'VERB' && kind !== 'formation';
    const { verbSpotlightBlock, verbRulesBlock } = buildVerbBlocks(
      grammarFocus,
      language,
      isVerbLesson,
    );

    let correctionBlock: string | undefined = params.reviewerCorrections?.length
      ? `
⚠️ CORREÇÃO OBRIGATÓRIA — um revisor reprovou a versão anterior. Corrija TODOS estes pontos:
${params.reviewerCorrections.map((c) => `- ${c}`).join('\n')}
`
      : undefined;
    let lastRaw: GrammarBridgeResult | null = null;
    let lastNormalized: GrammarBridgeResult | null = null;
    let lastIssues: BridgeIssue[] = [];

    for (let attempt = 0; attempt <= MAX_REGEN_ATTEMPTS; attempt++) {
      const prompt = kind === 'formation'
        ? buildFormationUserPrompt({
            dialogue,
            grammarFocus,
            curriculumFocus,
            language,
            level,
            spec,
            correctionBlock,
          })
        : buildUserPrompt({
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
      });

      const raw = await callGeminiJSON<GrammarBridgeResult>(
        prompt,
        systemPrompt,
        kind === 'formation' ? 4500 : 3500,
        // The rule is what the learner studies: write it with the stronger
        // model, and cap its thinking so the cost per lesson stays small.
        2048,
        'critical',
      );
      lastRaw = raw;

      const normalized = await finalizeBridge(raw, language, focusForForms, kind);
      if (!normalized) continue;
      lastNormalized = normalized;

      const gate = await gateGrammarBridge(normalized, language, grammarFocus, spec);

      if (gate.ok) {
        // Re-hydrate after sanitize in case salvage stripped preview mid-gate.
        const shipped = gate.sanitized ?? normalized;
        return kind === 'formation'
          ? shipped
          : hydrateConjugationPreview(shipped, language, grammarFocus);
      }

      lastIssues = gate.issues;

      console.warn(
        `[generateGrammarBridge] Attempt ${attempt + 1} failed accuracy gate:`,
        gate.issues.map((i) => `${i.field}: ${i.problem}`).join('; '),
      );

      if (attempt >= MAX_REGEN_ATTEMPTS) break;

      correctionBlock = `
⚠️ CORREÇÃO OBRIGATÓRIA — a versão anterior tinha erros de precisão. Reescreva o JSON completo corrigindo:
${formatIssuesForRegen(gate.issues)}
- Se o erro está só na tradução PT-BR, corrija SÓ o campo "portuguese" e mantenha a frase em ${LANG_LABEL[language]} igual. NUNCA coloque palavras em português dentro de "target".

JSON anterior (corrija o necessário, mantenha o que estiver certo):
${JSON.stringify(normalized)}
`;
    }

    const salvaged = lastNormalized ? salvageRejectedBridge(lastNormalized, lastIssues) : null;
    if (salvaged) {
      const dropped = lastIssues
        .filter((issue) => issue.severity === 'core')
        .map((issue) => issue.field)
        .join(', ');
      console.warn(
        `[generateGrammarBridge] Salvaged bridge after dropping rejected claims: ${dropped}`,
      );
      return finalizeBridge(salvaged, language, focusForForms, kind);
    }

    console.error(
      '[generateGrammarBridge] Exhausted regen attempts — returning null (will skip grammar phase)',
      lastRaw ? '(last raw had content)' : '(no raw)',
    );
    return null;
  } catch (err) {
    console.error('[generateGrammarBridge] Error:', err);
    return null;
  }
}
