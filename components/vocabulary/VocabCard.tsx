import Image from 'next/image';
import { AudioPlayerButton } from '@/components/lesson/AudioPlayerButton';
import { SrsBar, SRS_LABELS, formatNextReview } from './SrsBar';
import { VocabEnrichButton } from './VocabEnrichButton';
import { NativePhraseBadge } from './NativePhraseBadge';
import type { UserVocabularyDocument, SupportedLanguage } from '@/types';
import { isMissingImage, isMissingTranslation } from '@/utils/vocabHelpers';

type VocabCardProps = {
  item: UserVocabularyDocument;
  language: SupportedLanguage;
  onEnrich?: (word: string) => void;
  enriching?: boolean;
};

/** One word as a card of the library: photo, word, meaning and how well it is known. */
export function VocabCard({ item, language, onEnrich, enriching = false }: VocabCardProps) {
  const level = Math.min(Math.max(item.srsLevel ?? 0, 0), 5);
  const missingTranslation = isMissingTranslation(item);
  const missingImage = isMissingImage(item);
  const reviewText = formatNextReview(item.nextReview as Parameters<typeof formatNextReview>[0]);

  return (
    <article className="vb-card">
      <div className="vb-photo">
        {item.imageUrl ? (
          <Image src={item.imageUrl} alt="" fill className="object-cover" sizes="(max-width: 768px) 45vw, 200px" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/vocabulary/etiqueta.webp" alt="" className="vb-photo-tag" draggable={false} />
        )}
        <span className="vb-photo-audio">
          <AudioPlayerButton text={item.word} language={language} size="sm" savedWord />
        </span>
      </div>
      <div className="vb-card-text">
        <p className="vb-word">{item.word}</p>
        <p className={`vb-meaning ${missingTranslation ? 'italic' : ''}`}>
          {missingTranslation ? 'sem tradução ainda' : item.translation}
        </p>
        <NativePhraseBadge phrase={item.word} language={language} className="mt-1 self-start" />
        {(missingTranslation || missingImage) && onEnrich && (
          <div className="mt-1.5 flex">
            <VocabEnrichButton
              onClick={() => onEnrich(item.word)}
              loading={enriching}
              missingTranslation={missingTranslation}
              missingImage={missingImage}
              variant="inline"
            />
          </div>
        )}
        <div className="vb-stage" title={`Estágio: ${SRS_LABELS[level]}`}>
          <SrsBar level={level} />
          <span>{reviewText || SRS_LABELS[level]}</span>
        </div>
      </div>
    </article>
  );
}
