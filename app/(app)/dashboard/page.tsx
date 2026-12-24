'use client';

import { useState, useEffect, useMemo } from 'react';
import { LanguageSwitcherSheet } from '@/components/dashboard/LanguageSwitcherSheet';
import { PassportSpread } from '@/components/dashboard/PassportSpread';
import { TucaGreeting } from '@/components/dashboard/TucaGreeting';
import { LANG_LABEL } from '@/components/dashboard/constants';
import { PassportDesk } from '@/components/ui/PassportDesk';
import { useAuthStore } from '@/store/authStore';
import { useDashboardPregen } from '@/hooks/useDashboardPregen';
import { updateUser, syncUserProfile, logLesson, updateLessonStats } from '@/services/firestore';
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

  const [showLangSheet, setShowLangSheet] = useState(false);
  const [switchingLang, setSwitchingLang] = useState(false);
  const [pendingLanguage, setPendingLanguage] = useState<SupportedLanguage | null>(null);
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

  async function handleSwitchLanguage(lang: SupportedLanguage) {
    if (!user || !profile || lang === profile.currentTargetLanguage || switchingLang) return;
    setSwitchingLang(true);
    setPendingLanguage(lang);
    try {
      await updateUser(user.uid, { currentTargetLanguage: lang });
      setProfile({ ...profile, currentTargetLanguage: lang });
      setShowLangSheet(false);
    } catch (err) {
      console.error('[Dashboard] Error switching language:', err);
    } finally {
      setSwitchingLang(false);
      setPendingLanguage(null);
    }
  }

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
    <PassportDesk
      language={profile.currentTargetLanguage as SupportedLanguage}
      className="animate-fade-in pb-[calc(6rem+env(safe-area-inset-bottom,0px))] md:pb-6"
    >
      <div className="relative w-full max-w-lg mx-auto md:max-w-2xl lg:max-w-4xl xl:max-w-5xl px-0 sm:px-4">
        {curriculumSyncNotice && (
          <div className="px-4 pt-3">
            <CurriculumSyncNoticeBanner
              notice={curriculumSyncNotice}
              onDismiss={handleDismissCurriculumNotice}
            />
          </div>
        )}

        <TucaGreeting
          firstName={firstName}
          currentStreak={currentStreak}
          totalLessonsCompleted={profile.totalLessonsCompleted}
          nextLessonTitle={activeLessonObj?.uiTitle}
          lessonsDone={frontierIndex - catchUp.size}
          lessonsTotal={allLessons.length}
        />

        <PassportSpread
          language={profile.currentTargetLanguage as SupportedLanguage}
          langName={lang.name}
          countryCode={lang.countryCode}
          firstName={firstName}
          allLessons={allLessons}
          frontierIndex={frontierIndex}
          catchUp={catchUp}
          songsDone={profile.songsDone}
          currentStreak={currentStreak}
          switchingLang={switchingLang}
          totalLessonsCompleted={profile.totalLessonsCompleted}
          onOpenSkipModal={() => setShowSkipModal(true)}
          onOpenLanguageSheet={() => setShowLangSheet(true)}
        />

      </div>

      {showLangSheet && (
        <LanguageSwitcherSheet
          currentTargetLanguage={profile.currentTargetLanguage as SupportedLanguage}
          lessonProgress={profile.lessonProgress}
          catchUpLessons={profile.catchUpLessons}
          switchingLang={switchingLang}
          pendingLanguage={pendingLanguage}
          onSwitchLanguage={handleSwitchLanguage}
          onClose={() => setShowLangSheet(false)}
        />
      )}

      <SkipLessonModal
        isOpen={showSkipModal}
        isLoading={isSkipping}
        lessonTitle={activeLessonTitle}
        onClose={() => setShowSkipModal(false)}
        onConfirm={handleConfirmSkip}
      />

      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        @keyframes drawer-slide {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .animate-drawer-slide {
          animation: drawer-slide 300ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

      `,
        }}
      />
    </PassportDesk>
  );
}
