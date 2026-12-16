import { callStrongJSON } from './common';

export type Judgement = {
  rule: { correct: boolean; errors: string[] };
  complete: { ok: boolean; missing: string[] };
  translations: { ok: boolean; errors: string[] };
  trap: { applicable: boolean; real: boolean; minimalPair: boolean; notes: string };
  visual: { needed: boolean; present: boolean; correct: boolean; notes: string };
  exercises: Array<{ i: number; type: string; correct: boolean; singleAnswer: boolean; trainsFocus: boolean; problem: string }>;
  portuguese: { ok: boolean; errors: string[] };
  score: number;
  worst: string;
};

const SYSTEM = `Você é um professor nativo, muito exigente, de francês e de inglês americano para brasileiros, e revisor de qualidade de um app de idiomas.
Você avalia UMA lição gerada por IA. Aponte só erros REAIS (gramática, fato linguístico falso, tradução infiel, gabarito errado, exercício com duas respostas certas), citando o trecho exato. Não reclame de estilo ou de escolhas razoáveis.
Responda APENAS com JSON.`;

function compactLesson(a: Record<string, unknown>): string {
  const lesson = a.lesson as Record<string, unknown>;
  const hook = (a.hook ?? {}) as Record<string, unknown>;
  return JSON.stringify(
    {
      lesson: {
        id: lesson.id,
        language: lesson.language,
        level: lesson.level,
        tag: lesson.tag,
        tituloNaTela: lesson.uiTitle,
        temaDoCurriculo: lesson.grammarFocus,
        cenario: lesson.theme,
      },
      dialogo: hook.dialogue,
      traducoesDoDialogo: hook.dialogueTranslations,
      vocabularioNovo: hook.newVocabulary,
      resumoDoFoco: hook.grammarFocus,
      telasDaRegra: a.steps ?? null,
      exercicios: a.exercises ?? [],
    },
    null,
    1,
  );
}

export async function judgeLesson(artifacts: Record<string, unknown>): Promise<Judgement> {
  const prompt = `Avalie esta lição (o que o aluno brasileiro vê, na ordem do app).
O diálogo é conversa espontânea: registro falado nele é aceitável. Já as telas da regra e os gabaritos dos exercícios são MODELO e devem estar corretos no registro padrão.

LIÇÃO:
${compactLesson(artifacts)}

Responda com este JSON (em português nas descrições, citando o trecho exato entre aspas):
{
  "rule": { "correct": true|false, "errors": ["regra falsa ou frase-modelo errada nas telas da regra"] },
  "complete": { "ok": true|false, "missing": ["o que falta para cobrir 'temaDoCurriculo' no nível indicado (formas, usos ou contraste essenciais)"] },
  "translations": { "ok": true|false, "errors": ["tradução PT-BR infiel (tempo/modo, sujeito, sentido) na regra ou nos exercícios"] },
  "trap": { "applicable": true|false, "real": true|false, "minimalPair": true|false, "notes": "a armadilha (Radar de erro) mostra um erro que brasileiro comete de verdade? wrong e right diferem só no ponto ensinado?" },
  "visual": { "needed": true|false, "present": true|false, "correct": true|false, "notes": "linha do tempo / 'qual eu uso?' ajudariam aqui? se existem, estão certos?" },
  "exercises": [ { "i": 0, "type": "tipo", "correct": true|false, "singleAnswer": true|false, "trainsFocus": true|false, "problem": "vazio se ok" } ],
  "portuguese": { "ok": true|false, "errors": ["português do Brasil errado ou artificial nas instruções/traduções"] },
  "score": 0-10,
  "worst": "o pior problema da lição em 1 frase (ou 'nenhum')"
}
Regras:
- Sem telas da regra (telasDaRegra null): rule.correct=true, complete avalia só diálogo+exercícios, trap.applicable=false, visual.needed=false.
- exercises: um item por exercício, na ordem. correct=false se o gabarito está errado, se a frase-alvo tem erro, ou se o enunciado PT não bate com a resposta. singleAnswer=false se outra opção/resposta também estaria certa e seria rejeitada. trainsFocus=true se o exercício pratica o tema da lição (vocabulário da lição conta para VOC).
- Se não houver exercícios, devolva "exercises": [].`;
  return callStrongJSON<Judgement>(prompt, SYSTEM, { maxOutputTokens: 32768, temperature: 0.1 });
}
