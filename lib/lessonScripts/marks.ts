/** Letters between { } are the sound a pronunciation lesson trains: "T{u} as v{u}". */
export interface MarkedPiece {
  text: string;
  marked: boolean;
}

export function splitMarks(text: string): MarkedPiece[] {
  return text
    .split(/(\{[^{}]*\})/)
    .filter(Boolean)
    .map((piece) =>
      piece.startsWith('{')
        ? { text: piece.slice(1, -1), marked: true }
        : { text: piece, marked: false },
    );
}

/** The sentence as it is read aloud, without the marks. */
export function withoutMarks(text: string): string {
  return text.replace(/[{}]/g, '');
}

export function marksAreClosed(text: string): boolean {
  return !/[{}]/.test(text.replace(/\{[^{}]+\}/g, ''));
}

/** Shown in place of an ending when the verb form has none. */
export const NO_ENDING = '–';
