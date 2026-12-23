'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Check, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { updateUser } from '@/services/firestore';
import { logOut } from '@/services/auth';
import { ImageCacheManager } from '@/components/admin/ImageCacheManager';
import { LanguageSwitcherSheet } from '@/components/dashboard/LanguageSwitcherSheet';
import type { SupportedLanguage, UserDocument } from '@/types';
import type { ImmersionMode } from '@/lib/immersion';

import { ADMIN_EMAIL, PROFESSIONS } from '@/components/profile/constants';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { PassportDesk, PassportSheet } from '@/components/ui/PassportDesk';
import { ProfileTabNav, type ProfileTab } from '@/components/profile/ProfileTabNav';
import { ProfileIdentityCard, ProfileMrz, ProfileVisas } from '@/components/profile/ProfileIdentityPage';
import { ProductionStats } from '@/components/profile/ProductionStats';
import { ProfileLearningSection } from '@/components/profile/ProfileLearningSection';
import { ProfileAccountSection } from '@/components/profile/ProfileAccountSection';
import { MistakesSection } from '@/components/profile/MistakesSection';
import { DeleteAccountSheet } from '@/components/profile/DeleteAccountSheet';
import { SectionHeading } from '@/components/ui/SectionHeading';

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

/** Typing pauses this long before a field is saved. */
const AUTOSAVE_DELAY_MS = 700;

const STANDARD_PROFESSIONS = PROFESSIONS.slice(0, -1);

