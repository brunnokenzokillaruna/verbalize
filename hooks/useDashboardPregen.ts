import { useEffect, useRef } from 'react';
import { devLog } from '@/lib/devLog';
import { DASHBOARD_PREGEN_ENABLED, isAggressivePregenEnabled } from '@/lib/geminiDevGuard';
import {
  isPregenPracticePayloadComplete,
  isPregenSchemaCurrent,
} from '@/lib/practiceExercises/constants';
import { pregenerateNextLesson } from '@/app/actions/pregenerateNextLesson';
import { toReviewMistakes } from '@/lib/curriculum/checkpointAssessment';
import { getPregeneratedLesson, getUserMistakes, getUserVocabulary } from '@/services/firestore';
import { canonicalVocabKey } from '@/lib/vocabCanonical';
import type { LessonDefinition, UserDocument } from '@/types';
import type { User } from 'firebase/auth';

const PREGEN_GENERATING_TIMEOUT_MS = 5 * 60 * 1000;

function pregenCreatedAtMs(createdAt: { toMillis?: () => number; seconds?: number } | null | undefined): number {
  if (!createdAt) return 0;
  if (typeof createdAt.toMillis === 'function') return createdAt.toMillis();
  return (createdAt.seconds ?? 0) * 1000;
}

export function useDashboardPregen(
  user: User | null,
  profile: UserDocument | null,
  activeLesson: LessonDefinition | undefined,
) {
  const firedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!user || !profile || !activeLesson) return;
    if (!DASHBOARD_PREGEN_ENABLED) return;
    if (!isAggressivePregenEnabled()) {
      devLog('[Dashboard Pregen] Skipped — aggressive pregen disabled (dev/preview mode).');
      return;
    }

    const lessonId = activeLesson.id;
    const dedupKey = `${user.uid}_${lessonId}`;
    if (firedRef.current === dedupKey) return;
    firedRef.current = dedupKey;

    const language = profile.currentTargetLanguage;

    (async () => {
      try {
        let cached = null;
        try {
          cached = await getPregeneratedLesson(user.uid, lessonId);
        } catch {
          devLog(`[Dashboard Pregen] Cache status check failed or document not found (treating as MISS).`);
        }

        const isTimedOut = (createdAt: { toMillis?: () => number; seconds?: number } | null | undefined) => {
          if (!createdAt) return true;
          return Date.now() - pregenCreatedAtMs(createdAt) > PREGEN_GENERATING_TIMEOUT_MS;
        };

        const isStaleReady =
          cached?.status === 'ready' && !isPregenSchemaCurrent(cached.schemaVersion);
        const isIncompleteReady =
          cached?.status === 'ready' &&
          isPregenSchemaCurrent(cached.schemaVersion) &&
          !isPregenPracticePayloadComplete(cached);

        if (
          !cached ||
          cached.status === 'failed' ||
          isStaleReady ||
          isIncompleteReady ||
          (cached.status === 'generating' && isTimedOut(cached.createdAt))
        ) {
          if (isIncompleteReady && cached) {
            devLog(
              `[Dashboard Pregen] 🔄 Active lesson ${lessonId} cache missing AI exercises (${cached.exercises?.length ?? 0}) — regenerating...`,
            );
          } else if (isStaleReady && cached) {
            devLog(
              `[Dashboard Pregen] 🔄 Active lesson ${lessonId} cache STALE (schema ${cached.schemaVersion ?? 'none'}) — regenerating...`,
            );
          } else {
            devLog(`[Dashboard Pregen] 🔮 Active lesson ${lessonId} is a cache MISS. Pregenerating in background...`);
          }
          const userVocabulary = await getUserVocabulary(user.uid, language);
          const knownVocabulary = userVocabulary.map((v) => canonicalVocabKey(v.word));
          const masteredVocabulary = userVocabulary
            .filter((v) => (v.srsLevel ?? 0) >= 4)
            .map((v) => canonicalVocabKey(v.word));
          const ok = await pregenerateNextLesson(
            user.uid,
            activeLesson,
            profile.interests ?? [],
            knownVocabulary,
            masteredVocabulary,
            { profession: profile.profession, goal: profile.languageGoals },
            activeLesson.tag === 'REVIEW'
              ? {
                  mistakes: toReviewMistakes(await getUserMistakes(user.uid, language)),
                  skippedLessonIds: profile.catchUpLessons ?? [],
                }
              : undefined,
          );
          if (ok) {
            devLog(`[Dashboard Pregen] ✅ Active lesson ${lessonId} pregeneration complete.`);
          } else {
            console.warn(`[Dashboard Pregen] ⚠️ Active lesson ${lessonId} pregeneration failed.`);
          }
        } else if (cached.status === 'generating') {
          devLog(`[Dashboard Pregen] ⏳ Active lesson ${lessonId} is already generating in background (HIT).`);
        } else {
          devLog(`[Dashboard Pregen] ✅ Active lesson ${lessonId} is already cached (HIT).`);
        }
      } catch (err) {
        console.error('[Dashboard Pregen] Error pregenerating active lesson:', err);
      }
    })();
  }, [user?.uid, activeLesson?.id, profile?.currentTargetLanguage]);
}
