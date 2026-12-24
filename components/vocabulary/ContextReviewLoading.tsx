'use client';

import { X } from 'lucide-react';
import { PassportLoader } from '@/components/ui/PassportLoader';
import { useLockDocumentScroll } from '@/hooks/useLockDocumentScroll';

interface ContextReviewLoadingProps {
  wordCount: number;
  onClose: () => void;
}

export function ContextReviewLoading({ wordCount, onClose }: ContextReviewLoadingProps) {
  useLockDocumentScroll();

  return (
    <div className="animate-fade-in fixed inset-0 z-[70]">
      <PassportLoader
        title="Montando suas frases…"
        detail={`Frases novas para ${wordCount} ${wordCount === 1 ? 'palavra' : 'palavras'}. Leva alguns segundos.`}
      />
      <button
        type="button"
        onClick={onClose}
        aria-label="Cancelar"
        className="text-creme-50 focus-visible:ring-ocre-400 absolute top-[max(0.75rem,env(safe-area-inset-top))] left-3 grid h-11 w-11 cursor-pointer place-items-center rounded-full focus-visible:ring-3 focus-visible:outline-none"
      >
        <X size={22} strokeWidth={2.4} />
      </button>
    </div>
  );
}
