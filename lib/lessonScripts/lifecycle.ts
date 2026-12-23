import type { LessonScriptStatus } from './schema';

/** Clean checks in a row before a lesson is stable and the checks stop. */
export const CLEAN_CHECKS_TO_STABLE = 3;
/** One check at a time per lesson; an abandoned one is retried after this. */
export const CHECK_LOCK_MS = 5 * 60 * 1000;

export interface ScriptHealth {
  status: LessonScriptStatus;
  cleanChecks: number;
}

export type CheckOutcome = 'clean' | 'corrected';

export function healthAfterCheck(health: ScriptHealth, outcome: CheckOutcome): ScriptHealth {
  if (outcome === 'corrected') return { status: 'testing', cleanChecks: 0 };
  const cleanChecks = health.cleanChecks + 1;
  return { cleanChecks, status: cleanChecks >= CLEAN_CHECKS_TO_STABLE ? 'stable' : 'testing' };
}

/** A learner's report always puts the lesson back to the test. */
export function healthAfterReport(): ScriptHealth {
  return { status: 'testing', cleanChecks: 0 };
}
