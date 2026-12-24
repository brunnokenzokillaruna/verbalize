'use client';

import { ChevronRight } from 'lucide-react';
import { Tuca } from '@/components/mascot/Tuca';
import { useReviewSoundFeedback } from '@/hooks/useReviewSoundFeedback';

type ReviewActionFooterProps = {
  answered: boolean;
  lastCorrect: boolean | null;
  isExerciseReady: boolean;
  isLast: boolean;
  feedbackCorrect?: string;
  feedbackWrong?: string;
  onSubmit: () => void;
  onContinue: () => void;
};

export function ReviewActionFooter({
  answered,
  lastCorrect,
  isExerciseReady,
  isLast,
  feedbackCorrect = 'Correto!',
  feedbackWrong = 'Quase! Veja a resposta acima.',
  onSubmit,
  onContinue,
}: ReviewActionFooterProps) {
  const { playTap } = useReviewSoundFeedback();

  function handlePrimaryAction() {
    if (answered) {
      playTap();
      onContinue();
      return;
    }
    playTap();
    onSubmit();
  }

  return (
    <div style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}>
      {answered && (
        <div
          className="px-5 py-3 flex items-center gap-3 animate-slide-up"
          style={{
            backgroundColor: lastCorrect ? 'var(--color-success-bg)' : 'var(--color-error-bg)',
          }}
        >
          <Tuca
            variant="cabeca"
            size={44}
            expression={lastCorrect ? 'animado' : 'quase'}
            motion={lastCorrect ? 'nenhum' : 'errar'}
            className={`-my-1 shrink-0 ${lastCorrect ? 'animate-correct' : ''}`}
          />
          <p
            className="text-text-primary text-[15px] font-semibold leading-snug"
          >
            {lastCorrect ? feedbackCorrect : feedbackWrong}
          </p>
        </div>
      )}

      <div className="px-5 pt-3">
        <button
          type="button"
          disabled={!answered && !isExerciseReady}
          onClick={handlePrimaryAction}
          className="rv-cta"
        >
          {!answered ? (
            'Verificar resposta'
          ) : isLast ? (
            <>
              Ver resultados
              <ChevronRight size={18} />
            </>
          ) : (
            <>
              Próxima palavra
              <ChevronRight size={18} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
