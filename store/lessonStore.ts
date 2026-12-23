import { create } from 'zustand';
import {
  dropUpcomingSpeakingExercises,
  withoutSpeakingExercises,
} from '@/lib/practiceExercises/speakingExercises';
import type { RoleplayDebriefResult } from '@/features/roleplay-chat/types';
import type { LoadedLessonScript } from '@/lib/lessonScripts/schema';
import type {
  LessonDefinition,
  HookResult,
  GrammarBridgeResult,
  VocabImageResult,
  Exercise,
  LessonMistakeDocument,
  MissionBriefingResult,
  TranslateWordResult,
  CheckpointSessionResult,
  ReviewChallengeResult,
} from '@/types';

export type LessonPhase =
  | 'idle'
  | 'loading'
  | 'vocabulary'
  | 'hook'
  | 'role-play'
  | 'phonetics'
  | 'mission'
  | 'grammar'
  | 'practice'
  | 'review'
  | 'complete'
  | 'briefing'
  | 'production'
  | 'debrief'
  /** Prepared lesson (lib/lessonScripts): its own stages replace the generated phases. */
  | 'scripted';

/** Background generation of practice exercises (prefetch before practice). */
export type ExercisesPrefetchStatus = 'idle' | 'pending' | 'ready' | 'empty' | 'error';

interface LessonState {
  // Context
  phase: LessonPhase;
  lesson: LessonDefinition | null;
  interests: string[];

  // Generated content
  hook: HookResult | null;
  missionBriefing: MissionBriefingResult | null; // MISS only — generated from hook dialogue for role-play alignment
  grammarBridge: GrammarBridgeResult | null;
  vocabImages: Record<string, VocabImageResult | null>; // keyed by word
  /** Shared cover/dialogue scene for this lesson (cached by lessonId). */
  sceneImage: VocabImageResult | null;
  vocabTranslations: Record<string, string>; // keyed by word → PT-BR translation
  /** Full AI tooltip payloads keyed by tooltipCacheKey — instant word clicks. */
  wordTooltips: Record<string, TranslateWordResult>;
  knownVocabulary: string[]; // words the user already learned (from Firestore)
  masteredVocabulary: string[]; // words with SRS level ≥4
  /** Imaged vocab for lesson visual (image-match) review drills. */
  vocabImagePool: Array<{
    word: string;
    translation: string;
    imageUrl?: string;
    srsLevel?: number;
    nextReviewMs?: number;
    lastReviewMs?: number;
  }>;

  // Practice exercises
  exercises: Exercise[];
  exerciseIndex: number;
  correctCount: number;

  // Mistake review
  reviewMistake: LessonMistakeDocument | null;
  reviewExercises: Exercise[];
  reviewIndex: number;
  reviewCorrectCount: number;
  mistakes: Exercise[]; // practice exercises user got wrong

  // Newly discovered verbs in this session (not yet in knownVocabulary at start)
  discoveredVerbs: string[];

  // MISS role-play tracking (how many of the user's lines were actually spoken)
  rolePlayLinesSpoken: number;
  rolePlayTotalSpeakable: number;
  rolePlayComplete: boolean;
  rolePlayMode: 'live' | 'scripted' | null;
  rolePlayCompletedGoalIndexes: number[];
  rolePlayLiveDebrief: RoleplayDebriefResult | null;

  /** The prepared lesson on screen, or null when this lesson is generated live. */
  script: LoadedLessonScript | null;
  /** Stage of the prepared lesson: -1 on the opening screen. */
  scriptStage: number;
  scriptScore: { correct: number; total: number } | null;

  // Loading state
  isLoading: boolean;

  /** Live status of practice-exercise prefetch (for grammar→practice UX). */
  exercisesPrefetchStatus: ExercisesPrefetchStatus;

  /** True when the grammar bridge retention quiz was answered correctly. */
  bridgeQuizPassed: boolean;

  /** REVIEW session content (training of the learner's own mistakes) */
  checkpointSession: CheckpointSessionResult | null;
  checkpointProductionIndex: number;
  checkpointProductionCorrect: number;
  checkpointResults: ReviewChallengeResult[];

  /** True when the learner accepted at least one spontaneous production attempt this session. */
  spontaneousProductionAccepted: boolean;

  /** Learner tapped "não posso falar agora": speaking exercises are off for this lesson. */
  speakingDisabled: boolean;

