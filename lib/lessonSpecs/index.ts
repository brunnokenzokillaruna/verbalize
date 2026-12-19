import { LESSON_SPEC_DATA } from '@/lib/curriculum/specs/registry';
import type { GrammarBridgeResult } from '@/types';
import { collectBridgeTeachingCorpus, termAppearsInText } from '@/lib/grammarBridge/focusCompleteness';
import { lessonSpecSchema, type LessonSpec } from './schema';

export type { LessonSpec } from './schema';

const cache = new Map<string, LessonSpec | null>();

/** The reviewed spec for a lesson, or null when the lesson has none (the app then works as before). */
export function getLessonSpec(lessonId?: string | null): LessonSpec | null {
  if (!lessonId || process.env.LESSON_SPECS_DISABLED === '1') return null;
  if (cache.has(lessonId)) return cache.get(lessonId)!;
  const raw = LESSON_SPEC_DATA[lessonId];
  const parsed = raw ? lessonSpecSchema.safeParse(raw) : null;
  const spec = parsed?.success ? parsed.data : null;
  cache.set(lessonId, spec);
  return spec;
}

function formsList(spec: LessonSpec): string {
  return spec.forms
    .map((f, i) => `${i + 1}. ${f.name} — ${f.pattern}\n   quando: ${f.whenToUse}\n   em PT: ${f.ptEquivalent}\n   ex: "${f.example.target}" = "${f.example.pt}"`)
    .join('\n');
}

function trapsList(spec: LessonSpec): string {
  return spec.brazilianTraps
    .map((t) => `- ERRADO "${t.wrong}" → CERTO "${t.right}" (o brasileiro pensa: "${t.ptThought}") — ${t.why}`)
    .join('\n');
}

function sentencesList(spec: LessonSpec, max = 16): string {
  return spec.modelSentences
    .slice(0, max)
    .map((s) => `- [${s.form}] "${s.target}" = "${s.pt}"`)
    .join('\n');
}

/** Hook (dialogue) generation: which forms the scene must show. */
export function buildSpecHookBlock(spec: LessonSpec | null): string {
  if (!spec) return '';
  const forms = spec.forms.map((f) => `${f.name} (${f.pattern}) e.g. "${f.example.target}"`).join('\n- ');
  return `
LESSON SPEC (authoritative, reviewed by a teacher — follow it over any other hint):
Goal: ${spec.focusSummary}
The dialogue must naturally show these forms (each at least once when the scene allows; the main contrast should be visible):
- ${forms}
Main contrast: ${spec.mainContrast}
Never put these known learner mistakes in the dialogue: ${spec.brazilianTraps.map((t) => `"${t.wrong}"`).join(', ')}.
Out of scope (do not feature): ${spec.outOfScope.join('; ') || '-'}.
"grammarFocus" in the JSON: one sentence that names these forms.`;
}

/** Grammar Bridge: what to teach, exactly. */
export function buildSpecBridgeBlock(spec: LessonSpec | null): string {
  if (!spec) return '';
  const visual =
    spec.visualHint === 'timeline'
      ? 'Use a linha do tempo (timeline) se os campos existirem.'
      : spec.visualHint === 'decision'
        ? 'Use o guia "qual eu uso?" (decisionGuide) se o campo existir, com as formas da ficha.'
        : spec.visualHint === 'table'
          ? 'Mostre as formas lado a lado (structureFormulas/patterns).'
          : '';
  return `
📋 FICHA DA LIÇÃO — AUTORITATIVA (revisada por professor; vale mais que qualquer outra orientação acima)
Objetivo: ${spec.focusSummary}

FORMAS A ENSINAR — exatamente estas, todas, nada além:
${formsList(spec)}

CONTRASTE PRINCIPAL (use no insight e no bridge.difference): ${spec.mainContrast}

ARMADILHAS REAIS (o brazilianTrap da lição deve ser UMA destas, copiada — wrong/right/explicação):
${trapsList(spec)}

FRASES-MODELO REVISADAS (prefira copiar daqui os exemplos de structureFormulas, patterns, bridge e retentionCheck — já estão corretas e com tradução fiel):
${sentencesList(spec)}

FORA DO ESCOPO (não ensine aqui): ${spec.outOfScope.join('; ') || '-'}
${visual}
Cada forma da lista acima precisa aparecer pelo nome ou pela palavra-chave em structureFormulas, patterns ou insight — senão a lição é rejeitada.`;
}

/** Practice exercises: what to drill and which distractors to use. */
export function buildSpecPracticeBlock(spec: LessonSpec | null): string {
  if (!spec) return '';
  return `
LESSON SPEC (authoritative, teacher-reviewed — follow it over any other guidance):
Goal: ${spec.focusSummary}
Forms to drill (spread the 5 exercises across them; at least 4 of 5 must require choosing or producing one of these forms):
${spec.forms.map((f) => `- ${f.name}: ${f.pattern} — ${f.whenToUse}`).join('\n')}
Main contrast to test: ${spec.mainContrast}
Real Brazilian mistakes — use them as the WRONG options / error-correction items (never as a correct answer):
${spec.brazilianTraps.map((t) => `- wrong "${t.wrong}" → right "${t.right}"`).join('\n')}
Reviewed model sentences (correct, faithful PT-BR) — adapt them for answer keys; keep their tense/mood in the PT prompt:
${sentencesList(spec, 12)}
Out of scope (do not test): ${spec.outOfScope.join('; ') || '-'}.
Every exercise must have exactly ONE correct answer: if a distractor would also be correct in that context, replace it.`;
}

/** Spec forms the Grammar Bridge never mentions (completeness check). */
export function findMissingSpecForms(bridge: GrammarBridgeResult, spec: LessonSpec | null): string[] {
  if (!spec) return [];
  const corpus = collectBridgeTeachingCorpus(bridge).replace(/[‘’]/g, "'");
  return spec.forms
    .filter((f) => {
      const key = formKey(f.name);
      if (!key) return false;
      if (termAppearsInText(key, corpus)) return false;
      // Accept the example sentence's key fragment or the full name too.
      return !termAppearsInText(f.name, corpus);
    })
    .map((f) => f.name);
}

/** The distinctive words of a form name: "même si + indicatif" → "même si". */
export function formKey(name: string): string {
  return name
    .split(/\s[+(—–-]\s?|\(|:/)[0]
    // Keep apostrophes: "can't" must not become "cant".
    .replace(/[[\]"«»]/g, '')
    .replace(/[‘’]/g, "'")
    .trim()
    .toLowerCase();
}
