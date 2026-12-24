import { FieldValue, type DocumentReference } from 'firebase-admin/firestore';
import { getAdminDb } from '@/lib/firebaseAdmin';
import { getSeedLessonScript } from './index';
import { parseLessonScript } from './check';
import { CHECK_LOCK_MS, healthAfterCheck, healthAfterReport } from './lifecycle';
import { withBundledTucaLines } from './tucaLines';
import { mergeSignals, verifyLessonScript, type ScriptEvidence } from './verify';
import type {
  LessonScript,
  LessonScriptStatus,
  LoadedLessonScript,
  ScriptItemSignal,
} from './schema';

/**
 * Prepared lessons in Firestore. Only the server writes here (service account);
 * firestore.rules gives learners no access to these documents.
 *
 *   lesson_scripts/{lessonId}              the live version, its health and the learners' signals
 *   lesson_scripts/{lessonId}/versions/{n} every version ever served, to undo a bad correction
 */
interface ScriptDocument {
  script: LessonScript;
  /** The bundled lesson that `script` came from. Not there before the first correction made since this field exists. */
  seed?: LessonScript;
  version: number;
  status: LessonScriptStatus;
  cleanChecks: number;
  evidence: ScriptEvidence;
  /** Epoch ms while a check runs, else 0. */
  checkingSince: number;
}

const COLLECTION = 'lesson_scripts';
const MAX_KEPT = 20;
const CACHE_MS = 5 * 60 * 1000;
const cache = new Map<string, { at: number; value: LoadedLessonScript }>();

const emptyEvidence = (): ScriptEvidence => ({ items: {}, refusedAnswers: [], reports: [] });

function refOf(lessonId: string): DocumentReference | null {
  return getAdminDb()?.collection(COLLECTION).doc(lessonId) ?? null;
}

/** The stored lesson, with the lines Tuca says in the bundled one now. */
async function refreshTucaLines(
  ref: DocumentReference,
  data: ScriptDocument,
  bundled: LessonScript,
): Promise<LessonScript> {
  const base =
    data.seed ??
    (data.version === 1
      ? data.script
      : ((await ref.collection('versions').doc('1').get()).data()?.script as LessonScript | undefined));
  return base ? withBundledTucaLines(data.script, base, bundled) : data.script;
}

export async function loadLessonScript(lessonId: string): Promise<LoadedLessonScript | null> {
  const seed = getSeedLessonScript(lessonId);
  if (!seed) return null;

  const hit = cache.get(lessonId);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.value;

  const ref = refOf(lessonId);
  const fromSeed: LoadedLessonScript = {
    script: seed,
    version: 1,
    status: 'testing',
    canReport: !!ref,
  };
  if (!ref) return fromSeed;

  try {
    const data = (await ref.get()).data() as ScriptDocument | undefined;
    const script = data ? parseLessonScript(await refreshTucaLines(ref, data, seed)) : null;
    const value: LoadedLessonScript =
      data && script
        ? // Copies stored before `verbs` existed do not have it; the bundled lesson does.
          { script: { ...script, verbs: seed.verbs }, version: data.version, status: data.status, canReport: true }
        : fromSeed;
    cache.set(lessonId, { at: Date.now(), value });
    return value;
  } catch (err) {
    console.error('[lessonScripts] could not read the database, using the bundled lesson:', err);
    return { ...fromSeed, canReport: false };
  }
}

/** First write of a lesson: the bundled version becomes version 1 in the database. */
async function ensureDocument(ref: DocumentReference, lessonId: string): Promise<boolean> {
  const seed = getSeedLessonScript(lessonId);
  if (!seed) return false;
  await ref.firestore.runTransaction(async (tx) => {
    if ((await tx.get(ref)).exists) return;
    const doc: ScriptDocument = {
      script: seed,
      version: 1,
      status: 'testing',
      cleanChecks: 0,
      evidence: emptyEvidence(),
      checkingSince: 0,
    };
    tx.set(ref, { ...doc, updatedAt: FieldValue.serverTimestamp() });
    tx.set(ref.collection('versions').doc('1'), {
      script: seed,
      corrections: [],
      createdAt: FieldValue.serverTimestamp(),
    });
  });
  return true;
}

type Input = { signals?: ScriptItemSignal[]; report?: string };

/** Saves what a learner did or reported. Returns false when nothing could be saved. */
export async function saveLessonEvidence(
  lessonId: string,
  version: number,
  input: Input,
): Promise<boolean> {
  const ref = refOf(lessonId);
  if (!ref || !(await ensureDocument(ref, lessonId))) return false;

  await ref.firestore.runTransaction(async (tx) => {
    const data = (await tx.get(ref)).data() as ScriptDocument;
    // Answers given on an older version say nothing about this one; a report still does.
    const signals =
      data.version === version && data.status === 'testing' ? (input.signals ?? []) : [];
    if (signals.length === 0 && !input.report) return;
    const refused = signals.flatMap((s) =>
      s.refusedAnswer ? [{ itemId: s.itemId, answer: s.refusedAnswer }] : [],
    );
    const evidence: ScriptEvidence = {
      items: mergeSignals(data.evidence.items, signals),
      refusedAnswers: [...data.evidence.refusedAnswers, ...refused].slice(-MAX_KEPT),
      reports: [...data.evidence.reports, ...(input.report ? [input.report] : [])].slice(-MAX_KEPT),
    };
    tx.update(ref, {
      evidence,
      ...(input.report ? healthAfterReport() : {}),
      updatedAt: FieldValue.serverTimestamp(),
    });
  });
  return true;
}

/** Checks a lesson that is still being tested. Safe to call often: one check runs at a time. */
export async function checkLessonIfNeeded(lessonId: string): Promise<void> {
  const ref = refOf(lessonId);
  const seed = getSeedLessonScript(lessonId);
  if (!ref || !seed) return;

  const started = Date.now();
  const current = await ref.firestore.runTransaction(async (tx) => {
    const data = (await tx.get(ref)).data() as ScriptDocument | undefined;
    if (!data || data.status === 'stable' || started - data.checkingSince < CHECK_LOCK_MS)
      return null;
    tx.update(ref, { checkingSince: started });
    return data;
  });
  if (!current) return;

  try {
    const script = await refreshTucaLines(ref, current, seed);
    const result = await verifyLessonScript(script, current.evidence);
    await ref.firestore.runTransaction(async (tx) => {
      const data = (await tx.get(ref)).data() as ScriptDocument;
      if (data.checkingSince !== started || data.version !== current.version) return;
      const newReport = data.evidence.reports.length !== current.evidence.reports.length;
      const base = { checkingSince: 0, updatedAt: FieldValue.serverTimestamp() };

      if (result.outcome === 'clean') {
        // Reported while the check ran: the next check has to read that report first.
        const health = newReport ? healthAfterReport() : healthAfterCheck(data, 'clean');
        tx.update(ref, { ...base, ...health });
        return;
      }
      const version = data.version + 1;
      tx.update(ref, {
        ...base,
        ...healthAfterCheck(data, 'corrected'),
        script: result.script,
        seed,
        version,
        evidence: { ...emptyEvidence(), reports: newReport ? data.evidence.reports.slice(-1) : [] },
      });
      tx.set(ref.collection('versions').doc(String(version)), {
        script: result.script,
        corrections: result.corrections,
        createdAt: FieldValue.serverTimestamp(),
      });
    });
    cache.delete(lessonId);
  } catch (err) {
    console.error(`[lessonScripts] check of ${lessonId} failed:`, err);
    await ref.update({ checkingSince: 0 }).catch(() => {});
  }
}