  /**
   * Polish of the learner's last accepted free-production answer (target language).
   * Used for the green banner — never a canned unrelated exampleResponse.
   */
  lastProductionPolishHint: string | null;

  setCheckpointSession: (session: CheckpointSessionResult) => void;
  /** `skipped`: the learner passed on a speaking item, so it says nothing about the point. */
  recordCheckpointProduction: (correct: boolean, skipped?: boolean) => void;
  nextCheckpointProduction: () => void;

  // ── Actions ────────────────────────────────────────────────────────────────

  /** Initialise a new lesson session. */
  init: (lesson: LessonDefinition, interests: string[]) => void;

  setPhase: (phase: LessonPhase) => void;
  /** Opens a prepared lesson: content, glosses and pictures arrive together. */
  startScripted: (loaded: LoadedLessonScript, hook: HookResult) => void;
  setScriptStage: (stage: number) => void;
  setScriptScore: (score: { correct: number; total: number }) => void;
  setKnownVocabulary: (words: string[]) => void;
  setMasteredVocabulary: (words: string[]) => void;
  setVocabImagePool: (
    pool: Array<{
      word: string;
      translation: string;
      imageUrl?: string;
      srsLevel?: number;
      nextReviewMs?: number;
      lastReviewMs?: number;
    }>,
  ) => void;
  setHook: (hook: HookResult) => void;
  mergeHook: (partial: Partial<HookResult>) => void;
  setMissionBriefing: (briefing: MissionBriefingResult) => void;
  completeRolePlay: (spoken: number, totalSpeakable: number) => void;
  completeLiveRolePlay: (payload: {
    spoken: number;
    totalSpeakable: number;
    completedGoalIndexes: number[];
    debrief: RoleplayDebriefResult | null;
  }) => void;
  setGrammarBridge: (bridge: GrammarBridgeResult) => void;
  setVocabImage: (word: string, image: VocabImageResult | null) => void;
  setSceneImage: (image: VocabImageResult | null) => void;
  setVocabTranslation: (word: string, translation: string) => void;
  cacheWordTooltip: (key: string, result: TranslateWordResult) => void;
  setExercises: (exercises: Exercise[]) => void;
  setIsLoading: (loading: boolean) => void;
  setExercisesPrefetchStatus: (status: ExercisesPrefetchStatus) => void;
  setBridgeQuizPassed: (passed: boolean) => void;
  setDiscoveredVerbs: (verbs: string[]) => void;
  markSpontaneousProductionAccepted: () => void;
  setLastProductionPolishHint: (hint: string | null) => void;

  /** Record a correct answer for the current practice exercise. */
  recordCorrect: () => void;

  /** Record a mistake for the current practice exercise. */
  recordMistake: (exercise: Exercise) => void;

  /**
   * Advance to the next practice exercise.
   * Does NOT auto-transition to complete — the page controls that.
   */
  nextExercise: () => void;

  /** Set the mistake to review and its generated exercises. */
  setReview: (mistake: LessonMistakeDocument, exercises: Exercise[]) => void;

  /** Record a correct answer for the current review exercise. */
  recordReviewCorrect: () => void;

  /** Advance to the next review exercise. */
  nextReviewExercise: () => void;

  /**
   * Turns speaking off for the rest of the lesson and drops the speaking
   * exercises still ahead in practice and mistake review.
   */
  disableSpeaking: () => void;

  /** Full reset — call when leaving the lesson. */
  reset: () => void;
}

