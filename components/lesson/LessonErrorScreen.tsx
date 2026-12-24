import React from 'react';
import { LESSON_CTA_PAINT, LESSON_PRIMARY_BUTTON } from '@/components/lesson/LessonBottomBar';
import { Tuca } from '@/components/mascot/Tuca';

interface LessonErrorScreenProps {
  onRetry: () => void;
  onExit: () => void;
}

export function LessonErrorScreen({ onRetry, onExit }: LessonErrorScreenProps) {
  return (
    <div
      className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 py-12 text-center"
    >
      <Tuca expression="quase" motion="errar" size={150} className="animate-scale-in" />
      <div className="animate-slide-up delay-75">
        <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
          Ih, a lição não carregou
        </h2>
        <p className="mt-2 text-[16px] leading-relaxed max-w-xs mx-auto" style={{ color: 'var(--color-text-secondary)' }}>
          Pode ser a internet. Dê uma olhada nela e a gente tenta de novo!
        </p>
      </div>
      <div className="flex flex-col items-center gap-3 w-full max-w-xs animate-slide-up delay-150">
        <button
          type="button"
          onClick={onRetry}
          className={`${LESSON_PRIMARY_BUTTON} ${LESSON_CTA_PAINT}`}
        >
          Tentar novamente
        </button>
        <button
          type="button"
          onClick={onExit}
          className="min-h-11 text-[15px] font-semibold transition-opacity hover:opacity-70 py-2"
          style={{ color: 'var(--color-text-secondary)' }}
        >
          Voltar ao início
        </button>
      </div>
    </div>
  );
}
