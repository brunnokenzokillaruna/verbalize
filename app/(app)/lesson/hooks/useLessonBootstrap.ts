import { devLog } from '@/lib/devLog';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useLessonStore } from '@/store/lessonStore';
import { getNextLesson, getLessonById, getNextLessonId, getPreviousTopics } from '@/lib/curriculum';
import { getLessonScript } from '@/app/actions/lessonScripts';
import { hasLessonScript } from '@/lib/lessonScripts/ids';
import { scriptToHook } from '@/lib/lessonScripts/toHook';
import { generateHook, generateMinimalHook } from '@/app/actions/generateHook';
import { enrichHookMetadata } from '@/app/actions/enrichHookMetadata';
import { generateGrammarBridge } from '@/app/actions/generateGrammarBridge';
import { generatePhoneticsTip } from '@/app/actions/generatePhoneticsTip';
import { generateMissionBriefing } from '@/app/actions/generateMissionBriefing';
import { generatePracticeExercises } from '@/app/actions/generatePracticeExercises';
import { generateCheckpointSession } from '@/app/actions/generateCheckpointSession';
import { toReviewMistakes } from '@/lib/curriculum/checkpointAssessment';
import {
  isPregenSchemaCurrent,
  PRACTICE_EXERCISE_COUNT,
  PREGEN_SCHEMA_VERSION,
} from '@/lib/practiceExercises/constants';
import { preferRicherExerciseSet } from '@/lib/practiceExercises/resolveAiPracticeExercises';
import {
  markExercisesPrefetchReady,
  trackExercisesPrefetch,
} from '@/lib/practiceExercises/trackExercisesPrefetch';
import { pregenerateNextLesson } from '@/app/actions/pregenerateNextLesson';
import { isAggressivePregenEnabled } from '@/lib/geminiDevGuard';
import { translateWord, translateWordsBatch } from '@/app/actions/translateWord';
import { prefetchVocabImages } from '@/lib/vocabImagePrefetch';
import { getLessonSceneImage } from '@/app/actions/getLessonSceneImage';
import { fetchPregeneratedLessonWithWait } from '@/lib/waitForPregeneratedLesson';
import { deletePregeneratedLesson, getUserVocabulary, getUserMistakes, upsertVocabularyItem, updateVocabTranslation, tryStartPregeneratingLesson, abortPregeneratedLesson, getCachedImage, upsertImageCacheTranslation } from '@/services/firestore';
import { sanitizeVocabularyToken } from '@/lib/hookSanitize';
import { timestampToMillis } from '@/utils/vocabPageHelpers';
import { MIN_VISUAL_REVIEW_ITEMS } from '@/utils/imageMatchBuilder';
import { canonicalVocabKey } from '@/lib/vocabCanonical';
import {
  isFrenchElisionCopy,
  isUntranslatedCopy,
  lookupStoredTranslation,
  pickBatchTranslation,
  trackVocabTranslationFill,
} from '@/lib/vocabTranslation';
import { filterHookVocabularyForKnownWords, filterKnownFromNewChunks } from '@/lib/hookVocabulary';
import { collectDialogueTranslationTargets } from '@/lib/dialogueNarration';
import { tooltipCacheKey } from '@/lib/wordTooltipUtils';
import { vocabImageBankKey } from '@/lib/vocabImageBankSync';
import { getInitialPhase } from '@/app/(app)/lesson/hooks/useLessonFlow';
import type {
  GrammarBridgeResult,
  Exercise,
  LessonTag,
  HookResult,
  PregeneratedLessonDocument,
  UserVocabularyDocument,
  SupportedLanguage,
  LessonDefinition,
} from '@/types';
import { isCachedBridgeCurrent } from '@/lib/grammarBridge/bridgeKind';

const TAGS_WITH_GRAMMAR_PHASE: ReadonlySet<LessonTag> = new Set(['GRAM', 'VERB', 'CULT', 'VOC', 'DIAL', 'EXPR']);

type VocabImagePoolItem = {
  word: string;
  translation: string;
  imageUrl?: string;
  srsLevel?: number;
  nextReviewMs?: number;
  lastReviewMs?: number;
};

function poolItemFromVocabDoc(
  item: UserVocabularyDocument,
  imageUrl?: string,
): VocabImagePoolItem {
  return {
    word: item.word,
    translation: item.translation,
    imageUrl: imageUrl ?? item.imageUrl,
    srsLevel: item.srsLevel,
    nextReviewMs: timestampToMillis(item.nextReview),
    lastReviewMs: timestampToMillis(item.lastReview),
  };
}

/**
 * Build the imaged-vocab pool for lesson visual drills.
 * Prefer imageUrl on the vocab doc; if the pool is thin, hydrate from image_cache.
 */
