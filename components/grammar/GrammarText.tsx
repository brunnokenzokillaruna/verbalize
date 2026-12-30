import { frenchPieces, textPieces } from '@/lib/grammarGuide/text';

/** Portuguese with {French} and **strong** pieces. */
export function GrammarText({ children }: { children: string }) {
  return textPieces(children).map((piece, i) => {
    if (piece.kind === 'plain') return piece.text;
    // An ending such as "-ment" must not break after its hyphen.
    const whole = piece.text.startsWith('-') ? 'whitespace-nowrap' : '';
    if (piece.kind === 'strong')
      return (
        <strong key={i} className={whole}>
          {piece.text}
        </strong>
      );
    return (
      <FrenchText key={i} className={`gr-fr ${whole}`}>
        {piece.text}
      </FrenchText>
    );
  });
}

/** French with its [highlight]. */
export function FrenchText({ children, className }: { children: string; className?: string }) {
  return (
    <span lang="fr" className={className}>
      {frenchPieces(children).map((piece, i, pieces) =>
        piece.mark ? (
          <mark
            key={i}
            className={`gr-mark ${/\p{L}$/u.test(pieces[i - 1]?.text ?? '') || /^\p{L}/u.test(pieces[i + 1]?.text ?? '') ? 'is-inside' : ''}`}
          >
            {piece.text}
          </mark>
        ) : (
          piece.text
        ),
      )}
    </span>
  );
}
