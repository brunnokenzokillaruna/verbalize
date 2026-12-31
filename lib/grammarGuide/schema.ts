import { z } from 'zod';

/**
 * One page of the grammar guide, written ahead of time (lib/grammarGuide/content/<id>.json).
 * Texts are Portuguese with two marks: {French} and **strong**. In a table, the Portuguese in
 * brackets after the French, as in "{le lit} (a cama)", goes under it in smaller letters. Inside French, [brackets]
 * highlight the part the page is about.
 */
const text = z.string().trim().min(1);

const block = z.discriminatedUnion('type', [
  z.object({ type: z.literal('text'), text }),
  /** Short name of a case, such as each exception. */
  z.object({ type: z.literal('heading'), text }),
  z.object({ type: z.literal('list'), items: z.array(text).min(2) }),
  /** Tuca says it. */
  z.object({ type: z.literal('tip'), text }),
  /** Two sentences that differ only in what is being compared. */
  z.object({
    type: z.literal('versus'),
    sides: z.array(z.object({ head: text, fr: text, pt: text, why: text })).length(2),
  }),
  z.object({
    type: z.literal('table'),
    /** Forms of words already translated (conjugation, letters, numbers): no translation needed. */
    forms: z.boolean().optional(),
    /** The first one may be empty, above the names of the rows. */
    columns: z.array(z.string()).min(2).max(4),
    rows: z
      .array(
        z.object({
          cells: z.array(text).min(2).max(4),
          /** French read aloud by the button of the row. */
          say: text.optional(),
        }),
      )
      .min(2),
  }),
  z.object({
    type: z.literal('examples'),
    items: z.array(z.object({ fr: text, pt: text, note: text.optional() })).min(2),
  }),
  z.object({
    type: z.literal('mistakes'),
    items: z.array(z.object({ pt: text, wrong: text, right: text, why: text })).min(2),
  }),
]);

const practiceItem = z.object({
  id: text,
  /** Sentence with ___ where the answer goes. */
  sentence: text,
  pt: text,
  options: z.array(text).min(2).max(4),
  answer: text,
  hint: text,
  right: text,
});

export const grammarPageSchema = z.object({
  id: text,
  /** The answer in one breath: what someone in a hurry needs. */
  summary: text,
  sections: z
    .array(z.object({ id: text, label: text, title: text, blocks: z.array(block).min(1) }))
    .min(3),
  practice: z.array(practiceItem).min(6),
  /** References the rules were checked against. */
  sources: z.array(z.object({ name: text, url: z.url(), checks: text })).min(2),
  checkedAt: z.iso.date(),
  /** Day of the second reading (scripts/grammar/check.ts), after its findings were dealt with. */
  secondReadingAt: z.iso.date().optional(),
});

export type GrammarPage = z.infer<typeof grammarPageSchema>;
export type GrammarBlock = z.infer<typeof block>;
export type GrammarPracticeItem = GrammarPage['practice'][number];
