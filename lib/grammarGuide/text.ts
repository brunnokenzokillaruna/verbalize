import { fillGap } from '@/lib/lessonScripts/fillGap';
import type { GrammarPage } from './schema';

export type FrenchPiece = { text: string; mark: boolean };
/** A `french` piece keeps its [highlight] marks, for frenchPieces. */
export type TextPiece = { text: string; kind: 'plain' | 'strong' | 'french' };

/** Splits French into plain and highlighted pieces. */
export function frenchPieces(french: string): FrenchPiece[] {
  return french
    .split(/(\[[^\]]+\])/)
    .filter(Boolean)
    .map((part) =>
      part.startsWith('[') ? { text: part.slice(1, -1), mark: true } : { text: part, mark: false },
    );
}

/** Splits a Portuguese text into its {French}, **strong** and plain pieces. */
export function textPieces(text: string): TextPiece[] {
  return text
    .split(/(\{[^}]+\}|\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((part) => {
      if (part.startsWith('{')) return { text: part.slice(1, -1), kind: 'french' };
      if (part.startsWith('**')) return { text: part.slice(2, -2), kind: 'strong' };
      return { text: part, kind: 'plain' };
    });
}

/** What the voice reads: French without the highlight marks. */
export const spokenFrench = (french: string) => french.replace(/[[\]]/g, '');

/** Everything a page can play, recorded once by scripts/generate-lesson-audio.ts. */
export function listGrammarLines(page: GrammarPage): string[] {
  const lines = page.sections.flatMap((section) =>
    section.blocks.flatMap((block) => {
      switch (block.type) {
        case 'versus':
          return block.sides.map((s) => s.fr);
        case 'examples':
          return block.items.map((i) => i.fr);
        case 'mistakes':
          return block.items.map((i) => i.right);
        case 'table':
          return block.rows.flatMap((r) => r.say ?? []);
        default:
          return [];
      }
    }),
  );
  const answers = page.practice.map((i) => fillGap(i.sentence, i.answer));
  return [...new Set([...lines.map(spokenFrench), ...answers])];
}
