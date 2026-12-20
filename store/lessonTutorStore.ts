import { create } from 'zustand';
import type { TutorScreen } from '@/lib/lessonTutor/context';

/**
 * What the learner is looking at inside a step that has its own sub-screens
 * (the grammar bridge cards). The lesson tutor reads it so a question like
 * "o que é isso?" is answered about the card on screen.
 */
interface LessonTutorState {
  screen: TutorScreen | null;
  setScreen: (screen: TutorScreen | null) => void;
}

export const useLessonTutorStore = create<LessonTutorState>((set) => ({
  screen: null,
  setScreen: (screen) => set({ screen }),
}));
