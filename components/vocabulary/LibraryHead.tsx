import { Segmented } from '@/components/vocabulary/Segmented';

/** The three kinds of item in the learner's collection. */
export type LibraryKind = 'word' | 'verb' | 'expression';

export const LIBRARY_KINDS: readonly LibraryKind[] = ['word', 'verb', 'expression'];

export const LIBRARY_KIND_LABELS: Record<LibraryKind, string> = {
  word: 'Palavras',
  verb: 'Verbos',
  expression: 'Expressões',
};

const TITLES: Record<LibraryKind, string> = {
  word: 'Suas palavras',
  verb: 'Seus verbos',
  expression: 'Suas expressões',
};

/** Top of the right page, the same over the three lists. */
export function LibraryHead({
  kind,
  counts,
  onKindChange,
}: {
  kind: LibraryKind;
  counts: Record<LibraryKind, number>;
  onKindChange: (kind: LibraryKind) => void;
}) {
  return (
    <div className="vb-words-head">
      <h2 id="library-heading" className="vb-title vb-words-title">
        {TITLES[kind]}
      </h2>
      <Segmented
        label="O que mostrar"
        value={kind}
        onChange={onKindChange}
        options={LIBRARY_KINDS.map((key) => ({ key, label: LIBRARY_KIND_LABELS[key], count: counts[key] }))}
      />
    </div>
  );
}
