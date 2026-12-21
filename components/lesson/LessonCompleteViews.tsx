'use client';

import { useEffect, useState } from 'react';
import {
  LessonCompleteScreen,
  LessonMissionDebrief,
} from '@/app/(app)/lesson/dynamicScreens';
import { useAuthStore } from '@/store/authStore';
import { useLessonStore } from '@/store/lessonStore';
import { fetchUserProfile } from '@/services/firestore';
import { getWeeklyProductionBreakdown } from '@/lib/productionStatsHelpers';
import { JUST_STAMPED_KEY } from '@/components/dashboard/lessonStampConfig';

type LessonCompleteViewsProps = {
  onExit: () => void;
};

export function LessonCompleteViews({ onExit }: LessonCompleteViewsProps) {
  const store = useLessonStore();
  const { user, profile, setProfile } = useAuthStore();
  const [weeklyProduction, setWeeklyProduction] = useState(() =>
    getWeeklyProductionBreakdown(profile),
  );

  // Tell the dashboard which stamp to slam onto the passport when the learner gets back.
  const lessonId = store.lesson?.id;
  useEffect(() => {
    if (!lessonId) return;
    try {
      sessionStorage.setItem(JUST_STAMPED_KEY, lessonId);
    } catch {
      // Private mode can block storage; the stamp just appears without the animation.
    }
  }, [lessonId]);

  useEffect(() => {
    if (!user) return;
    fetchUserProfile(user.uid)
      .then((fresh) => {
        if (fresh) {
          setProfile(fresh);
          setWeeklyProduction(getWeeklyProductionBreakdown(fresh));
        }
      })
      .catch(console.error);
  }, [user, setProfile]);

  if (store.lesson?.tag === 'MISS' && store.missionBriefing && store.hook) {
    return (
      <LessonMissionDebrief
        briefing={store.missionBriefing}
        language={store.lesson.language}
        totalExercises={store.exercises.length}
        correctExercises={store.correctCount}
        newVocabulary={store.hook.newVocabulary}
        linesSpoken={store.rolePlayLinesSpoken}
        totalSpeakable={store.rolePlayTotalSpeakable}
        weeklyProduction={weeklyProduction}
        completedGoalIndexes={
          store.rolePlayMode === 'live' ? store.rolePlayCompletedGoalIndexes : null
        }
        liveHighlights={
          store.rolePlayMode === 'live' && store.rolePlayLiveDebrief
            ? {
                whatWorkedPt: store.rolePlayLiveDebrief.whatWorkedPt,
                recurringIssuePt: store.rolePlayLiveDebrief.recurringIssuePt,
                phraseToPractice: store.rolePlayLiveDebrief.phraseToPractice,
                phraseToPracticePt: store.rolePlayLiveDebrief.phraseToPracticePt,
              }
            : null
        }
        onExit={onExit}
      />
    );
  }

  if (store.lesson?.tag === 'REVIEW' && store.checkpointSession) {
    const compTotal = store.checkpointSession.comprehensionQuestions.length;
    const prodTotal = store.checkpointSession.productionExercises.length;
    const totalExercises = compTotal + prodTotal;
    const correctExercises =
      store.comprehensionCorrect + store.checkpointProductionCorrect;

    return (
      <LessonCompleteScreen
        totalExercises={totalExercises}
        correctExercises={correctExercises}
        newVocabulary={store.hook?.newVocabulary ?? []}
        weeklyProduction={weeklyProduction}
        lessonTag={store.lesson.tag}
        lessonId={store.lesson.id}
        onExit={onExit}
      />
    );
  }

  return (
    <LessonCompleteScreen
      totalExercises={store.exercises.length}
      correctExercises={store.correctCount}
      newVocabulary={store.hook?.newVocabulary ?? []}
      weeklyProduction={weeklyProduction}
      lessonTag={store.lesson?.tag}
      lessonId={store.lesson?.id}
      onExit={onExit}
    />
  );
}
