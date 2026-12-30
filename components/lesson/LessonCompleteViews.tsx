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
import { lessonNewItems } from '@/lib/lessonScripts/savedItems';
import { getPassportLessonNumber } from '@/lib/curriculum/passportThemes';
import { topicsOfLesson } from '@/lib/grammarGuide/pages';
import { JUST_STAMPED_KEY } from '@/components/dashboard/lessonStampConfig';

type LessonCompleteViewsProps = {
  onExit: () => void;
  /** Opens a page of the grammar guide. */
  onOpenGrammar: (topicId: string) => void;
};

export function LessonCompleteViews({ onExit, onOpenGrammar }: LessonCompleteViewsProps) {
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
    return (
      <LessonCompleteScreen
        totalExercises={store.checkpointSession.productionExercises.length}
        correctExercises={store.checkpointProductionCorrect}
        newVocabulary={store.hook?.newVocabulary ?? []}
        weeklyProduction={weeklyProduction}
        lessonTag={store.lesson.tag}
        lessonId={store.lesson.id}
        lessonNumber={getPassportLessonNumber(store.lesson)}
        onExit={onExit}
      />
    );
  }

  const prepared = store.script && lessonNewItems(store.script.script);
  return (
    <LessonCompleteScreen
      totalExercises={store.scriptScore?.total ?? store.exercises.length}
      correctExercises={store.scriptScore?.correct ?? store.correctCount}
      newVocabulary={prepared?.words ?? store.hook?.newVocabulary ?? []}
      newExpressions={prepared?.expressions}
      weeklyProduction={weeklyProduction}
      lessonTag={store.lesson?.tag}
      lessonId={store.lesson?.id}
      lessonNumber={store.lesson ? getPassportLessonNumber(store.lesson) : undefined}
      grammarTopics={store.lesson ? topicsOfLesson(store.lesson.id) : undefined}
      onOpenGrammar={onOpenGrammar}
      onExit={onExit}
    />
  );
}
