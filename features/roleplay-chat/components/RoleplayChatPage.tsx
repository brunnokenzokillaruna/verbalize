'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { FileText, Loader2, Mic } from 'lucide-react';
import { generateRoleplayDebrief } from '@/app/actions/generateRoleplayDebrief';
import { useAuthStore } from '@/store/authStore';
import { ALL_LEVELS } from '@/components/dashboard/constants';
import { LevelHere, LevelMenu, PASSPORT_CONTROLS_CSS } from '@/components/dashboard/PassportControls';
import { PASSPORT_COVERS } from '@/components/dashboard/passportCovers';
import { PASSPORT_CSS } from '@/components/dashboard/passportCss';
import { TucaScene } from '@/components/dashboard/TucaScene';
import { useTucaTips, type TucaLine } from '@/components/dashboard/useTucaTips';
import { PaintedDesk } from '@/components/ui/PaintedDesk';
import { useLiveRoleplaySession } from '@/hooks/useLiveRoleplaySession';
import { ChatTranscript } from '@/features/roleplay-chat/components/ChatTranscript';
import { CustomScenarioSetup } from '@/features/roleplay-chat/components/CustomScenarioSetup';
import { PracticeSettings, PracticeSettingsMenu } from '@/features/roleplay-chat/components/PracticeSettings';
import { RoleplayDebrief } from '@/features/roleplay-chat/components/RoleplayDebrief';
import { SceneMission } from '@/features/roleplay-chat/components/SceneMission';
import { ScenePicker } from '@/features/roleplay-chat/components/ScenePicker';
import { SessionControls } from '@/features/roleplay-chat/components/SessionControls';
import { SupportButtons } from '@/features/roleplay-chat/components/SupportButtons';
import { buildThemeScenario } from '@/features/roleplay-chat/curriculumContext';
import { getLearnerCurriculumContext } from '@/features/roleplay-chat/learnerCurriculum';
import { ROLEPLAY_CSS } from '@/features/roleplay-chat/roleplayCss';
import { getRoleplayPlace } from '@/features/roleplay-chat/sceneArt';
import { LEVEL_THEME_PT } from '@/features/roleplay-chat/scenarioText';
import {
  getLearnerScenarios,
  getScenarioById,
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

/** Tuca's tips before a conversation. */
const TIPS: TucaLine[] = [
  { text: 'Escolha a cena e fale do seu jeito. Pode errar à vontade!', expression: 'animado' },
  { text: 'Travou? Dá para pedir ajuda no meio da conversa.', expression: 'piscadinha' },
  { text: 'Fale alto e sem pressa. O personagem espera você terminar.', expression: 'feliz' },
];

const CUSTOM_LINE: TucaLine = {
  text: 'Conte onde vocês estão e o que você quer resolver. Eu cuido dos papéis.',
  expression: 'animado',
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

  const customizing = showSetup && setupMode === 'custom';
  const tuca = useTucaTips(TIPS, customizing ? CUSTOM_LINE : undefined);
  const presets = useMemo(
    () => sortScenariosForLearner(getLearnerScenarios(level, language), learnerTheme),
    [level, language, learnerTheme],
  );
  const cover = PASSPORT_COVERS[language];
  const place = getRoleplayPlace(customizing ? null : scenario, language, curriculum?.themeTitlePt ?? '');

  return (
    <PaintedDesk className="rp-desk">
      <style dangerouslySetInnerHTML={{ __html: PASSPORT_CSS + PASSPORT_CONTROLS_CSS + ROLEPLAY_CSS }} />
      <h1 className="sr-only">Conversar</h1>
      <div
        className="pp-shell mx-auto max-w-[1140px]"
        style={{ '--pp-cover': cover.cover, '--pp-cover-deep': cover.coverDeep, '--vz-cover': cover.cover, '--vz-cover-deep': cover.coverDeep } as CSSProperties}
      >
        <div className="pp-book rp-book">
          <div className={`rp-sheet ${showSetup ? (customizing ? 'is-custom' : 'is-setup') : 'is-talk'}`}>
            {/* The painting, on the left page */}
            <div className="rp-scene">
              <div key={place.src} className="rp-scene-art">
                <TucaScene scene={place} {...tuca} />
              </div>
              {showSetup && (
                <div className="pp-controls">
                  <LevelMenu
                    level={level}
                    buttonSub={LEVEL_THEME_PT[level]}
                    options={ALL_LEVELS.map((l) => ({
                      level: l,
                      sub: LEVEL_THEME_PT[l],
                      trailing: l === profileLevel ? <LevelHere /> : null,
                    }))}
                    onPick={handleLevelChange}
                  />
                  {!customizing && (
                    <PracticeSettingsMenu
                      correctionMode={correctionMode}
                      intensity={intensity}
                      onCorrectionMode={setCorrectionMode}
                      onIntensity={setIntensity}
                    />
                  )}
                </div>
              )}
            </div>

            {customizing ? (
              <div className="rp-custom">
                <CustomScenarioSetup level={level} onReady={handleCustomReady} onCancel={() => setSetupMode('presets')} />
              </div>
            ) : (
              scenario && (
                <SceneMission
                  key={scenario.id === 'custom' ? scenario.titlePt : scenario.id}
                  scenario={scenario}
                  completed={debrief?.completedGoalIndexes}
                />
              )
            )}

            {showSetup && !customizing && (
              <>
                <section className="rp-picker" aria-labelledby="scene-heading">
                  <h2 id="scene-heading" className="rp-heading">
                    Com quem você quer falar hoje?
                  </h2>
                  <ScenePicker
                    themeScene={themeFitsLevel}
                    presets={presets}
                    selected={scenario}
                    learnerTheme={learnerTheme}
                    onSelectTheme={handleThemeSelect}
                    onSelectPreset={handlePresetSelect}
                    onCreateCustom={() => setSetupMode('custom')}
                  />
                  <div className="rp-settings">
                    <PracticeSettings
                      correctionMode={correctionMode}
                      intensity={intensity}
                      onCorrectionMode={setCorrectionMode}
                      onIntensity={setIntensity}
                    />
                  </div>
                </section>

                <div className="rp-go">
                  {error && (
                    <p role="alert" className="bg-error-bg text-error mb-2.5 rounded-xl px-3.5 py-2 text-[14px] font-semibold">
                      {error}
                    </p>
                  )}
                  <button type="button" disabled={!scenario} onClick={() => void start()} className="pp-cta rp-cta">
                    <Mic size={19} strokeWidth={2.4} aria-hidden="true" />
                    Começar a conversa
                  </button>
                </div>
              </>
            )}

            {!showSetup && (
              <div className="rp-talk">
                {error && (
                  <p role="alert" className="bg-error-bg text-error mx-4 mt-3 rounded-xl px-3.5 py-2 text-[14px] font-semibold">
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
                  <p className="text-text-secondary flex items-center justify-center gap-2 px-4 pb-2 text-[14px]">
                    <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                    Revisando suas falas…
                  </p>
                )}
                {sessionFinished ? (
                  <div className="rp-done">
                    <p className="text-text-primary text-[15px] font-semibold">
                      Conversa concluída. Releia suas falas ou veja o resumo.
                    </p>
                    <div className="mt-2.5 flex gap-2.5">
                      <button type="button" onClick={() => void handleOpenDebrief()} className="pp-cta rp-cta">
                        <FileText size={18} aria-hidden="true" />
                        Ver resumo
                      </button>
                      <button type="button" onClick={() => void handleChangeScenario()} className="pp-ghost-btn">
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
              </div>
            )}
          </div>
        </div>
      </div>

      {/* On the body, so that it covers the phone dock */}
      {showDebrief &&
        createPortal(
          <div className="rp-desk">
            <RoleplayDebrief
              isOpen={showDebrief}
              debrief={debrief}
              loading={debriefLoading}
              goalsPt={goalsPt}
              canIncreaseIntensity={intensity !== 'challenging'}
              onClose={() => setShowDebrief(false)}
              onAgain={() => void handleAgain()}
              onAgainHarder={() => void handleAgain(intensity === 'gentle' ? 'normal' : 'challenging')}
              onChangeScenario={() => void handleChangeScenario()}
            />
          </div>,
          document.body,
        )}
    </PaintedDesk>
  );
}
