import type { LessonSpec } from './schema';
import {
  aGentePluralAgreement,
  frenchNegationMissingNe,
  imparfaitTranslatedAsPerfective,
} from '@/lib/grammarBridge/verifyGrammarBridge';
import {
  frenchConcessiveMoodError,
  quandBienMemeTranslatedWithoutImperfectSubjunctive,
} from '@/lib/pedagogy/concession';

export type SpecIssue = { where: string; problem: string };

/** Portuguese false friends that a faithful translation must avoid. */
const FALSE_FRIENDS: Array<{ target: RegExp; pt: RegExp; note: string }> = [
  { target: /\bcompromis\b/i, pt: /\bcompromisso/i, note: '"compromis" = acordo/meio-termo, não "compromisso"' },
  { target: /\bactuellement\b/i, pt: /\batualmente\b/i, note: '' },
  { target: /\bactually\b/i, pt: /\batualmente\b/i, note: '"actually" = na verdade, não "atualmente"' },
  { target: /\bpretend/i, pt: /\bpretend/i, note: '"pretend" = fingir, não "pretender"' },
  { target: /\bprétend/i, pt: /\bpretend/i, note: '"prétendre" = alegar, não "pretender"' },
  { target: /\bsensible\b/i, pt: /\bsens[ií]vel\b/i, note: '"sensible" (EN) = sensato, não "sensível"' },
];

function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[.,!?;:«»"“”()]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

/** Deterministic checks on a spec: register, aspect, mood, minimal pairs, false friends. */
/** Lessons whose topic IS spoken/informal register (slang, verlan…): dropping "ne" is the content, not a mistake. */
export function isInformalRegisterFocus(focus: string): boolean {
  return /informal|argot|g[ií]ria|verlan|registro (falado|oral)|fala do dia a dia|fran[cç]ais parl[eé]/i.test(focus);
}

export function collectSpecIssues(spec: LessonSpec, opts: { informalRegister?: boolean } = {}): SpecIssue[] {
  const issues: SpecIssue[] = [];
  const pairs: Array<{ where: string; target: string; pt: string }> = [
    ...spec.forms.map((f, i) => ({ where: `forms[${i}].example`, target: f.example.target, pt: f.example.pt })),
    ...spec.modelSentences.map((s, i) => ({ where: `modelSentences[${i}]`, target: s.target, pt: s.pt })),
  ];
  const modelTargets = [...pairs.map((p) => ({ where: p.where, text: p.target })), ...spec.brazilianTraps.map((t, i) => ({ where: `brazilianTraps[${i}].right`, text: t.right }))];

  if (spec.language === 'fr') {
    for (const { where, text } of modelTargets) {
      if (!opts.informalRegister && frenchNegationMissingNe(text)) issues.push({ where, problem: `negation without "ne" in a model sentence: "${text}"` });
      const mood = frenchConcessiveMoodError(text);
      if (mood) issues.push({ where, problem: `${mood}: "${text}"` });
    }
    for (const p of pairs) {
      if (imparfaitTranslatedAsPerfective(p.target, p.pt)) {
        issues.push({ where: p.where, problem: `imparfait translated as perfective: "${p.target}" → "${p.pt}"` });
      }
      if (quandBienMemeTranslatedWithoutImperfectSubjunctive(p.target, p.pt)) {
        issues.push({ where: p.where, problem: `"quand bien même" needs the PT imperfect subjunctive: "${p.pt}"` });
      }
    }
  }

  for (const p of pairs) {
    if (aGentePluralAgreement(p.pt)) issues.push({ where: p.where, problem: `"a gente" with plural agreement: "${p.pt}"` });
    for (const ff of FALSE_FRIENDS) {
      if (ff.note && ff.target.test(p.target) && ff.pt.test(p.pt)) {
        issues.push({ where: p.where, problem: `false friend — ${ff.note}: "${p.pt}"` });
      }
    }
  }

  spec.brazilianTraps.forEach((t, i) => {
    const w = words(t.wrong);
    const r = words(t.right);
    if (t.wrong.trim() === t.right.trim()) {
      issues.push({ where: `brazilianTraps[${i}]`, problem: 'wrong and right are identical' });
      return;
    }
    // Minimal pair: few tokens differ between the two sentences.
    const shared = w.filter((x) => r.includes(x)).length;
    const differing = w.length - shared + (r.length - shared);
    if (differing > Math.max(6, Math.ceil(0.8 * Math.max(w.length, r.length)))) {
      issues.push({ where: `brazilianTraps[${i}]`, problem: `not a minimal pair: "${t.wrong}" vs "${t.right}"` });
    }
  });

  const formNames = new Set(spec.forms.map((f) => f.name.toLowerCase()));
  if (formNames.size !== spec.forms.length) issues.push({ where: 'forms', problem: 'duplicate form names' });
  const covered = new Set(spec.modelSentences.map((s) => s.form.toLowerCase()));
  for (const f of spec.forms) {
    if (![...covered].some((c) => c.includes(f.name.toLowerCase()) || f.name.toLowerCase().includes(c))) {
      issues.push({ where: 'modelSentences', problem: `no model sentence for form "${f.name}"` });
    }
  }
  return issues;
}

