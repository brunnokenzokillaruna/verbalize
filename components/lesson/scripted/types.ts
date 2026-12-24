import type { FreeAnswer } from './FreePrompt';
import type { LessonScript, ScriptItemSignal, ScriptStage } from '@/lib/lessonScripts/schema';

/** The whole dialogue, played by the lesson page (hooks/useLessonAudio). */
export interface DialogueAudio {
  isPlaying: boolean;
  isLoading: boolean;
  failed: boolean;
  /** Line being spoken, or -1. */
  lineIndex: number;
  play: (options?: { slow?: boolean; fromLine?: number }) => void;
  stop: () => void;
}

export interface StageProps<T extends ScriptStage> {
  script: LessonScript;
  stage: T;
  audio: DialogueAudio;
  /** Records an item once: only its first result counts for the score. */
  onItem: (signal: ScriptItemSignal) => void;
  /** Short status for the header, e.g. "Pergunta 2 de 3". */
  onDetail: (detail: string | undefined) => void;
  onNext: () => void;
  /** What the learner said in the mission, by turn, for its outcome. */
  answers: Record<string, FreeAnswer>;
  onAnswer: (turnId: string, answer: FreeAnswer) => void;
  /** Back to the stage before this one. */
  onBack: () => void;
}