async function buildVocabImagePool(
  vocabDocs: UserVocabularyDocument[],
  language: SupportedLanguage,
): Promise<VocabImagePoolItem[]> {
  const byWord = new Map<string, VocabImagePoolItem>();

  for (const item of vocabDocs) {
    if (!item.imageUrl) continue;
    byWord.set(canonicalVocabKey(item.word), poolItemFromVocabDoc(item));
  }

  if (byWord.size >= MIN_VISUAL_REVIEW_ITEMS) {
    return [...byWord.values()];
  }

  // Newest-first candidates without a saved imageUrl (list is oldest-first).
  const missing = [...vocabDocs]
    .reverse()
    .filter((item) => !item.imageUrl)
    .slice(0, 40);

  const hydrated = await Promise.all(
    missing.map(async (item) => {
      const cacheKey = vocabImageBankKey(item.word, language);
      const cached = await getCachedImage(cacheKey).catch(() => null);
      if (!cached?.approved || !cached.imageUrl) return null;
      return poolItemFromVocabDoc(item, cached.imageUrl);
    }),
  );

  for (const item of hydrated) {
    if (!item?.imageUrl) continue;
    const key = canonicalVocabKey(item.word);
    if (!byWord.has(key)) byWord.set(key, item);
  }

  return [...byWord.values()];
}

function applyPregenCache(
  pregenDoc: PregeneratedLessonDocument,
  store: ReturnType<typeof useLessonStore.getState>,
  grammarBridgePrefetchRef: React.MutableRefObject<Promise<GrammarBridgeResult | null> | null>,
  exercisesPrefetchRef: React.MutableRefObject<Promise<Exercise[] | null> | null>,
  exercisesFallbackRef: React.MutableRefObject<Exercise[] | null>,
  lesson: { tag: LessonDefinition['tag']; grammarFocus: string },
): HookResult | null {
  const schemaOk = isPregenSchemaCurrent(pregenDoc.schemaVersion);
  if (!schemaOk) {
    devLog(
      `[Timing] Cache pregen STALE (schema ${pregenDoc.schemaVersion ?? 'none'} < ${PREGEN_SCHEMA_VERSION}) — regenerating hook and exercises`,
    );
    return null;
  }

  const cachedExercises = pregenDoc.exercises ?? [];
  const fullAiSet = cachedExercises.length >= PRACTICE_EXERCISE_COUNT;

  if (pregenDoc.grammarBridge && isCachedBridgeCurrent(pregenDoc.grammarBridge, lesson)) {
    grammarBridgePrefetchRef.current = Promise.resolve(pregenDoc.grammarBridge);
  }
  if (fullAiSet) {
    exercisesPrefetchRef.current = Promise.resolve(cachedExercises);
    exercisesFallbackRef.current = null;
    markExercisesPrefetchReady(cachedExercises);
  } else if (cachedExercises.length > 0) {
    exercisesFallbackRef.current = cachedExercises;
    devLog(
      `[Timing] Cache pregen exercises incomplete (${cachedExercises.length}/${PRACTICE_EXERCISE_COUNT}) — regenerating exercises`,
    );
  }
  if (pregenDoc.missionBriefing) {
    store.setMissionBriefing(pregenDoc.missionBriefing);
  }
  if (pregenDoc.checkpointSession) {
    store.setCheckpointSession(pregenDoc.checkpointSession);
  }

  return pregenDoc.hook ?? null;
}

interface UseLessonBootstrapProps {
  requestedLessonId: string | undefined;
  exitingRef: React.MutableRefObject<boolean>;
  lessonInitiatedRef: React.MutableRefObject<boolean>;
  grammarBridgePrefetchRef: React.MutableRefObject<Promise<GrammarBridgeResult | null> | null>;
  exercisesPrefetchRef: React.MutableRefObject<Promise<Exercise[] | null> | null>;
  exercisesFallbackRef: React.MutableRefObject<Exercise[] | null>;
  fetchAiExercises: () => Promise<Exercise[] | null>;
}

