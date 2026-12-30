'use client';

import { currentLessonNumber } from '@/lib/grammarGuide/map';
import { useAuthStore } from '@/store/authStore';

/** Where the learner is in the French course. The admin account reads every subject. */
export function useGrammarLesson(): number {
  const { user, profile } = useAuthStore();
  if (user?.email === 'admin@gmail.com') return Infinity;
  return currentLessonNumber(profile?.lessonProgress);
}
