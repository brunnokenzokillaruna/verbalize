import type { ProficiencyLevel, SupportedLanguage } from '@/types';
import { buildFormationJsonTemplate, buildFormationPromptBlock } from '@/lib/grammarBridge/formation';
import { resolveConjugationPreviewTense } from '@/lib/grammarBridge/usagePedagogy';
import { buildPtBrLocalizationPromptBlock } from '@/lib/grammarBridge/ptBrLocalization';
import { buildTeachingQualityPromptBlock, isUpperLevel } from '@/lib/grammarBridge/visualPedagogy';
import { buildSpecBridgeBlock, type LessonSpec } from '@/lib/lessonSpecs';
import {
  buildAccessibleLanguagePromptBlock,
  buildPrecisionPromptBlock,
  LANG_LABEL,
} from '@/lib/grammarBridge/prompts/shared';

/**
 * Formation lessons get their own prompt: the morphology is the lesson, so the
 * usage-first rules (which forbid a morphology insight) and the timeline /
 * "which one do I use?" aids are left out. Usage is the next lesson's job,
 * except in "formação e uso" lessons, where formation.usage carries it.
 */
export function buildFormationUserPrompt(params: {
  dialogue: string;
  grammarFocus: string;
  curriculumFocus?: string;
  language: SupportedLanguage;
  level?: ProficiencyLevel;
  spec?: LessonSpec | null;
  correctionBlock?: string;
}): string {
  const { dialogue, grammarFocus, curriculumFocus, language, level, spec, correctionBlock } = params;
  const lang = LANG_LABEL[language];
  const focus = curriculumFocus ?? grammarFocus;
  const previewTense = resolveConjugationPreviewTense(focus, language);

  return `Ensine um brasileiro a MONTAR "${focus}" em ${lang}.
${curriculumFocus && curriculumFocus !== grammarFocus ? `O diálogo resumiu o tema como: "${grammarFocus}".\n` : ''}
Contexto do diálogo:
"${dialogue}"
${buildFormationPromptBlock(focus, language, previewTense)}

Você está falando com um falante nativo de português brasileiro. Compare com o português quando ajudar ("em português a gente diz 'eu falaria'; em francês…"), e aponte onde o brasileiro tropeça na montagem.
${buildPtBrLocalizationPromptBlock()}
${buildTeachingQualityPromptBlock(language, { withVariety: false })}
${buildSpecBridgeBlock(spec ?? null)}
${buildPrecisionPromptBlock(focus)}
${buildAccessibleLanguagePromptBlock(isUpperLevel(level))}
- Nesta lição você PODE usar "radical", "terminação", "auxiliar" e "particípio", sempre com um exemplo do lado.
${correctionBlock ?? ''}

Output ONLY este JSON (sem markdown):
${buildFormationJsonTemplate(focus)}

Regras finais:
1. Todo texto em PT-BR, exceto as formas e frases em ${lang}. Zero português em campos target/form/chain.
2. Use ^^ só em formation.reuse[].target (o pedaço reaproveitado), formation.lookalike (o pedaço que muda) e formation.usage[].target (a forma do tema).
3. dialogueExample.target: linha REAL do diálogo acima que usa a forma, só a fala (sem "Tu dis :", sem nome de quem fala, sem aspas); se nenhuma linha usar, null.
4. ANTES DE RESPONDER: confira cada forma da tabela, das receitas, dos irregulares e do "monte você". Na dúvida, tire o item.`;
}
