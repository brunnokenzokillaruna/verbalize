'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FileText,
  Headphones,
  Loader2,
  Mic,
} from 'lucide-react';
import { generateRoleplayDebrief } from '@/app/actions/generateRoleplayDebrief';
import { useAuthStore } from '@/store/authStore';
import { PassportDesk, PassportPageHeader } from '@/components/ui/PassportDesk';
import { CollapsibleSection } from '@/components/ui/CollapsibleSection';
import { useLiveRoleplaySession } from '@/hooks/useLiveRoleplaySession';
import { ChatTranscript } from '@/features/roleplay-chat/components/ChatTranscript';
import { CustomScenarioSetup } from '@/features/roleplay-chat/components/CustomScenarioSetup';
import { LevelSelector } from '@/features/roleplay-chat/components/LevelSelector';
import { RoleplayDebrief } from '@/features/roleplay-chat/components/RoleplayDebrief';
import { ScenarioBrief } from '@/features/roleplay-chat/components/ScenarioBrief';
import { ScenarioPicker } from '@/features/roleplay-chat/components/ScenarioPicker';
import { SegmentedControl } from '@/features/roleplay-chat/components/SegmentedControl';
import { SessionContextBar } from '@/features/roleplay-chat/components/SessionContextBar';
import { SessionControls } from '@/features/roleplay-chat/components/SessionControls';
import { SupportButtons } from '@/features/roleplay-chat/components/SupportButtons';
import { ThemeSceneCard } from '@/features/roleplay-chat/components/ThemeSceneCard';
import { buildThemeScenario } from '@/features/roleplay-chat/curriculumContext';
import { getLearnerCurriculumContext } from '@/features/roleplay-chat/learnerCurriculum';
import {
  getScenarioById,
  getLearnerScenarios,
  sortScenariosForLearner,
} from '@/features/roleplay-chat/scenarios';
import type {
  CorrectionMode,
  PresetScenarioId,
  RoleplayDebriefResult,
  RoleplayIntensity,
  RoleplayScenario,
} from '@/features/roleplay-chat/types';
import { levelFromLessonId } from '@/lib/curriculum/levelFromLessonId';
import { beginVoicePlayback, useSoundEffects } from '@/hooks/useSoundEffects';
import type { ProficiencyLevel, SupportedLanguage } from '@/types';

type SetupMode = 'presets' | 'custom';

function defaultPresetFor(
  level: ProficiencyLevel,
  language: SupportedLanguage,
  learnerTheme: number | null,
): RoleplayScenario | null {
  return sortScenariosForLearner(getLearnerScenarios(level, language), learnerTheme)[0] ?? null;
}

const CORRECTION_OPTIONS = [
  { value: 'fluency' as CorrectionMode, labelPt: 'Fluência' },
  { value: 'study' as CorrectionMode, labelPt: 'Estudo' },
];

function labelFor<T extends string>(options: { value: T; labelPt: string }[], value: T): string {
  return options.find((o) => o.value === value)?.labelPt ?? '';
}

const INTENSITY_OPTIONS = [
  { value: 'gentle' as RoleplayIntensity, labelPt: 'Tranquilo' },
  { value: 'normal' as RoleplayIntensity, labelPt: 'Normal' },
  { value: 'challenging' as RoleplayIntensity, labelPt: 'Desafiador' },
];

const CORRECTION_HINT: Record<CorrectionMode, string> = {
  fluency: 'Nada interrompe a cena — as correções aparecem no fim da conversa.',
  study: 'A correção aparece embaixo de cada fala sua, durante a conversa.',
};

const INTENSITY_HINT: Record<RoleplayIntensity, string> = {
  gentle: 'O personagem fala pouco por vez e ajuda antes de você pedir.',
  normal: 'Ritmo natural para o seu nível.',
  challenging: 'O personagem cobra respostas mais completas e cria imprevistos.',
};

