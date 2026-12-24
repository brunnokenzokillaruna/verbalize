import type { CSSProperties, ReactNode } from 'react';
import { PASSPORT_COVERS } from '@/components/dashboard/passportCovers';
import { PASSPORT_CSS } from '@/components/dashboard/passportCss';
import { PaintedDesk } from '@/components/ui/PaintedDesk';
import { PASSPORT_BOOK_CSS } from '@/components/ui/passportBookCss';
import type { SupportedLanguage } from '@/types';

export type PassportBookPage = 'left' | 'right';

type PassportBookProps = {
  /** Name of the page, for screen readers. */
  title: string;
  language: SupportedLanguage;
  /** Extra class on the cover, for a page with its own layout. */
  className?: string;
  /** Which page a phone shows. Wider screens show both. Leave out for a single page. */
  page?: PassportBookPage;
  children: ReactNode;
};

/**
 * The learner's passport lying open, with the height of the window. Its children are
 * a `.vb-left` page and a `.vb-right` page (styles in passportBookCss.ts).
 */
export function PassportBook({ title, language, className, page, children }: PassportBookProps) {
  const cover = PASSPORT_COVERS[language];
  return (
    <PaintedDesk className="vb-desk">
      <style dangerouslySetInnerHTML={{ __html: PASSPORT_CSS + PASSPORT_BOOK_CSS }} />
      <h1 className="sr-only">{title}</h1>
      <div
        className="pp-shell mx-auto max-w-[1180px]"
        style={{ '--pp-cover': cover.cover, '--pp-cover-deep': cover.coverDeep } as CSSProperties}
      >
        <div className={`pp-book vb-book ${className ?? (page ? '' : 'is-single')}`}>
          <div className="vb-sheet" data-page={page}>
            {children}
          </div>
        </div>
      </div>
    </PaintedDesk>
  );
}
