import dynamic from 'next/dynamic';

import { importWithRetry, preloadChunks } from '@/lib/chunkLoadRecovery';

const loaders = {
  complete: importWithRetry(() =>
    import('@/components/lesson/LessonCompleteScreen').then((m) => m.LessonCompleteScreen),
  ),
  missionDebrief: importWithRetry(() =>
    import('@/components/lesson/LessonMissionDebrief').then((m) => m.LessonMissionDebrief),
  ),
  vocabulary: importWithRetry(() =>
    import('@/components/lesson/LessonVocabularyScreen').then((m) => m.LessonVocabularyScreen),
  ),
  hook: importWithRetry(() =>
    import('@/components/lesson/LessonHookScreen').then((m) => m.LessonHookScreen),
  ),
  grammar: importWithRetry(() =>
    import('@/components/lesson/LessonGrammarScreen').then((m) => m.LessonGrammarScreen),
  ),
  mission: importWithRetry(() =>
    import('@/components/lesson/LessonMissionScreen').then((m) => m.LessonMissionScreen),
  ),
  missionRolePlay: importWithRetry(() =>
    import('@/components/lesson/LessonMissionRolePlay').then((m) => m.LessonMissionRolePlay),
  ),
  missionLiveRolePlay: importWithRetry(() =>
    import('@/components/lesson/LessonMissionLiveRolePlay').then(
      (m) => m.LessonMissionLiveRolePlay,
    ),
  ),
  phonetics: importWithRetry(() =>
    import('@/components/lesson/LessonPhoneticsScreen').then((m) => m.LessonPhoneticsScreen),
  ),
  scripted: importWithRetry(() =>
    import('@/components/lesson/scripted/ScriptedLesson').then((m) => m.ScriptedLesson),
  ),
  practice: importWithRetry(() =>
    import('@/components/lesson/LessonPracticeScreen').then((m) => m.LessonPracticeScreen),
  ),
};

/**
 * Downloads every lesson screen as soon as the lesson opens. A deploy that
 * lands mid-lesson then cannot leave the next screen pointing at a chunk
 * that no longer exists on the server.
 */
export function preloadLessonScreens(): void {
  preloadChunks(Object.values(loaders));
}

export const LessonCompleteScreen = dynamic(loaders.complete);
export const LessonMissionDebrief = dynamic(loaders.missionDebrief);
export const LessonVocabularyScreen = dynamic(loaders.vocabulary);
export const LessonHookScreen = dynamic(loaders.hook);
export const LessonGrammarScreen = dynamic(loaders.grammar);
export const LessonMissionScreen = dynamic(loaders.mission);
export const LessonMissionRolePlay = dynamic(loaders.missionRolePlay);
export const LessonMissionLiveRolePlay = dynamic(loaders.missionLiveRolePlay);
export const LessonPhoneticsScreen = dynamic(loaders.phonetics);
export const ScriptedLesson = dynamic(loaders.scripted);
export const LessonPracticeScreen = dynamic(loaders.practice);
