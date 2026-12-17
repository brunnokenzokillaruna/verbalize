import { AudioPlayerButton } from '@/components/lesson/AudioPlayerButton';
import { SrsBar, SRS_BAR_COLOR, SRS_LABELS, formatNextReview } from '@/components/vocabulary/SrsBar';
import { VocabEnrichButton } from '@/components/vocabulary/VocabEnrichButton';
import { NativePhraseBadge } from '@/components/vocabulary/NativePhraseBadge';
import { isMissingImage, isMissingTranslation } from '@/utils/vocabHelpers';
import type { UserVocabularyDocument, SupportedLanguage } from '@/types';

type VocabListRowProps = {
  item: UserVocabularyDocument;
  language: SupportedLanguage;
  urgent?: boolean;
  onEnrich?: (word: string) => void;
  enriching?: boolean;
};

/** One word in list view: listen, word and meaning, then its stage and next review. */
export function VocabListRow({ item, language, urgent = false, onEnrich, enriching = false }: VocabListRowProps) {
  const level = Math.min(Math.max(item.srsLevel ?? 0, 0), 5);
  const missingTranslation = isMissingTranslation(item);
  const missingImage = isMissingImage(item);
  // The list shows no pictures, so only a missing translation is offered here.
  const showEnrich = missingTranslation && onEnrich;
  const reviewText = formatNextReview(item.nextReview as Parameters<typeof formatNextReview>[0]);
  const barColor = SRS_BAR_COLOR[level];

  return (
    <div
      className="flex min-h-[64px] items-center gap-3 rounded-xl border bg-surface px-3 py-2.5 sm:px-4"
      style={{
        borderColor: urgent ? 'var(--color-error)' : 'var(--color-border)',
        boxShadow: urgent ? '0 0 0 2px var(--color-error-bg)' : undefined,
      }}
    >
      <AudioPlayerButton text={item.word} language={language} size="sm" />

      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate font-display text-[17px] font-bold leading-tight text-text-primary">{item.word}</span>
          <NativePhraseBadge phrase={item.word} language={language} />
        </div>
        <p
          className={`mt-0.5 truncate text-[13px] ${missingTranslation ? 'italic text-text-muted' : 'text-text-secondary'}`}
        >
          {missingTranslation ? 'sem tradução ainda' : item.translation}
        </p>
      </div>

      {showEnrich && (
        <VocabEnrichButton
          onClick={() => onEnrich!(item.word)}
          loading={enriching}
          missingTranslation={missingTranslation}
          missingImage={missingImage}
          variant="inline"
        />
      )}

      <div className="flex w-[5.75rem] shrink-0 flex-col items-end gap-1 sm:w-32">
        <span className="text-[12px] font-bold" style={{ color: barColor }}>
          {SRS_LABELS[level]}
        </span>
        <div className="hidden w-full sm:block">
          <SrsBar level={level} />
        </div>
        <span className={`text-[12px] ${urgent ? 'font-semibold text-error' : 'text-text-muted'}`}>
          {reviewText || 'Sem revisão marcada'}
        </span>
      </div>
    </div>
  );
}
