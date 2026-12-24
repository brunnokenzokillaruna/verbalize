'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { getUserMistakes, updateUser } from '@/services/firestore';
import { useSignOut } from '@/hooks/useSignOut';
import { ImageCacheManager } from '@/components/admin/ImageCacheManager';
import { LanguageSwitcherSheet } from '@/components/dashboard/LanguageSwitcherSheet';
import type { LessonMistakeDocument, SupportedLanguage, UserDocument } from '@/types';
import type { ImmersionMode } from '@/lib/immersion';

import { ADMIN_EMAIL, PROFESSIONS } from '@/components/profile/constants';
import { PassportBook } from '@/components/ui/PassportBook';
import { ProfileHolderPage } from '@/components/profile/ProfileHolderPage';
import { ProfileProgressSection } from '@/components/profile/ProfileProgressSection';
import { ProfileLearningSection } from '@/components/profile/ProfileLearningSection';
import { ProfileAccountSection } from '@/components/profile/ProfileAccountSection';
import { DeleteAccountSheet } from '@/components/profile/DeleteAccountSheet';
import { PROFILE_CSS } from '@/components/profile/profileCss';

/** Phones show one of the four. Wider screens always show the holder's page, next to one of the others. */
type ProfileTab = 'holder' | 'progress' | 'learning' | 'account';

const TABS = [
  { key: 'holder', label: 'Você' },
  { key: 'progress', label: 'Progresso' },
  { key: 'learning', label: 'Gostos' },
  { key: 'account', label: 'Conta' },
] as const;
const SECTIONS = TABS.filter((tab) => tab.key !== 'holder');

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

/** Typing pauses this long before a field is saved. */
const AUTOSAVE_DELAY_MS = 700;

const STANDARD_PROFESSIONS = PROFESSIONS.slice(0, -1);

export default function ProfilePage() {
  const { signOut } = useSignOut();
  const { user, profile, setProfile, reset } = useAuthStore();

  const [activeTab, setActiveTab] = useState<ProfileTab>('holder');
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
  const [mistakes, setMistakes] = useState<LessonMistakeDocument[] | null>(null);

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

  const uid = user?.uid;
  useEffect(() => {
    if (!uid) return;
    let active = true;
    getUserMistakes(uid)
      .then((list) => active && setMistakes(list))
      .catch((err) => {
        console.error('[Profile] Error loading mistakes:', err);
        if (active) setMistakes([]);
      });
    return () => {
      active = false;
    };
  }, [uid]);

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


  const language = profile.currentTargetLanguage as SupportedLanguage;
  const mistakeCount = mistakes?.filter((m) => m.language === language).length ?? 0;
  const section = activeTab === 'holder' ? 'progress' : activeTab;

  return (
    <>
      <PassportBook
        title="Perfil"
        language={language}
        className="is-profile"
        page={activeTab === 'holder' ? 'left' : 'right'}
      >
        <style dangerouslySetInnerHTML={{ __html: PROFILE_CSS }} />
        <nav className="vb-tabs" aria-label="Páginas do perfil">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              aria-current={activeTab === tab.key ? 'page' : undefined}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
              {tab.key === 'progress' && mistakeCount > 0 && <span>{mistakeCount}</span>}
            </button>
          ))}
        </nav>

        <ProfileHolderPage profile={profile} />

        <div className="vb-right relative">
          <div className="vb-words-head">
            <div className="vb-seg" role="group" aria-label="Seções do perfil">
              {SECTIONS.map(({ key, label }) => (
                <button key={key} type="button" aria-pressed={section === key} onClick={() => setActiveTab(key)}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div key={section} className="vb-list" tabIndex={-1}>
            {section === 'progress' && (
              <ProfileProgressSection
                profile={profile}
                mistakes={mistakes}
                onOpenLanguageSheet={() => setShowLangSheet(true)}
              />
            )}
            {section === 'learning' && (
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
            )}
            {section === 'account' && (
              <>
                <ProfileAccountSection
                  email={profile.email}
                  onLogout={signOut}
                  onDelete={() => setShowDeleteSheet(true)}
                />
                {profile.email === ADMIN_EMAIL && (
                  <section className="pf-block">
                    <h2 className="pf-title">Revisar imagens (admin)</h2>
                    <p className="pf-note mb-4">
                      Percorra cada foto do vocabulário. Boa fica disponível para os alunos. Não combina tira a foto do
                      ar e abre outras opções.
                    </p>
                    <ImageCacheManager />
                  </section>
                )}
              </>
            )}
          </div>

          {section === 'learning' && (
            <SaveIndicator
              status={pendingKey === failedKey ? 'error' : saveStatus === 'error' ? 'idle' : saveStatus}
              pending={pendingKey !== '{}'}
              onRetry={() => saveNow(pendingUpdates)}
            />
          )}
        </div>
      </PassportBook>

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
    </>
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
  if (status === 'idle' && !pending) return null;
  return (
    <div className="pf-save">
      <p className="animate-scale-in" role="status" aria-live="polite">
        {status === 'error' ? (
          <>
            <AlertCircle size={17} aria-hidden="true" />
            Não foi possível salvar.
            <button type="button" onClick={onRetry} className="cursor-pointer underline">
              Tentar de novo
            </button>
          </>
        ) : status === 'saving' || pending ? (
          <>
            <Loader2 size={17} className="animate-spin" aria-hidden="true" />
            Salvando…
          </>
        ) : (
          <>
            <Check size={17} strokeWidth={3} aria-hidden="true" />
            Salvo
          </>
        )}
      </p>
    </div>
  );
}