export default function ProfilePage() {
  const router = useRouter();
  const { user, profile, setProfile, reset } = useAuthStore();

  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
  const [name, setName] = useState(profile?.name ?? '');

  const initialProfessionPill = STANDARD_PROFESSIONS.includes(profile?.profession ?? '')
    ? (profile?.profession ?? '')
    : profile?.profession
      ? 'Outro'
      : '';
  const [professionPill, setProfessionPill] = useState(initialProfessionPill);
  const [customProfession, setCustomProfession] = useState(
    initialProfessionPill === 'Outro' ? (profile?.profession ?? '') : '',
  );
  const profession = professionPill === 'Outro' ? customProfession.trim() : professionPill;

  const [goal, setGoal] = useState(profile?.languageGoals ?? '');
  const [interests, setInterests] = useState<string[]>(profile?.interests ?? []);
  const [immersionMode, setImmersionMode] = useState<ImmersionMode>(
    profile?.immersionMode ?? 'auto',
  );

  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  /** Edits whose last save failed: not retried on their own, only by "Tentar de novo" or a new edit. */
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const [showDeleteSheet, setShowDeleteSheet] = useState(false);
  const [showLangSheet, setShowLangSheet] = useState(false);
  const [switchingLang, setSwitchingLang] = useState(false);
  const [pendingLanguage, setPendingLanguage] = useState<SupportedLanguage | null>(null);
  const [mistakeCount, setMistakeCount] = useState(0);

  // Fields edited on this page that differ from the stored profile.
  const pendingUpdates: Partial<UserDocument> = {};
  if (profile) {
    const trimmedName = name.trim();
    if (trimmedName && trimmedName !== profile.name) pendingUpdates.name = trimmedName;
    // "Outro" with an empty box is still being typed: keep the stored value.
    if (profession && profession !== profile.profession) pendingUpdates.profession = profession;
    if (goal !== profile.languageGoals) pendingUpdates.languageGoals = goal;
    if (immersionMode !== (profile.immersionMode ?? 'auto')) pendingUpdates.immersionMode = immersionMode;
    if (
      JSON.stringify([...interests].sort()) !==
      JSON.stringify([...(profile.interests ?? [])].sort())
    ) {
      pendingUpdates.interests = interests;
    }
  }
  const pendingKey = JSON.stringify(pendingUpdates);

  const savingRef = useRef(false);
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const saveNow = useCallback(
    async (updates: Partial<UserDocument>) => {
      if (!user || !profile || savingRef.current) return;
      savingRef.current = true;
      setSaveStatus('saving');
      try {
        await updateUser(user.uid, updates);
        setProfile({ ...useAuthStore.getState().profile!, ...updates });
        setFailedKey(null);
        setSaveStatus('saved');
        if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
        savedTimerRef.current = setTimeout(() => setSaveStatus('idle'), 2200);
      } catch (err) {
        console.error('[Profile] Error saving:', err);
        setFailedKey(JSON.stringify(updates));
        setSaveStatus('error');
      } finally {
        savingRef.current = false;
      }
    },
    [user, profile, setProfile],
  );

  // Autosave: once edits settle, write whatever still differs from the profile.
  // A save updates the profile, which re-runs this effect and picks up any edit
  // made while the previous save was in flight.
  useEffect(() => {
    if (pendingKey === '{}' || saveStatus === 'saving' || pendingKey === failedKey) return;
    const timer = setTimeout(() => {
      void saveNow(JSON.parse(pendingKey) as Partial<UserDocument>);
    }, AUTOSAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [pendingKey, saveStatus, failedKey, saveNow]);

  useEffect(
    () => () => {
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    },
    [],
  );

  // Leaving with an unsaved edit (inside the autosave pause): warn like any form.
  useEffect(() => {
    if (pendingKey === '{}') return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [pendingKey]);

  if (!profile || !user) return null;

  function toggleInterest(label: string) {
    setInterests((prev) =>
      prev.includes(label) ? prev.filter((i) => i !== label) : [...prev, label],
    );
  }

  async function handleSwitchLanguage(lang: SupportedLanguage) {
    if (!user || !profile || lang === profile.currentTargetLanguage || switchingLang) return;
    setSwitchingLang(true);
    setPendingLanguage(lang);
    try {
      await updateUser(user.uid, { currentTargetLanguage: lang });
      setProfile({ ...useAuthStore.getState().profile!, currentTargetLanguage: lang });
      setShowLangSheet(false);
    } catch (err) {
      console.error('[Profile] Error switching language:', err);
    } finally {
      setSwitchingLang(false);
      setPendingLanguage(null);
    }
  }

  async function handleLogout() {
    await logOut();
    reset();
    router.replace('/');
  }

  const language = profile.currentTargetLanguage as SupportedLanguage;

  return (
    <PassportDesk language={language} className="pb-[calc(7.5rem+env(safe-area-inset-bottom,0px))] md:pb-10 animate-fade-in">
      <ProfileHeader language={language} />

      <main className="px-2.5 sm:px-5">
        <PassportSheet className="px-0 sm:px-0" innerClassName="px-4 py-5 sm:px-6 sm:py-6 flex flex-col gap-5">
          <ProfileTabNav
            activeTab={activeTab}
            mistakeCount={mistakeCount}
            onTabChange={setActiveTab}
          />

          {activeTab === 'overview' && (
            // Phones: one column with the secondary sections folded into rows.
            // Wide screens: two columns, so the page fits without scrolling.
            <div className="grid grid-cols-1 gap-6 md:gap-8 lg:grid-cols-2 lg:gap-x-8 lg:gap-y-6">
              <div className="flex min-w-0 flex-col gap-6 md:gap-8 lg:gap-6">
                <ProfileIdentityCard profile={profile} onOpenLanguageSheet={() => setShowLangSheet(true)} />
                <MistakesSection uid={user.uid} language={language} onCountChange={setMistakeCount} />
              </div>
              <div className="flex min-w-0 flex-col gap-3 md:gap-8 lg:gap-6">
                <ProfileVisas profile={profile} onOpenLanguageSheet={() => setShowLangSheet(true)} />
                <ProductionStats profile={profile} />
              </div>
              <div className="hidden md:block lg:col-span-2">
                <ProfileMrz profile={profile} />
              </div>
            </div>
          )}

          {activeTab === 'learning' && (
            <div className="flex flex-col gap-4">
              <p className="text-[13px] text-text-muted">Tudo o que você muda aqui é salvo na hora.</p>
              <SaveIndicator
                status={pendingKey === failedKey ? 'error' : saveStatus === 'error' ? 'idle' : saveStatus}
                pending={pendingKey !== '{}'}
                onRetry={() => saveNow(pendingUpdates)}
              />
              <ProfileLearningSection
                name={name}
                professionPill={professionPill}
                customProfession={customProfession}
                goal={goal}
                interests={interests}
                onNameChange={setName}
                onProfessionPillChange={setProfessionPill}
                onCustomProfessionChange={setCustomProfession}
                onGoalChange={setGoal}
                onToggleInterest={toggleInterest}
                immersionMode={immersionMode}
                onImmersionModeChange={setImmersionMode}
              />
            </div>
          )}

          {activeTab === 'account' && (
            <div className="flex flex-col gap-7">
              <ProfileAccountSection
                email={profile.email}
                onLogout={handleLogout}
                onDelete={() => setShowDeleteSheet(true)}
              />
              {profile.email === ADMIN_EMAIL && (
                <section className="flex flex-col gap-3">
                  <SectionHeading
                    title="Admin · revisar imagens"
                    description="Percorra cada foto do vocabulário. Boa fica disponível para os alunos. Não combina tira a foto do ar e abre outras opções."
                  />
                  <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
                    <ImageCacheManager />
                  </div>
                </section>
              )}
            </div>
          )}
        </PassportSheet>
      </main>

      {showLangSheet && (
        <LanguageSwitcherSheet
          currentTargetLanguage={language}
          lessonProgress={profile.lessonProgress}
          catchUpLessons={profile.catchUpLessons}
          switchingLang={switchingLang}
          pendingLanguage={pendingLanguage}
          onSwitchLanguage={handleSwitchLanguage}
          onClose={() => setShowLangSheet(false)}
        />
      )}

      {showDeleteSheet && (
        <DeleteAccountSheet
          user={user}
          onClose={() => setShowDeleteSheet(false)}
          onReset={reset}
        />
      )}
    </PassportDesk>
  );
}

function SaveIndicator({
  status,
  pending,
  onRetry,
}: {
  status: SaveStatus;
  pending: boolean;
  onRetry: () => void;
}) {
  let content;
  if (status === 'error') {
    content = (
      <span className="inline-flex items-center gap-1.5 text-error">
        <AlertCircle size={13} />
        Não foi possível salvar.
        <button type="button" onClick={onRetry} className="underline font-bold cursor-pointer">
          Tentar de novo
        </button>
      </span>
    );
  } else if (status === 'saving' || pending) {
    content = (
      <span className="inline-flex items-center gap-1.5 text-text-muted">
        <Loader2 size={13} className="animate-spin" />
        Salvando…
      </span>
    );
  } else if (status === 'saved') {
    content = (
      <span className="inline-flex items-center gap-1.5 text-success animate-scale-in">
        <Check size={13} strokeWidth={3} />
        Salvo
      </span>
    );
  }
  if (status === 'idle' && !pending) return null;
  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-30 flex justify-center px-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom,0px))] md:bottom-6 md:left-60"
    >
      <p
        className="pointer-events-auto rounded-full border border-border bg-surface px-4 py-2 text-[13px] font-semibold shadow-lg animate-scale-in"
        role="status"
        aria-live="polite"
      >
        {content}
      </p>
    </div>
  );
}