export function useLessonBootstrap({
  requestedLessonId,
  exitingRef,
  lessonInitiatedRef,
  grammarBridgePrefetchRef,
  exercisesPrefetchRef,
  exercisesFallbackRef,
}: UseLessonBootstrapProps) {
  const router = useRouter();
  const { user, profile } = useAuthStore();
  const store = useLessonStore();
  
  const [hookError, setHookError] = useState(false);
  const prefetchFiredRef = useRef(false);
  const pregenFiredRef = useRef(false);
  const vocabImagesFiredRef = useRef(false);
  const openMistakesRef = useRef<Array<{ grammarFocus: string; mistakeContext: string }>>([]);

  useEffect(() => {
    if (!profile) return;
    if (exitingRef.current) return;
    if (store.phase !== 'idle') return;
    if (lessonInitiatedRef.current) return;
    lessonInitiatedRef.current = true;

    setHookError(false);
    exercisesFallbackRef.current = null;
    const language = profile.currentTargetLanguage;
    const lesson =
      (requestedLessonId ? getLessonById(requestedLessonId) : undefined) ??
      getNextLesson(language, profile.lessonProgress?.[language]);
    store.init(lesson, profile.interests ?? []);

    // Stay on the loading screen until the first real phase can render.
    // Scene/cover image only needs LessonDefinition — start before hook generation.
    // Cache hit is cheap; always refetch on new lesson init (retry-safe).
    // A prepared lesson brings its own pictures.
    if (!hasLessonScript(lesson.id)) getLessonSceneImage({
      lessonId: lesson.id,
      theme: lesson.theme,
      uiTitle: lesson.uiTitle,
      language: lesson.language,
    })
      .then((img) => useLessonStore.getState().setSceneImage(img))
      .catch((err) => console.error('[Prefetch] scene image error:', err));

    (async () => {
      store.setIsLoading(true);
      const t0 = performance.now();
      devLog(`[Timing] ⏱ Lição iniciando: ${lesson.id}`);
      try {
        if (hasLessonScript(lesson.id)) {
          const loaded = await getLessonScript(lesson.id).catch((err) => {
            console.error('[useLessonBootstrap] prepared lesson unavailable, generating it:', err);
            return null;
          });
          if (loaded) {
            if (useLessonStore.getState().phase !== 'loading') return;
            store.startScripted(loaded, scriptToHook(loaded.script, lesson.grammarFocus));
            if (user) {
              const docs = await getUserVocabulary(user.uid, lesson.language).catch(() => []);
              if (useLessonStore.getState().lesson?.id !== lesson.id) return;
              store.setKnownVocabulary(docs.map((v) => canonicalVocabKey(v.word)));
              store.setMasteredVocabulary(
                docs.filter((v) => (v.srsLevel ?? 0) >= 4).map((v) => canonicalVocabKey(v.word)),
              );
            }
            return;
          }
        }

        let hook = null;
        const vocabLoadPromise = user
          ? getUserVocabulary(user.uid, lesson.language)
          : Promise.resolve([]);

        if (user) {
          try {
            const tPregen = performance.now();
            const pregenDoc = await fetchPregeneratedLessonWithWait(user.uid, lesson.id);

            if (pregenDoc?.hook || pregenDoc?.checkpointSession) {
              hook = applyPregenCache(
                pregenDoc,
                store,
                grammarBridgePrefetchRef,
                exercisesPrefetchRef,
                exercisesFallbackRef,
                lesson,
              );
              const parts: string[] = [];
              if (pregenDoc.hook) parts.push('hook');
              if (pregenDoc.grammarBridge) parts.push('grammarBridge');
              if (pregenDoc.exercises?.length) parts.push(`exercises(${pregenDoc.exercises.length})`);
              if (pregenDoc.missionBriefing) parts.push('missionBriefing');
              if (pregenDoc.checkpointSession) parts.push('checkpointSession');
              devLog(`[Timing] Cache pregen: ${(performance.now() - tPregen).toFixed(0)}ms — HIT ✅ [${parts.join(', ')}]`);
              deletePregeneratedLesson(user.uid, lesson.id).catch(console.error);
            } else {
              devLog(`[Timing] Cache pregen: ${(performance.now() - tPregen).toFixed(0)}ms — MISS`);
            }
          } catch {
            // Permission error or network issue — fall through to normal generation
          }
        }

        const tVocab = performance.now();
        const vocabDocs = await vocabLoadPromise;
        const knownVocabulary = vocabDocs.map((v) => canonicalVocabKey(v.word));
        const masteredVocabulary = vocabDocs
          .filter((v) => (v.srsLevel ?? 0) >= 4)
          .map((v) => canonicalVocabKey(v.word));
        store.setKnownVocabulary(knownVocabulary);
        store.setMasteredVocabulary(masteredVocabulary);
        const imagePool = await buildVocabImagePool(vocabDocs, lesson.language);
        store.setVocabImagePool(imagePool);

        try {
          if (user?.uid) {
            const mistakes = await getUserMistakes(user.uid, lesson.language);
            openMistakesRef.current = mistakes
              .slice()
              .reverse() // oldest first for soft drill priority
              .slice(0, 3)
              .map((m) => ({
                grammarFocus: m.grammarFocus,
                mistakeContext: m.mistakeContext,
              }));
          } else {
            openMistakesRef.current = [];
          }
        } catch {
          openMistakesRef.current = [];
        }

        devLog(
          `[Timing] Vocabulário do usuário: ${(performance.now() - tVocab).toFixed(0)}ms (${knownVocabulary.length} conhecidas, ${masteredVocabulary.length} dominadas, ${imagePool.length} com imagem p/ visual${openMistakesRef.current.length ? `, ${openMistakesRef.current.length} mistakes` : ''})`,
        );

        if (lesson.tag === 'REVIEW') {
          let checkpoint = useLessonStore.getState().checkpointSession;
          if (!checkpoint) {
            const tCp = performance.now();
            checkpoint = await generateCheckpointSession({
              language: lesson.language,
              level: lesson.level,
              lessonId: lesson.id,
              theme: lesson.theme,
              knownVocabulary,
              mistakes: user
                ? toReviewMistakes(await getUserMistakes(user.uid, lesson.language).catch(() => []))
                : [],
              skippedLessonIds: profile?.catchUpLessons ?? [],
            });
            devLog(`[Timing] generateCheckpointSession: ${(performance.now() - tCp).toFixed(0)}ms`);
          }
          if (checkpoint) {
            store.setCheckpointSession(checkpoint);
            store.setPhase('briefing');
            devLog(`[Timing] ✅ Bootstrap REVIEW total: ${(performance.now() - t0).toFixed(0)}ms`);
            return;
          }
          store.setIsLoading(false);
          setHookError(true);
          return;
        }

        if (!hook) {
          const tHook = performance.now();
          let acquiredPregenLock = false;

          if (user) {
            try {
              acquiredPregenLock = await tryStartPregeneratingLesson(user.uid, lesson.id);
            } catch (err) {
              console.warn('[useLessonBootstrap] pregen lock unavailable:', err);
              acquiredPregenLock = false;
            }

            if (!acquiredPregenLock) {
              devLog(`[Timing] Lock pregen indisponível — verificando cache uma vez...`);
              const pregenDoc = await fetchPregeneratedLessonWithWait(user.uid, lesson.id);
              if (pregenDoc?.hook || pregenDoc?.checkpointSession) {
                hook = applyPregenCache(
                  pregenDoc,
                  store,
                  grammarBridgePrefetchRef,
                  exercisesPrefetchRef,
                  exercisesFallbackRef,
                  lesson,
                );
                deletePregeneratedLesson(user.uid, lesson.id).catch(console.error);
                devLog(`[Timing] Conteúdo recebido do pregen após lock: ${(performance.now() - tHook).toFixed(0)}ms`);
              }
            }
          }

          if (!hook) {
            devLog(`[Timing] Gerando hook mínimo via Gemini...`);
            hook = await generateMinimalHook({
              language: lesson.language,
              level: lesson.level,
              tag: lesson.tag,
              interests: profile.interests ?? [],
              theme: lesson.theme,
              uiTitle: lesson.uiTitle,
              grammarFocus: lesson.grammarFocus,
              knownVocabulary,
              arcCharacters: lesson.arcCharacters,
              arcSummary: lesson.arcSummary,
              lessonId: lesson.id,
              lastScenarioSummary: profile.lastScenarioSummary,
              learnerProfile: { profession: profile.profession, goal: profile.languageGoals },
            });
            if (!hook) {
              devLog(`[Timing] Hook mínimo falhou — tentando generateHook completo...`);
              hook = await generateHook({
                language: lesson.language,
                level: lesson.level,
                tag: lesson.tag,
                interests: profile.interests ?? [],
                theme: lesson.theme,
                uiTitle: lesson.uiTitle,
                grammarFocus: lesson.grammarFocus,
                knownVocabulary,
                arcCharacters: lesson.arcCharacters,
                arcSummary: lesson.arcSummary,
                lessonId: lesson.id,
                lastScenarioSummary: profile.lastScenarioSummary,
                learnerProfile: { profession: profile.profession, goal: profile.languageGoals },
              });
            }
            devLog(`[Timing] generateMinimalHook: ${(performance.now() - tHook).toFixed(0)}ms`);

            if (user && acquiredPregenLock) {
              // Clear generating marker — hook lives in client store only.
              abortPregeneratedLesson(user.uid, lesson.id).catch(console.error);
            }
          }
        }

        if (hook) {
          hook = filterHookVocabularyForKnownWords(hook, knownVocabulary);
          store.setHook(hook);

          // MISS briefing must be derived from the hook dialogue so objectives
          // match the role-play scene (never generate briefing in parallel).
          if (lesson.tag === 'MISS' && !useLessonStore.getState().missionBriefing) {
            const tBrief = performance.now();
            devLog(`[Timing] Gerando mission briefing a partir do diálogo...`);
            const briefing = await generateMissionBriefing({
              grammarFocus: lesson.grammarFocus,
              theme: lesson.theme,
              uiTitle: lesson.uiTitle,
              language: lesson.language,
              dialogue: hook.dialogue,
            }).catch((err) => {
              console.error('[useLessonBootstrap] mission briefing error:', err);
              return null;
            });
            if (briefing) {
              store.setMissionBriefing(briefing);
              devLog(`[Timing] ✅ Mission briefing pronto: ${(performance.now() - tBrief).toFixed(0)}ms`);
            }
          }

          // Vocab images wait for the priority PT-BR glosses in the prefetch
          // effect below — searching Pexels without meaning often yields empty cards.

          // Open the first real phase. REVIEW already jumped to briefing above.
          // Skip if the learner left while this was still generating.
          const currentPhase = useLessonStore.getState().phase;
          if (currentPhase === 'loading') {
            store.setPhase(getInitialPhase(lesson.tag));
          }
          // Kept in production: the learner-facing wait, to compare real lessons.
          console.info(`[Timing] ✅ Bootstrap total: ${(performance.now() - t0).toFixed(0)}ms → fase '${useLessonStore.getState().phase}'`);

          // Fire secondary AI calls in parallel — each merges into store as it resolves.
          // Skip when the pregen cache already supplied the field.
          const lang = lesson.language;
          const tag = lesson.tag;
          const focus = lesson.grammarFocus;
          const dialogue = hook.dialogue;

          const wantsSpokenChunks =
            tag === 'EXPR' || tag === 'CULT' || tag === 'DIAL' || tag === 'MISS';
          const needsHookEnrichment =
            !hook.dialogueVerbs?.length ||
            (wantsSpokenChunks && !hook.newChunks?.length) ||
            (tag === 'MISS' && !hook.rolePlayConsequences?.length);

          if (needsHookEnrichment) {
            const tEnrich = performance.now();
            enrichHookMetadata({ dialogue, language: lang, tag, level: lesson.level })
              .then((partial) => {
                if (Object.keys(partial).length === 0) return;
                if (partial.newChunks?.length) {
                  partial.newChunks = filterKnownFromNewChunks(partial.newChunks, knownVocabulary);
                }
                useLessonStore.getState().mergeHook(partial);
                devLog(`[Timing] ✅ Hook metadata enriquecido: ${(performance.now() - tEnrich).toFixed(0)}ms`);
              })
              .catch(console.error);
          }

          if (tag === 'PRON' && !hook.phoneticsTip) {
            generatePhoneticsTip({ dialogue, grammarFocus: focus, language: lang })
              .then((phoneticsTip) => {
                if (phoneticsTip) useLessonStore.getState().mergeHook({ phoneticsTip });
              })
              .catch(console.error);
          }

        } else {
          store.setIsLoading(false);
          setHookError(true);
        }
      } catch (err) {
        console.error('[LessonPage] generateHook threw:', err);
        store.setIsLoading(false);
        setHookError(true);
      }
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, store.phase]);

  // Automatic Verb Registration
  useEffect(() => {
    if (!user || !store.hook?.dialogueVerbs || !store.lesson) return;
    
    const language = store.lesson.language;
    const knownSet = new Set(store.knownVocabulary);
    const newVerbsFound = store.hook.dialogueVerbs.filter(
      (v) => !knownSet.has(canonicalVocabKey(v)),
    );

    if (newVerbsFound.length === 0) return;

    // Register each new verb. Fire-and-forget so the store updates at once.
    const registered = Promise.all(newVerbsFound.map((verb) =>
      upsertVocabularyItem(
        user.uid,
        verb.toLowerCase(),
        verb, // placeholder until the in-context gloss below lands
        language,
        undefined,
        'verb'
      ).then(() => true, (err) => {
        console.error(err);
        return false;
      }),
    ));

    // Gloss the verbs with this dialogue as context. Left as placeholders they
    // were later filled by "Completar" in the library with no context, which
    // picks whatever meaning comes first and the wrong photo with it.
    const uid = user.uid;
    const dialogue = store.hook.dialogue;
    void (async () => {
      const batch = await translateWordsBatch(newVerbsFound, language, dialogue, 'initial');
      const saved = await registered;
      await Promise.all(newVerbsFound.map(async (verb, index) => {
        if (!saved[index]) return;
        const translation = pickBatchTranslation(verb, batch, false);
        if (!translation) return;
        await updateVocabTranslation(uid, verb.toLowerCase(), language, translation);
      }));
    })().catch((err) => console.error('[lesson] new verb translations failed:', err));

    // Update store's knownVocabulary so they don't get re-registered and
    // so the UI can use them if needed.
    store.setKnownVocabulary([...store.knownVocabulary, ...newVerbsFound.map(canonicalVocabKey)]);
    store.setDiscoveredVerbs(newVerbsFound);
  }, [user, store.hook, store.lesson]);

  useEffect(() => {
    if (
      store.phase !== 'hook' &&
      store.phase !== 'role-play' &&
      store.phase !== 'vocabulary' &&
      store.phase !== 'mission' &&
      store.phase !== 'loading'
    ) return;
    // A prepared lesson already has everything: nothing to generate or translate.
    if (!store.hook || !store.lesson || store.script) return;
    // Only fire once per lesson regardless of how many times phase/hook change
    if (prefetchFiredRef.current) return;
    prefetchFiredRef.current = true;
    const { hook, lesson } = store;

    const words = hook.newVocabulary;
    const dialogue = hook.dialogue;
    const language = lesson.language;

    const refreshOpenMistakes = async () => {
      if (!user?.uid) return;
      try {
        const mistakes = await getUserMistakes(user.uid, language);
        openMistakesRef.current = mistakes
          .slice()
          .reverse()
          .slice(0, 3)
          .map((m) => ({
            grammarFocus: m.grammarFocus,
            mistakeContext: m.mistakeContext,
          }));
      } catch {
        /* keep previous ref value */
      }
    };

    // Grammar bridge prefetch — fires immediately so it's ready when the
    // user advances from 'hook' to 'grammar'. Only for tags that have a
    // 'grammar' phase in their LESSON_FLOW (GRAM / VERB / CULT).
    // Skipped when the pregen cache already supplied a ready Promise.
    if (TAGS_WITH_GRAMMAR_PHASE.has(lesson.tag)) {
      if (grammarBridgePrefetchRef.current) {
        devLog(`[Timing] Grammar bridge: já vindo do pregen cache (0ms)`);
      } else if (hook.grammarBridge && isCachedBridgeCurrent(hook.grammarBridge, lesson)) {
        grammarBridgePrefetchRef.current = Promise.resolve(hook.grammarBridge);
      } else {
        const tBridge = performance.now();
        devLog(`[Timing] 🚀 Prefetch grammar bridge iniciado`);
        grammarBridgePrefetchRef.current = generateGrammarBridge({
          dialogue,
          grammarFocus: hook.grammarFocus,
          language,
          tag: lesson.tag,
          lessonRole: lesson.lessonRole,
          level: lesson.level,
          curriculumFocus: lesson.grammarFocus,
          lessonId: lesson.id,
        })
          .then((result) => {
            devLog(`[Timing] ✅ Prefetch grammar bridge terminou: ${(performance.now() - tBridge).toFixed(0)}ms`);
            return result;
          })
          .catch((err) => {
            console.error('[Prefetch] grammar bridge error:', err);
            return null;
          });
      }

      // Exercises prefetch chained after Grammar Bridge to avoid concurrency 429
      if (exercisesPrefetchRef.current) {
        devLog(`[Timing] Exercícios: já no prefetch ref (status=${store.exercisesPrefetchStatus})`);
      } else {
        devLog(`[Timing] 🚀 Prefetch exercícios encadeado após o Grammar Bridge`);
        exercisesPrefetchRef.current = trackExercisesPrefetch(
          grammarBridgePrefetchRef.current!.then(async (bridge) => {
            // Wait 500ms cooling period to avoid rapid subsequent requests
            await new Promise((resolve) => setTimeout(resolve, 500));
            await refreshOpenMistakes();
            const tEx = performance.now();
            devLog(`[Timing] 🚀 Prefetch exercícios Gemini iniciado`);
            const result = await generatePracticeExercises({
              dialogue,
              newVocabulary: words,
              verbWord: hook.verbWord ?? '',
              grammarFocus: lesson.grammarFocus,
              theme: lesson.theme,
              uiTitle: lesson.uiTitle,
              tag: lesson.tag,
              lessonRole: lesson.lessonRole,
              language,
              level: lesson.level,
              knownVocabulary: store.knownVocabulary,
              masteredVocabulary: store.masteredVocabulary,
              previousTopics: getPreviousTopics(language, lesson.id),
              lessonId: lesson.id,
              grammarBridge: bridge ?? hook.grammarBridge ?? null,
              openMistakes: openMistakesRef.current,
            });
            const chosen = preferRicherExerciseSet(result, exercisesFallbackRef.current);
            devLog(
              `[Timing] ✅ Prefetch exercícios Gemini terminou: ${(performance.now() - tEx).toFixed(0)}ms (${chosen?.length ?? 0} exercícios)`,
            );
            return chosen;
          }),
        );
      }
    } else {
      // No grammar bridge, run exercises prefetch immediately
      if (exercisesPrefetchRef.current) {
        devLog(`[Timing] Exercícios: já no prefetch ref (status=${store.exercisesPrefetchStatus})`);
      } else {
        const tEx = performance.now();
        devLog(`[Timing] 🚀 Prefetch exercícios Gemini iniciado`);
        exercisesPrefetchRef.current = trackExercisesPrefetch(
          refreshOpenMistakes().then(() =>
            generatePracticeExercises({
              dialogue,
              newVocabulary: words,
              verbWord: hook.verbWord ?? '',
              grammarFocus: lesson.grammarFocus,
              theme: lesson.theme,
              uiTitle: lesson.uiTitle,
              tag: lesson.tag,
              lessonRole: lesson.lessonRole,
              language,
              level: lesson.level,
              knownVocabulary: store.knownVocabulary,
              masteredVocabulary: store.masteredVocabulary,
              previousTopics: getPreviousTopics(language, lesson.id),
              lessonId: lesson.id,
              openMistakes: openMistakesRef.current,
            }),
          ).then((result) => {
            const chosen = preferRicherExerciseSet(result, exercisesFallbackRef.current);
            devLog(
              `[Timing] ✅ Prefetch exercícios Gemini terminou: ${(performance.now() - tEx).toFixed(0)}ms (${chosen?.length ?? 0} exercícios)`,
            );
            return chosen;
          }),
        );
      }
    }

    const lessonItems = [...new Set(
      [
        ...words,
        ...(hook.newChunks?.map((chunk) => chunk.phrase) ?? []),
      ]
        .map((item) => sanitizeVocabularyToken(item))
        .filter((item) => item.length > 0),
    )];

    const rememberTranslation = (
      word: string,
      translation: string | undefined,
      allowCopy: boolean,
      tooltip?: { translation: string; explanation?: string; example?: string },
    ): boolean => {
      const value = translation?.trim();
      if (!value) return false;
      if (isFrenchElisionCopy(word, value)) return false;
      if (!allowCopy && isUntranslatedCopy(word, value)) return false;
      const key = sanitizeVocabularyToken(word) || word.trim();
      store.setVocabTranslation(key, value);
      store.cacheWordTooltip(tooltipCacheKey(key, language, false), {
        translation: value,
        explanation: tooltip?.explanation ?? '',
        example: tooltip?.example ?? '',
      });
      return true;
    };

    if (hook.vocabTranslations) {
      for (const [word, result] of Object.entries(hook.vocabTranslations)) {
        rememberTranslation(word, result?.translation, false, result);
      }
    }
    hook.newChunks?.forEach((chunk) => {
      rememberTranslation(chunk.phrase, chunk.translation, false);
    });

    const missingTranslations = (targets: string[]) => {
      const stored = useLessonStore.getState().vocabTranslations;
      return targets.filter((target) => !lookupStoredTranslation(stored, target));
    };

    const dialogueTranslationTargets = collectDialogueTranslationTargets(
      dialogue,
      hook.newChunks,
    );
    const tTrans = performance.now();
    const startVocabImages = () => {
      if (vocabImagesFiredRef.current) return;
      vocabImagesFiredRef.current = true;
      const tImages = performance.now();
      prefetchVocabImages({
        hook,
        lesson,
        setVocabImage: store.setVocabImage,
        translations: useLessonStore.getState().vocabTranslations,
      })
        .then(() => {
          devLog(`[Timing] ✅ Prefetch imagens terminou: ${(performance.now() - tImages).toFixed(0)}ms`);
        })
        .catch((err) => console.error('[Prefetch] vocab images error:', err));
    };

    trackVocabTranslationFill((async () => {
      // Priority: the 2 Vocabulário Novo cards (and chunks) before the full dialogue
      // token list — a huge firstWave used to block or fail the screen the learner sees.
      const applyBatch = (
        targets: string[],
        batch: { word: string; translation: string }[] | null,
        allowCopy: boolean,
      ) => {
        for (const word of targets) {
          rememberTranslation(word, pickBatchTranslation(word, batch, allowCopy), allowCopy);
        }
      };

      try {
        // The dialogue decides the meaning. The bank's gloss is shared by every
        // lesson that uses the word (often another meaning: "décrocher" is
        // "atender o telefone" in one dialogue and "conseguir" in another),
        // so it is only a fallback when the in-context batch fails.
        let unresolvedLesson = missingTranslations(lessonItems);
        if (unresolvedLesson.length > 0) {
          const batch = await translateWordsBatch(unresolvedLesson, language, dialogue, 'initial');
          applyBatch(unresolvedLesson, batch, false);
        }

        for (const word of missingTranslations(lessonItems)) {
          const cached = await getCachedImage(vocabImageBankKey(word, language));
          rememberTranslation(word, cached?.translation, false);
        }

        unresolvedLesson = missingTranslations(lessonItems);
        if (unresolvedLesson.length > 0) {
          const strictBatch = await translateWordsBatch(unresolvedLesson, language, dialogue, 'strict');
          applyBatch(unresolvedLesson, strictBatch, true);
        }

        unresolvedLesson = missingTranslations(lessonItems);
        for (const word of unresolvedLesson) {
          const result = await translateWord(word, dialogue, language);
          rememberTranslation(word, result?.translation, true);
        }
      } finally {
        // Always start images after the priority gloss attempt (even on failure).
        startVocabImages();
      }

      const dialogueOnly = missingTranslations(dialogueTranslationTargets);
      if (dialogueOnly.length > 0) {
        const batch = await translateWordsBatch(dialogueOnly, language, dialogue, 'initial');
        applyBatch(dialogueOnly, batch, false);
      }

      const unresolvedDialogue = missingTranslations(dialogueTranslationTargets);
      if (unresolvedDialogue.length > 0) {
        const strictBatch = await translateWordsBatch(unresolvedDialogue, language, dialogue, 'strict');
        applyBatch(unresolvedDialogue, strictBatch, true);
      }

      const stored = useLessonStore.getState().vocabTranslations;
      const chunks = useLessonStore.getState().hook?.newChunks;
      if (chunks?.length) {
        let changed = false;
        const nextChunks = chunks.map((chunk) => {
          const translation = lookupStoredTranslation(stored, chunk.phrase);
          if (!translation || translation === chunk.translation) return chunk;
          changed = true;
          return { ...chunk, translation };
        });
        if (changed) useLessonStore.getState().mergeHook({ newChunks: nextChunks });
      }

      await Promise.all(lessonItems.map(async (word) => {
        const translation = lookupStoredTranslation(useLessonStore.getState().vocabTranslations, word);
        if (!translation || isUntranslatedCopy(word, translation)) return;
        const cacheKey = vocabImageBankKey(word, language);
        const cached = await getCachedImage(cacheKey);
        if (cached?.translation && !isUntranslatedCopy(word, cached.translation)) return;
        await upsertImageCacheTranslation(cacheKey, translation, language);
      }));

      devLog(
        `[Timing] Traduções sincronizadas: ${(performance.now() - tTrans).toFixed(0)}ms (${lessonItems.length} itens da lição)`,
      );
    })().catch((err) => {
      console.error('[Prefetch] vocabulary translations error:', err);
      startVocabImages();
    }));
    devLog(
      `[Timing] Traduções sincronizadas iniciadas (${lessonItems.length} palavras/expressões)`,
    );
  // store.hook added so prefetch starts as soon as the hook arrives during loading
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.phase, store.hook]);


  useEffect(() => {
    if (store.phase === 'idle') {
      prefetchFiredRef.current = false;
      pregenFiredRef.current = false;
      vocabImagesFiredRef.current = false;
    }
  }, [store.phase]);

  // Pre-generate the NEXT lesson's full payload (hook + bridge + exercises)
  // Fire-and-forget pregen for the *next* lesson while the learner is busy in
  // practice (normal lessons) or production (REVIEW challenges).
  useEffect(() => {
    // In a prepared lesson, wait until the learner is past the opening screen.
    const scriptedUnderway = store.phase === 'scripted' && store.scriptStage >= 1;
    if (store.phase !== 'practice' && store.phase !== 'production' && !scriptedUnderway) return;
    if (pregenFiredRef.current) return;
    if (!user || !store.lesson || !profile) return;
    if (!isAggressivePregenEnabled()) {
      devLog('[Timing] Pregen próxima lição ignorado (dev/preview mode).');
      return;
    }

    pregenFiredRef.current = true;

    const nextLessonId = getNextLessonId(store.lesson.language, store.lesson.id);
    if (!nextLessonId) return;
    const nextLesson = getLessonById(nextLessonId);
    if (!nextLesson) return;

    // The words taught in THIS lesson only reach Firestore when it is completed,
    // so they must be appended by hand or the next lesson can present them again.
    const learnedThisLesson = [
      ...(store.hook?.newVocabulary ?? []),
      ...(store.hook?.newChunks?.map((chunk) => chunk.phrase) ?? []),
    ].map(canonicalVocabKey);
    const knownVocabulary = [...new Set([...store.knownVocabulary, ...learnedThisLesson])];

    devLog(`[Timing] 🔮 Pregen próxima lição disparado (background): ${nextLessonId}`);
    const language = nextLesson.language;
    void (async () => {
      const review =
        nextLesson.tag === 'REVIEW'
          ? {
              mistakes: toReviewMistakes(await getUserMistakes(user.uid, language).catch(() => [])),
              skippedLessonIds: profile.catchUpLessons ?? [],
            }
          : undefined;
      await pregenerateNextLesson(
        user.uid,
        nextLesson,
        profile.interests ?? [],
        knownVocabulary,
        store.masteredVocabulary,
        { profession: profile.profession, goal: profile.languageGoals },
        review,
      );
    })().catch(console.error);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.phase, store.scriptStage]);

  useEffect(() => {
    if (store.phase === 'complete') {
      router.prefetch('/');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.phase]);

  return { hookError, setHookError };
}
