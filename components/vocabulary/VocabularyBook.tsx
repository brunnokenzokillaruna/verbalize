import type { CSSProperties, ReactNode } from 'react';
import { PASSPORT_COVERS } from '@/components/dashboard/passportCovers';
import { PASSPORT_CSS } from '@/components/dashboard/passportCss';
import { PaintedDesk } from '@/components/ui/PaintedDesk';
import { VOCABULARY_CSS } from '@/components/vocabulary/vocabularyCss';
import type { SupportedLanguage } from '@/types';

export type VocabularyPageKey = 'review' | 'words';

type VocabularyBookProps = {
  language: SupportedLanguage;
  /** Which page a phone shows. Wider screens show both. Leave out for a single page. */
  page?: VocabularyPageKey;
  children: ReactNode;
};

/** The learner's passport, opened on the vocabulary: today's review on the left, the words on the right. */
export function VocabularyBook({ language, page, children }: VocabularyBookProps) {
  const cover = PASSPORT_COVERS[language];
  return (
    <PaintedDesk className="vb-desk">
      <style dangerouslySetInnerHTML={{ __html: PASSPORT_CSS + VOCABULARY_CSS }} />
      <h1 className="sr-only">Vocabulário</h1>
      <div
        className="pp-shell mx-auto max-w-[1180px]"
        style={{ '--pp-cover': cover.cover, '--pp-cover-deep': cover.coverDeep } as CSSProperties}
      >
        <div className={`pp-book vb-book ${page ? '' : 'is-single'}`}>
          <div className="vb-sheet" data-page={page}>
            {children}
          </div>
        </div>
      </div>
    </PaintedDesk>
  );
}
