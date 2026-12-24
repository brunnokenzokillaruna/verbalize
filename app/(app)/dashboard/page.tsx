'use client';

import { useState, useEffect, useMemo } from 'react';
import { PaintedDesk } from '@/components/ui/PaintedDesk';
import { PassportSpread } from '@/components/dashboard/PassportSpread';
import { LANG_LABEL } from '@/components/dashboard/constants';
import { useAuthStore } from '@/store/authStore';
import { useDashboardPregen } from '@/hooks/useDashboardPregen';
import { syncUserProfile, logLesson, updateLessonStats } from '@/services/firestore';
import { SkipLessonModal } from '@/components/ui/SkipLessonModal';
import { getLessonsForLanguage } from '@/lib/curriculum';
import { resolveFrontierLessonId } from '@/lib/curriculum/lessonProgress';
import { getPendingCatchUp } from '@/lib/curriculum/passportThemes';
import {
  CurriculumSyncNoticeBanner,
  markCurriculumNoticeDismissed,
  shouldShowCurriculumNotice,
} from '@/components/dashboard/CurriculumSyncNotice';
import { getEffectiveStreak } from '@/lib/stats';
import type { SupportedLanguage } from '@/types';

export default function DashboardPage() {
  const { profile, user, setProfile, curriculumSyncNotice, setCurriculumSyncNotice } =
    useAuthStore();

  const allLessons = useMemo(
    () => (profile ? getLessonsForLanguage(profile.currentTargetLanguage) : []),
    [profile],
  );
  const rawFrontierLessonId = profile?.lessonProgress?.[profile.currentTargetLanguage ?? 'fr'];
  const frontierLessonId = profile
    ? resolveFrontierLessonId(profile.currentTargetLanguage ?? 'fr', rawFrontierLessonId)
    : undefined;
  let frontierIndex = frontierLessonId
    ? allLessons.findIndex((l) => l.id === frontierLessonId)
    : 0;
  if (frontierIndex === -1) frontierIndex = 0;
  const catchUp = useMemo(
    () => getPendingCatchUp(allLessons, frontierIndex, profile?.catchUpLessons),
    [allLessons, frontierIndex, profile?.catchUpLessons],
  );
  const activeLessonObj = allLessons[frontierIndex] || allLessons[0];

  const [showSkipModal, setShowSkipModal] = useState(false);
  const [isSkipping, setIsSkipping] = useState(false);

  useEffect(() => {
    if (!user) return;
    syncUserProfile(user.uid)
      .then((result) => {
        if (!result) return;
        setProfile(result.profile);
        if (result.notice && shouldShowCurriculumNotice(result.notice)) {
          setCurriculumSyncNotice(result.notice);
        }
      })
      .catch(console.error);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  useDashboardPregen(user, profile, activeLessonObj);

  async function handleConfirmSkip() {
    if (!user || !profile || !activeLessonObj) return;

    setIsSkipping(true);
    try {
      const lessonId = activeLessonObj.id;
      const language = profile.currentTargetLanguage;

      await logLesson({ uid: user.uid, lessonId, language, score: 100 });
      const updates = await updateLessonStats(user.uid, profile, lessonId, language);
      setProfile({ ...profile, ...updates });
      setShowSkipModal(false);
    } catch (err) {
      console.error('[Dashboard] Error skipping lesson:', err);
      alert('Erro ao pular lição. Tente novamente.');
    } finally {
      setIsSkipping(false);
    }
  }

  if (!profile) return null;

  const lang = LANG_LABEL[profile.currentTargetLanguage];
  const currentStreak = getEffectiveStreak(profile);
  const firstName = profile.name?.split(' ')[0] ?? profile.name;
  const activeLessonTitle =
    activeLessonObj?.uiTitle || activeLessonObj?.grammarFocus?.split(' — ')[0] || 'Carregando...';

  function handleDismissCurriculumNotice() {
    if (curriculumSyncNotice) {
      markCurriculumNoticeDismissed(curriculumSyncNotice.reportVersion);
    }
    setCurriculumSyncNotice(null);
  }

  return (
    <PaintedDesk>
      <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-3">
        {curriculumSyncNotice && (
          <CurriculumSyncNoticeBanner notice={curriculumSyncNotice} onDismiss={handleDismissCurriculumNotice} />
        )}

        <PassportSpread
          language={profile.currentTargetLanguage as SupportedLanguage}
          langName={lang.name}
          firstName={firstName}
          holderId={profile.uid}
          allLessons={allLessons}
          frontierIndex={frontierIndex}
          catchUp={catchUp}
          songsDone={profile.songsDone}
          podcastsDone={profile.podcastsDone}
          currentStreak={currentStreak}
          totalLessonsCompleted={profile.totalLessonsCompleted}
          onOpenSkipModal={() => setShowSkipModal(true)}
        />
      </div>

      <SkipLessonModal
        isOpen={showSkipModal}
        isLoading={isSkipping}
        lessonTitle={activeLessonTitle}
        onClose={() => setShowSkipModal(false)}
        onConfirm={handleConfirmSkip}
      />

    </PaintedDesk>
  );
}
