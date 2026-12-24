'use client';

import { ChevronRight } from 'lucide-react';
import { ProfileDialog } from '@/components/profile/ProfileDialog';
import type { LessonMistakeDocument } from '@/types';

type MistakeListSheetProps = {
  mistakes: LessonMistakeDocument[];
  onSelect: (mistake: LessonMistakeDocument) => void;
  onClose: () => void;
};

export function MistakeListSheet({ mistakes, onSelect, onClose }: MistakeListSheetProps) {
  return (
    <ProfileDialog title="Erros para rever" onClose={onClose}>
      <p className="text-text-secondary mt-1 text-[15px]">Toque em um para praticar.</p>
      <ul className="-mx-1 my-3 min-h-0 flex-1 overflow-y-auto px-1">
        {mistakes.map((m, idx) => (
          <li key={m.id ?? idx} className="border-border border-b last:border-b-0">
            <button
              type="button"
              onClick={() => onSelect(m)}
              className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-lg py-2.5 text-left"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[16px] leading-snug font-bold">{m.grammarFocus}</span>
                <span className="text-text-secondary block text-[14px]">Nível {m.level}</span>
              </span>
              <ChevronRight size={18} className="text-text-secondary shrink-0" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={onClose} className="pf-btn is-quiet">
        Fechar
      </button>
    </ProfileDialog>
  );
}
