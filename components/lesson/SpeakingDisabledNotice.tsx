'use client';

import { useEffect, useRef } from 'react';
import { MicOff } from 'lucide-react';
import { recordOralExerciseOutcome } from '@/lib/oralExerciseTracking';
import { useAuthStore } from '@/store/authStore';
import type { OnExerciseAnswer } from '@/hooks/useSoundEffects';

interface SpeakingDisabledNoticeProps {
  answered: boolean;
  onAnswer: OnExerciseAnswer;
  setIsExerciseReady: (ready: boolean) => void;
  submitTrigger: number;
}

/**
 * Stands in for a speaking exercise once the learner said they can't speak in
 * this lesson. The footer button just moves on (logged as a skipped oral item).
 */
export function SpeakingDisabledNotice({
  answered,
  onAnswer,
  setIsExerciseReady,
  submitTrigger,
}: SpeakingDisabledNoticeProps) {
  const { user } = useAuthStore();
  const initialSubmitTriggerRef = useRef(submitTrigger);

  useEffect(() => {
    setIsExerciseReady(!answered);
  }, [answered, setIsExerciseReady]);

  useEffect(() => {
    if (submitTrigger === initialSubmitTriggerRef.current || answered) return;
    recordOralExerciseOutcome(user?.uid, 'skipped');
    onAnswer(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fire once per submit
  }, [submitTrigger]);

  return (
    <div className="flex items-start gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-raised)]/40 p-4">
      <MicOff size={18} className="mt-0.5 shrink-0 text-[var(--color-text-muted)]" />
      <div>
        <p className="text-sm font-bold text-[var(--color-text-primary)]">
          Exercício de fala pulado
        </p>
        <p className="mt-0.5 text-xs font-medium text-[var(--color-text-muted)]">
          Você desativou a fala nesta lição. Toque em continuar para seguir.
        </p>
      </div>
    </div>
  );
}
