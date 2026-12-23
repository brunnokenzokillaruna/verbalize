'use server';

import { after } from 'next/server';
import { z } from 'zod';
import { isSignedIn } from '@/lib/firebaseAdmin';
import {
  checkLessonIfNeeded,
  loadLessonScript,
  saveLessonEvidence,
} from '@/lib/lessonScripts/store';
import type { LoadedLessonScript, ScriptItemSignal } from '@/lib/lessonScripts/schema';

/** The prepared lesson, or null when this lesson is still generated live. */
export async function getLessonScript(lessonId: string): Promise<LoadedLessonScript | null> {
  return loadLessonScript(String(lessonId));
}

const base = z.object({
  idToken: z.string().max(4096),
  lessonId: z.string().max(40),
  version: z.number().int().min(1),
});

const finishedSchema = base.extend({
  signals: z
    .array(
      z.object({
        itemId: z.string().max(20),
        firstTry: z.boolean(),
        refusedAnswer: z.string().max(200).optional(),
      }),
    )
    .max(40),
});

/** A learner finished a prepared lesson: keep the signals and, while it is in test, check it in the background. */
export async function reportLessonFinished(input: {
  idToken: string;
  lessonId: string;
  version: number;
  signals: ScriptItemSignal[];
}): Promise<void> {
  const parsed = finishedSchema.safeParse(input);
  if (!parsed.success) return;
  const { idToken, lessonId, version, signals } = parsed.data;
  if (!(await isSignedIn(idToken))) return;
  if (await saveLessonEvidence(lessonId, version, { signals })) {
    after(() => checkLessonIfNeeded(lessonId));
  }
}

const reportSchema = base.extend({
  stage: z.string().max(40),
  note: z.string().trim().min(3).max(400),
});

/** "Achei um erro": saves the learner's words and puts the lesson back to the test. */
export async function reportLessonError(input: {
  idToken: string;
  lessonId: string;
  version: number;
  stage: string;
  note: string;
}): Promise<{ saved: boolean }> {
  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) return { saved: false };
  const { idToken, lessonId, version, stage, note } = parsed.data;
  try {
    if (!(await isSignedIn(idToken))) return { saved: false };
    const saved = await saveLessonEvidence(lessonId, version, { report: `[${stage}] ${note}` });
    if (saved) after(() => checkLessonIfNeeded(lessonId));
    return { saved };
  } catch (err) {
    console.error('[reportLessonError] failed:', err);
    return { saved: false };
  }
}
