import { ArrowRight, Loader2 } from 'lucide-react';
import { TAGS_WITH_GRAMMAR_PHASE } from '@/app/(app)/lesson/constants';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { LessonBottomBar, LESSON_PRIMARY_BUTTON } from './LessonBottomBar';
import type { LessonPhase } from '@/store/lessonStore';
import type { LessonTag } from '@/types';

type LessonContinueButtonProps = {
  phase: LessonPhase;
  isLoading: boolean;
  rolePlayComplete: boolean;
  lessonTag?: LessonTag;
  comprehensionAnswered?: boolean;
  onAdvance: () => void;
};

/** Button text: says where the learner goes next, in plain words. */
export function getContinueLabel(phase: LessonPhase, lessonTag?: LessonTag): string {
  switch (phase) {
    case 'mission':
      return 'Aceitar a missão';
    case 'vocabulary':
      return lessonTag === 'MISS' ? 'Ir para a conversa' : 'Ir para o diálogo';
    case 'hook':
      if (lessonTag === 'CULT') return 'Ir para a cultura';
      if (lessonTag && TAGS_WITH_GRAMMAR_PHASE.has(lessonTag)) return 'Ir para a gramática';
      if (lessonTag === 'PRON') return 'Ir para a fonética';
      return 'Começar a prática';
    case 'phonetics':
      return 'Começar a prática';
    case 'role-play':
      return 'Começar a prática';
    case 'briefing':
      return 'Começar o checkpoint';
    case 'comprehension':
      return 'Próxima pergunta';
    case 'debrief':
      return 'Concluir';
    default:
      return 'Continuar';
  }
}

function getWaitingHint(phase: LessonPhase): string | null {
  if (phase === 'role-play') return 'Termine a conversa para seguir.';
  if (phase === 'comprehension') return 'Responda à pergunta para seguir.';
  return null;
}

export function LessonContinueButton({
  phase,
  isLoading,
  rolePlayComplete,
  lessonTag,
  comprehensionAnswered,
  onAdvance,
}: LessonContinueButtonProps) {
  const { play } = useSoundEffects();
  const waiting =
    (phase === 'role-play' && !rolePlayComplete) ||
    (phase === 'comprehension' && !comprehensionAnswered);
  const disabled = isLoading || waiting;
  const hint = waiting ? getWaitingHint(phase) : null;

  function handleClick() {
    if (disabled) return;
    play('tap');
    onAdvance();
  }

  return (
    <LessonBottomBar>
      {hint && <p className="mb-2 text-center text-[13px] font-medium text-text-secondary">{hint}</p>}
      <button
        type="button"
        disabled={disabled}
        onClick={handleClick}
        className={[
          LESSON_PRIMARY_BUTTON,
          disabled
            ? 'cursor-not-allowed border border-border bg-surface-raised text-text-muted'
            : 'cursor-pointer bg-primary text-on-accent border-b-4 active:translate-y-[2px] active:border-b-2 hover:bg-primary-dark',
        ].join(' ')}
        style={
          disabled
            ? undefined
            : {
                borderBottomColor: 'color-mix(in srgb, var(--color-shadow) 35%, var(--color-primary-dark))',
                boxShadow: '0 6px 16px color-mix(in srgb, var(--color-primary) 22%, transparent)',
              }
        }
      >
        {isLoading ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            <span>Preparando…</span>
          </>
        ) : (
          <>
            <span>{getContinueLabel(phase, lessonTag)}</span>
            {!waiting && <ArrowRight size={19} strokeWidth={2.5} aria-hidden />}
          </>
        )}
      </button>
    </LessonBottomBar>
  );
}
