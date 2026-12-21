'use client';

import { Component, type ReactNode } from 'react';
import { Tuca } from '@/components/mascot/Tuca';

interface LessonStepBoundaryProps {
  /** Changes when the learner moves to another step; clears a caught error. */
  stepKey: string;
  /**
   * Called once when a step breaks and the lesson can go on without it
   * (the grammar explanation, for example). Without it the learner sees a card
   * to try the step again.
   */
  onSkip?: () => void;
  children: ReactNode;
}

interface LessonStepBoundaryState {
  error: Error | null;
  stepKey: string;
  retries: number;
}

/**
 * Keeps one broken lesson step from taking down the whole lesson: the error
 * stays inside the step, and the learner can try it again, skip it, or restart.
 */
export class LessonStepBoundary extends Component<LessonStepBoundaryProps, LessonStepBoundaryState> {
  state: LessonStepBoundaryState = { error: null, stepKey: this.props.stepKey, retries: 0 };

  static getDerivedStateFromError(error: Error): Partial<LessonStepBoundaryState> {
    return { error };
  }

  static getDerivedStateFromProps(
    props: LessonStepBoundaryProps,
    state: LessonStepBoundaryState,
  ): Partial<LessonStepBoundaryState> | null {
    if (props.stepKey !== state.stepKey) {
      return { error: null, stepKey: props.stepKey, retries: 0 };
    }
    return null;
  }

  componentDidCatch(error: Error) {
    console.error(`[LessonStepBoundary] Step "${this.props.stepKey}" crashed:`, error);
    if (this.props.onSkip) {
      // Let the render with the fallback finish before moving the lesson on.
      queueMicrotask(() => this.props.onSkip?.());
    }
  }

  private retry = () => {
    this.setState((s) => ({ error: null, retries: s.retries + 1 }));
  };

  private restart = () => {
    window.location.reload();
  };

  render() {
    const { error, retries } = this.state;
    if (!error) return this.props.children;

    if (this.props.onSkip) {
      return (
        <div className="flex flex-col items-center gap-4 py-16 text-center" role="status" aria-live="polite">
          <Tuca expression="pensativo" motion="pensar" size={120} />
          <p className="text-sm font-semibold text-text-secondary">Preparando os exercícios…</p>
        </div>
      );
    }

    return (
      <div
        className="flex flex-col items-center gap-5 rounded-2xl border border-border bg-surface px-6 py-10 text-center"
        role="alert"
      >
        <Tuca expression="quase" motion="errar" size={120} />
        <div>
          <h2 className="font-display text-xl font-bold text-text-primary">Esta etapa não abriu</h2>
          <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-text-muted">
            {retries === 0
              ? 'Algo deu errado ao mostrar esta parte da lição. Tente de novo: seu progresso continua aqui.'
              : 'Ainda não deu certo. Você pode recomeçar a lição do início.'}
          </p>
        </div>
        <div className="flex w-full max-w-xs flex-col gap-3">
          <button
            type="button"
            onClick={retries === 0 ? this.retry : this.restart}
            className="w-full rounded-2xl bg-primary px-6 py-3.5 text-base font-bold text-on-accent transition-all active:scale-95"
          >
            {retries === 0 ? 'Tentar de novo' : 'Recomeçar a lição'}
          </button>
        </div>
      </div>
    );
  }
}