export function RoleplayChatPage() {
  const profile = useAuthStore((s) => s.profile);
  const language = profile?.currentTargetLanguage ?? 'fr';

  const profileLevel = useMemo<ProficiencyLevel | null>(() => {
    if (!profile) return null;
    const lang = profile.currentTargetLanguage ?? 'fr';
    return levelFromLessonId(profile.lessonProgress?.[lang]);
  }, [profile]);

  // Curriculum v5 context: current theme, studied grammar, and the theme scene.
  const frontierLessonId = profile?.lessonProgress?.[language];
  const curriculum = useMemo(
    () => getLearnerCurriculumContext(language, frontierLessonId),
    [language, frontierLessonId],
  );
  const themeScenario = useMemo(
    () => (curriculum ? buildThemeScenario(curriculum) : null),
    [curriculum],
  );
  const learnerTheme = curriculum?.themeNumber ?? null;

  const [level, setLevel] = useState<ProficiencyLevel>(profileLevel ?? 'A1');
  const levelTouchedRef = useRef(false);
  const scenarioTouchedRef = useRef(false);
  const [intensity, setIntensity] = useState<RoleplayIntensity>('normal');
  const [correctionMode, setCorrectionMode] = useState<CorrectionMode>('study');
  const [setupMode, setSetupMode] = useState<SetupMode>('presets');
  const [scenario, setScenario] = useState<RoleplayScenario | null>(() =>
    themeScenario && themeScenario.level === (profileLevel ?? 'A1')
      ? themeScenario
      : defaultPresetFor(profileLevel ?? 'A1', language, learnerTheme),
  );
  const themeFitsLevel = themeScenario && themeScenario.level === level ? themeScenario : null;
  const [debrief, setDebrief] = useState<RoleplayDebriefResult | null>(null);
  const [debriefLoading, setDebriefLoading] = useState(false);
  const [showDebrief, setShowDebrief] = useState(false);

  const {
    status,
    error,
    messages,
    micEnabled,
    isAssistantSpeaking,
    speakingMessageId,
    narratedRange,
    reviewingCorrections,
    start,
    stop,
    reset,
    toggleMic,
    sendCoachNote,
    reviewCorrections,
  } = useLiveRoleplaySession({
    language,
    level,
    scenario,
    userRolePt: scenario?.userRolePt,
    objectivePt: scenario?.objectivePt,
    intensity,
    correctionMode,
    curriculumLessonId: curriculum?.frontierLessonId,
  });

  const { play: playSound } = useSoundEffects();

  // Audible session edges: a soft chime when the scene connects, a closing
  // phrase when it ends. Only on real transitions (not on first render).
  const prevStatusRef = useRef(status);
  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = status;
    if (prev === status) return;
    if (status === 'live') playSound('session-start');
    else if (status === 'ended' && prev === 'live') playSound('session-end');
  }, [status, playSound]);

  // Keep any sound effect quiet while the partner is talking.
  useEffect(() => {
    if (!isAssistantSpeaking) return;
    return beginVoicePlayback();
  }, [isAssistantSpeaking]);

  const sessionFinished = status === 'ended' || status === 'error';
  const showSetup = status === 'idle' || (sessionFinished && messages.length === 0);
  const goalsPt = scenario?.goalsPt ?? [];

  // The level follows the learner's curriculum progress until they override it.
  useEffect(() => {
    if (!profileLevel || levelTouchedRef.current) return;
    setLevel(profileLevel);
  }, [profileLevel]);

  // Presets are level-exclusive, so keep the selection valid for the current level.
  // Until the learner picks a scene, the theme scene leads when it fits the level.
  useEffect(() => {
    setScenario((current) => {
      if (current?.id === 'custom') return current;
      if (current?.id === 'theme') {
        return themeFitsLevel ?? defaultPresetFor(level, language, learnerTheme);
      }
      if (!scenarioTouchedRef.current && themeFitsLevel) return themeFitsLevel;
      if (current && current.level === level) return current;
      return themeFitsLevel ?? defaultPresetFor(level, language, learnerTheme);
    });
  }, [level, language, learnerTheme, themeFitsLevel]);

  // Fluency mode holds feedback back — fill it in once the scene is over.
  const reviewRequestedRef = useRef(false);
  useEffect(() => {
    if (status === 'idle' || status === 'live') {
      reviewRequestedRef.current = false;
      return;
    }
    if (
      sessionFinished &&
      correctionMode === 'fluency' &&
      messages.length > 0 &&
      !reviewRequestedRef.current
    ) {
      reviewRequestedRef.current = true;
      void reviewCorrections();
    }
  }, [correctionMode, messages.length, reviewCorrections, sessionFinished, status]);

  async function handleOpenDebrief() {
    if (!scenario || messages.length === 0) return;

    setShowDebrief(true);
    if (debrief || debriefLoading) return;

    setDebriefLoading(true);
    const result = await generateRoleplayDebrief({
      language,
      level,
      scenarioTitle: scenario.titlePt,
      userRolePt: scenario.userRolePt,
      objectivePt: scenario.objectivePt,
      goalsPt: scenario.goalsPt,
      curriculumLessonId: curriculum?.frontierLessonId,
      lines: messages
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .map((m) => ({
          role: m.role as 'user' | 'assistant',
          text: m.text,
          issueTags: m.grammar?.issueTags,
        })),
    });
    setDebrief(result);
    setDebriefLoading(false);
  }

  function handleLevelChange(next: ProficiencyLevel) {
    levelTouchedRef.current = true;
    setLevel(next);
  }

  function handlePresetSelect(id: PresetScenarioId) {
    scenarioTouchedRef.current = true;
    setSetupMode('presets');
    setScenario(getScenarioById(id) ?? null);
  }

  function handleThemeSelect() {
    if (!themeFitsLevel) return;
    scenarioTouchedRef.current = true;
    setSetupMode('presets');
    setScenario(themeFitsLevel);
  }

  function handleCustomReady(next: RoleplayScenario) {
    scenarioTouchedRef.current = true;
    setSetupMode('presets');
    setScenario(next);
  }

  async function handleAgain(nextIntensity?: RoleplayIntensity) {
    setShowDebrief(false);
    setDebrief(null);
    if (nextIntensity) setIntensity(nextIntensity);
    await start(nextIntensity ? { intensity: nextIntensity } : undefined);
  }

  async function handleChangeScenario() {
    setShowDebrief(false);
    setDebrief(null);
    await reset();
  }

  // The mobile dock covers the bottom ~4.625rem (incl. its margin). Keep CTAs and
  // session controls above it.
  const mobileNavClearance =
    'pb-[calc(6rem+env(safe-area-inset-bottom,0px))] md:pb-8';
  /** The scene picker gets two columns on wide screens; the chat keeps one. */
  const wideSetup = showSetup && setupMode === 'presets';
  const stickyAboveNav =
    'bottom-[calc(4.625rem+env(safe-area-inset-bottom,0px))] md:bottom-0';

  return (
    <PassportDesk language={language} className={mobileNavClearance}>
      <PassportPageHeader
        Icon={Headphones}
        language={language}
        widthClass={wideSetup ? 'max-w-2xl lg:max-w-5xl' : 'max-w-2xl'}
        title="Conversar"
        subtitle="Escolha uma cena e converse por voz com um personagem. As correções aparecem na tela."
      />
    <div className={`mx-auto w-full max-w-2xl px-2.5 sm:px-5 ${wideSetup ? 'lg:max-w-5xl' : ''}`}>
    <div className="vz-sheet">
    <div className="vz-sheet-paper flex min-h-[60dvh] flex-col">

      {showSetup ? (
        <>
          <div
            className={`flex flex-1 flex-col gap-6 px-4 py-5 pb-6 sm:gap-8 sm:px-6 sm:py-6 ${
              wideSetup ? 'lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start lg:gap-x-8 lg:gap-y-6' : ''
            }`}
          >
            {setupMode === 'custom' ? (
              <CustomScenarioSetup
                level={level}
                onReady={handleCustomReady}
                onCancel={() => setSetupMode('presets')}
              />
            ) : (
              <>
                <section aria-labelledby="scene-heading" className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <h2
                      id="scene-heading"
                      className="font-display text-[19px] sm:text-xl font-bold leading-tight tracking-tight text-text-primary"
                    >
                      Escolha a cena
                    </h2>
                    <LevelSelector
                      level={level}
                      fromProfile={!levelTouchedRef.current && profileLevel === level}
                      onChange={handleLevelChange}
                    />
                  </div>
                  {themeFitsLevel && (
                    <ThemeSceneCard
                      scenario={themeFitsLevel}
                      active={scenario?.id === 'theme'}
                      onSelect={handleThemeSelect}
                    />
                  )}
                  <ScenarioPicker
                    level={level}
                    language={language}
                    selectedId={scenario?.id ?? null}
                    learnerTheme={learnerTheme}
                    onSelect={handlePresetSelect}
                    onCreateCustom={() => setSetupMode('custom')}
                  />
                </section>

                {/* Wide screens: the mission and settings sit beside the scenes. */}
                <div className="flex flex-col gap-6 sm:gap-8 lg:gap-6">
                  {scenario && <ScenarioBrief scenario={scenario} />}

                  {/* Phones: folded into one row that shows the current choices. */}
                  <CollapsibleSection
                    title="Como você quer praticar"
                    description="Dá para mudar a cada conversa."
                    summary={`Correções: ${labelFor(CORRECTION_OPTIONS, correctionMode)} · Ritmo: ${labelFor(INTENSITY_OPTIONS, intensity)}`}
                    gapClassName="gap-4"
                  >
                    <SegmentedControl
                      label="Correções"
                      hint={CORRECTION_HINT[correctionMode]}
                      options={CORRECTION_OPTIONS}
                      value={correctionMode}
                      onChange={setCorrectionMode}
                    />
                    <SegmentedControl
                      label="Ritmo do personagem"
                      hint={INTENSITY_HINT[intensity]}
                      options={INTENSITY_OPTIONS}
                      value={intensity}
                      onChange={setIntensity}
                    />
                  </CollapsibleSection>
                </div>
              </>
            )}

            {error && (
              <p
                className="rounded-xl px-4 py-3 text-sm lg:col-span-2"
                style={{
                  backgroundColor: 'var(--color-error-bg)',
                  color: 'var(--color-error)',
                }}
                role="alert"
              >
                {error}
              </p>
            )}
          </div>

          {setupMode === 'presets' && (
            <div
              className={`sticky z-20 rounded-b-[16px] px-4 pt-3 pb-3 sm:px-6 ${stickyAboveNav}`}
              style={{
                backgroundColor: 'var(--vz-paper-2)',
                borderTop: '1px solid var(--color-border)',
              }}
            >
              {/* Primary CTA stays visible above the mobile nav */}
              <button
                type="button"
                disabled={!scenario}
                onClick={() => void start()}
                className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl px-4 text-[15px] font-bold transition-transform active:translate-y-0.5 disabled:opacity-40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                style={{
                  color: 'var(--color-on-cover)',
                  background: 'linear-gradient(160deg, var(--color-primary) 0%, var(--color-primary-dark) 100%)',
                  boxShadow: '0 3px 0 var(--color-primary-dark)',
                }}
              >
                <Mic size={18} className="shrink-0" aria-hidden />
                <span className="truncate">
                  Começar conversa{scenario ? `: ${scenario.titlePt}` : ''}
                </span>
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          {scenario && (
            <SessionContextBar
              titlePt={scenario.titlePt}
              userRolePt={scenario.userRolePt}
              aiRolePt={scenario.characterRolePt}
              objectivePt={scenario.objectivePt}
              goalsPt={goalsPt}
              level={level}
            />
          )}

          {error && (
            <p className="px-4 py-2 text-sm text-[var(--color-error,var(--color-error))]" role="alert">
              {error}
            </p>
          )}

          <ChatTranscript
            messages={messages}
            characterName={scenario?.characterName ?? 'Parceiro'}
            speakingMessageId={speakingMessageId}
            narratedRange={narratedRange}
          />

          {reviewingCorrections && (
            <p className="flex items-center justify-center gap-2 px-4 pb-2 text-[13px] text-text-muted">
              <Loader2 size={14} className="animate-spin" />
              Revisando suas falas…
            </p>
          )}

          {sessionFinished ? (
            <div
              className="mx-4 mb-3 rounded-2xl p-3.5"
              style={{
                backgroundColor: 'var(--color-surface)',
                border: '1.5px solid var(--color-border)',
              }}
            >
              <h2 className="font-display text-[19px] font-bold leading-tight text-text-primary">Conversa concluída</h2>
              <p className="mt-1 text-sm text-text-secondary leading-snug">
                Releia as falas e as correções acima. Quando quiser, veja seu resumo.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => void handleOpenDebrief()}
                  className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl py-3 text-[15px] font-bold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  style={{
                    color: 'var(--color-on-cover)',
                    background: 'linear-gradient(160deg, var(--color-primary) 0%, var(--color-primary-dark) 100%)',
                    boxShadow: '0 3px 0 var(--color-primary-dark)',
                  }}
                >
                  <FileText size={17} />
                  Ver resumo
                </button>
                <button
                  type="button"
                  onClick={() => void handleChangeScenario()}
                  className="rounded-xl px-4 py-3 text-sm font-bold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--color-bg)',
                    border: '1.5px solid var(--color-border)',
                    color: 'var(--color-text-secondary)',
                  }}
                >
                  Outra cena
                </button>
              </div>
            </div>
          ) : (
            <>
              <SupportButtons disabled={status !== 'live'} onSend={sendCoachNote} />
              <SessionControls
                status={status}
                micEnabled={micEnabled}
                isAssistantSpeaking={isAssistantSpeaking}
                onToggleMic={() => {
                  playSound('tap');
                  void toggleMic();
                }}
                onEnd={() => void stop()}
              />
            </>
          )}
        </>
      )}

      <RoleplayDebrief
        isOpen={showDebrief}
        debrief={debrief}
        loading={debriefLoading}
        goalsPt={goalsPt}
        canIncreaseIntensity={intensity !== 'challenging'}
        onClose={() => setShowDebrief(false)}
        onAgain={() => void handleAgain()}
        onAgainHarder={() =>
          void handleAgain(intensity === 'gentle' ? 'normal' : 'challenging')
        }
        onChangeScenario={() => void handleChangeScenario()}
      />
    </div>
    </div>
    </div>
    </PassportDesk>
  );
}