export const useLessonStore = create<LessonState>((set, get) => ({
  // ── Initial state ──────────────────────────────────────────────────────────
  phase: 'idle',
  lesson: null,
  interests: [],
  hook: null,
  missionBriefing: null,
  grammarBridge: null,
  vocabImages: {},
  sceneImage: null,
  vocabTranslations: {},
  wordTooltips: {},
  knownVocabulary: [],
  masteredVocabulary: [],
  vocabImagePool: [],
  discoveredVerbs: [],
  exercises: [],
  exerciseIndex: 0,
  correctCount: 0,
  reviewMistake: null,
  reviewExercises: [],
  reviewIndex: 0,
  reviewCorrectCount: 0,
  mistakes: [],
  rolePlayLinesSpoken: 0,
  rolePlayTotalSpeakable: 0,
  rolePlayComplete: false,
  rolePlayMode: null,
  rolePlayCompletedGoalIndexes: [],
  rolePlayLiveDebrief: null,
  script: null,
  scriptStage: -1,
  scriptScore: null,
  isLoading: false,
  exercisesPrefetchStatus: 'idle',
  bridgeQuizPassed: false,
  checkpointSession: null,
  checkpointProductionIndex: 0,
  checkpointProductionCorrect: 0,
  checkpointResults: [],
  spontaneousProductionAccepted: false,
  speakingDisabled: false,
  lastProductionPolishHint: null,

  // ── Actions ────────────────────────────────────────────────────────────────

  init: (lesson, interests) =>
    set({
      lesson,
      interests,
      phase: 'loading',
      hook: null,
      missionBriefing: null,
      grammarBridge: null,
      vocabImages: {},
      sceneImage: null,
      vocabTranslations: {},
      wordTooltips: {},
      knownVocabulary: [],
      masteredVocabulary: [],
      vocabImagePool: [],
      discoveredVerbs: [],
      exercises: [],
      exerciseIndex: 0,
      correctCount: 0,
      reviewMistake: null,
      reviewExercises: [],
      reviewIndex: 0,
      reviewCorrectCount: 0,
      mistakes: [],
      rolePlayLinesSpoken: 0,
      rolePlayTotalSpeakable: 0,
      rolePlayComplete: false,
      rolePlayMode: null,
      rolePlayCompletedGoalIndexes: [],
      rolePlayLiveDebrief: null,
      script: null,
      scriptStage: -1,
      scriptScore: null,
      isLoading: true,
      exercisesPrefetchStatus: 'idle',
      bridgeQuizPassed: false,
      checkpointSession: null,
      checkpointProductionIndex: 0,
      checkpointProductionCorrect: 0,
      checkpointResults: [],
      spontaneousProductionAccepted: false,
      speakingDisabled: false,
      lastProductionPolishHint: null,
    }),

  setPhase: (phase) => set({ phase }),

  startScripted: (loaded, hook) =>
    set({
      script: loaded,
      scriptStage: -1,
      scriptScore: null,
      hook,
      vocabTranslations: Object.fromEntries(loaded.script.newItems.map((i) => [i.word, i.pt])),
      vocabImages: Object.fromEntries(
        loaded.script.newItems.flatMap((i) => (i.image ? [[i.word, { imageUrl: i.image, imageAlt: i.pt }]] : [])),
      ),
      phase: 'scripted',
      isLoading: false,
    }),
  setScriptStage: (scriptStage) => set({ scriptStage }),
  setScriptScore: (scriptScore) => set({ scriptScore }),

  setIsLoading: (isLoading) => set({ isLoading }),
  setExercisesPrefetchStatus: (exercisesPrefetchStatus) => set({ exercisesPrefetchStatus }),
  setBridgeQuizPassed: (bridgeQuizPassed) => set({ bridgeQuizPassed }),
  setKnownVocabulary: (knownVocabulary) => set({ knownVocabulary }),
  setMasteredVocabulary: (masteredVocabulary) => set({ masteredVocabulary }),
  setVocabImagePool: (vocabImagePool) => set({ vocabImagePool }),

  setHook: (hook) => set({
    hook: { ...hook, newVocabulary: [...new Set(hook.newVocabulary)] },
    isLoading: false,
  }),

  mergeHook: (partial) =>
    set((state) => ({
      hook: state.hook ? { ...state.hook, ...partial } : state.hook,
    })),

  setMissionBriefing: (missionBriefing) => set({ missionBriefing }),

  completeRolePlay: (spoken, totalSpeakable) =>
    set({
      rolePlayLinesSpoken: spoken,
      rolePlayTotalSpeakable: totalSpeakable,
      rolePlayComplete: true,
      rolePlayMode: 'scripted',
      rolePlayCompletedGoalIndexes: [],
      rolePlayLiveDebrief: null,
    }),

  completeLiveRolePlay: ({ spoken, totalSpeakable, completedGoalIndexes, debrief }) =>
    set({
      rolePlayLinesSpoken: spoken,
      rolePlayTotalSpeakable: totalSpeakable,
      rolePlayComplete: true,
      rolePlayMode: 'live',
      rolePlayCompletedGoalIndexes: completedGoalIndexes,
      rolePlayLiveDebrief: debrief,
    }),

  setDiscoveredVerbs: (verbs: string[]) => set({ discoveredVerbs: verbs }),

  markSpontaneousProductionAccepted: () =>
    set({ spontaneousProductionAccepted: true }),

  setLastProductionPolishHint: (lastProductionPolishHint) =>
    set({ lastProductionPolishHint }),

  setGrammarBridge: (grammarBridge) => set({ grammarBridge, isLoading: false }),

  setVocabImage: (word, image) =>
    set((state) => ({
      vocabImages: { ...state.vocabImages, [word]: image },
    })),

  setSceneImage: (sceneImage) => set({ sceneImage }),

  setVocabTranslation: (word, translation) =>
    set((state) => ({
      vocabTranslations: { ...state.vocabTranslations, [word]: translation },
    })),

  cacheWordTooltip: (key, result) =>
    set((state) => ({
      wordTooltips: state.wordTooltips[key]
        ? state.wordTooltips
        : { ...state.wordTooltips, [key]: result },
    })),

  setExercises: (exercises) => set({ exercises, exerciseIndex: 0, correctCount: 0, isLoading: false }),

  setCheckpointSession: (checkpointSession) => set({ checkpointSession, isLoading: false }),

  recordCheckpointProduction: (correct, skipped = false) =>
    set((state) => ({
      checkpointProductionCorrect: state.checkpointProductionCorrect + (correct ? 1 : 0),
      checkpointResults: skipped
        ? state.checkpointResults
        : [...state.checkpointResults, { exerciseIndex: state.checkpointProductionIndex, correct }],
    })),

  nextCheckpointProduction: () =>
    set((state) => ({
      checkpointProductionIndex: state.checkpointProductionIndex + 1,
      lastProductionPolishHint: null,
    })),

  recordCorrect: () =>
    set((state) => ({ correctCount: state.correctCount + 1 })),

  recordMistake: (exercise) =>
    set((state) => ({ mistakes: [...state.mistakes, exercise] })),

  nextExercise: () => {
    const { exerciseIndex } = get();
    set({ exerciseIndex: exerciseIndex + 1, lastProductionPolishHint: null });
  },

  disableSpeaking: () =>
    set((state) => ({
      speakingDisabled: true,
      // Checkpoint production is scored against its own fixed total, so leave it intact;
      // LessonPracticeScreen skips any speaking item left there.
      exercises:
        state.phase === 'production'
          ? state.exercises
          : dropUpcomingSpeakingExercises(state.exercises, state.exerciseIndex),
      reviewExercises: dropUpcomingSpeakingExercises(state.reviewExercises, state.reviewIndex),
    })),

  setReview: (mistake, exercises) =>
    set((state) => ({
      reviewMistake: mistake,
      reviewExercises: state.speakingDisabled ? withoutSpeakingExercises(exercises) : exercises,
      reviewIndex: 0,
      reviewCorrectCount: 0,
      lastProductionPolishHint: null,
    })),

  recordReviewCorrect: () =>
    set((state) => ({ reviewCorrectCount: state.reviewCorrectCount + 1 })),

  nextReviewExercise: () => {
    const { reviewIndex } = get();
    set({ reviewIndex: reviewIndex + 1, lastProductionPolishHint: null });
  },

  reset: () =>
    set({
      phase: 'idle',
      lesson: null,
      interests: [],
      hook: null,
      missionBriefing: null,
      grammarBridge: null,
      vocabImages: {},
      sceneImage: null,
      vocabTranslations: {},
      wordTooltips: {},
      knownVocabulary: [],
      masteredVocabulary: [],
      vocabImagePool: [],
      discoveredVerbs: [],
      exercises: [],
      exerciseIndex: 0,
      correctCount: 0,
      reviewMistake: null,
      reviewExercises: [],
      reviewIndex: 0,
      reviewCorrectCount: 0,
      mistakes: [],
      rolePlayLinesSpoken: 0,
      rolePlayTotalSpeakable: 0,
      rolePlayComplete: false,
      rolePlayMode: null,
      rolePlayCompletedGoalIndexes: [],
      rolePlayLiveDebrief: null,
      script: null,
      scriptStage: -1,
      scriptScore: null,
      isLoading: false,
      exercisesPrefetchStatus: 'idle',
      bridgeQuizPassed: false,
      checkpointSession: null,
      checkpointProductionIndex: 0,
      checkpointProductionCorrect: 0,
      checkpointResults: [],
      spontaneousProductionAccepted: false,
      speakingDisabled: false,
      lastProductionPolishHint: null,
    }),
}));
