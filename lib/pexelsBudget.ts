/**
 * Keeps the app inside the free Pexels plan: 200 searches per hour and
 * 20,000 per month.
 *
 * - Hour: Pexels sends no header for it, so we count our own searches over
 *   the last hour. "Extra" searches (grammar example photos) stop well before
 *   the limit, so vocabulary cards and lesson covers keep their room.
 * - Month: Pexels reports what is left (X-Ratelimit-Remaining, monthly) on each
 *   successful answer; extra searches stop when 10% of the month is left.
 * - After a 429 every search waits 15 minutes.
 *
 * The count lives in the server's memory, so on a serverless host each
 * instance counts on its own; the margins below leave room for that.
 */

export type PexelsPriority = 'essential' | 'extra';

const HOUR_MS = 60 * 60 * 1000;
/** Pexels free plan: searches per hour. */
export const PEXELS_HOURLY_LIMIT = 200;
/** Extra searches stop at this many in the last hour. */
export const EXTRA_HOURLY_CAP = 100;
/** Essential searches stop at this many in the last hour. */
export const ESSENTIAL_HOURLY_CAP = 180;
/** Extra searches stop when fewer than this many are left in the month. */
export const EXTRA_MONTHLY_RESERVE = 2000;
/** How long every search pauses after Pexels answers 429. */
const RATE_LIMITED_PAUSE_MS = 15 * 60 * 1000;

type BudgetState = {
  /** Epoch ms of each search made in the last hour. */
  recent: number[];
  monthlyRemaining: number | null;
  /** Epoch ms when the month rolls over (Pexels X-Ratelimit-Reset). */
  monthlyResetAt: number | null;
  /** Epoch ms until which every search is off (after a 429). */
  blockedUntil: number;
};

const state: BudgetState = {
  recent: [],
  monthlyRemaining: null,
  monthlyResetAt: null,
  blockedUntil: 0,
};

function pruneRecent(now: number): void {
  const cutoff = now - HOUR_MS;
  while (state.recent.length > 0 && state.recent[0] <= cutoff) state.recent.shift();
}

/** Searches this server made in the last hour. */
export function pexelsSearchesLastHour(now = Date.now()): number {
  pruneRecent(now);
  return state.recent.length;
}

export function pexelsBudgetAllows(priority: PexelsPriority, now = Date.now()): boolean {
  if (state.blockedUntil > now) return false;

  if (state.monthlyResetAt !== null && state.monthlyResetAt <= now) {
    state.monthlyRemaining = null;
    state.monthlyResetAt = null;
  }
  if (state.monthlyRemaining !== null) {
    if (state.monthlyRemaining <= 0) return false;
    if (priority === 'extra' && state.monthlyRemaining < EXTRA_MONTHLY_RESERVE) return false;
  }

  const lastHour = pexelsSearchesLastHour(now);
  return lastHour < (priority === 'extra' ? EXTRA_HOURLY_CAP : ESSENTIAL_HOURLY_CAP);
}

/** Call right before each request to Pexels. */
export function recordPexelsSearch(now = Date.now()): void {
  pruneRecent(now);
  state.recent.push(now);
}

export function recordPexelsHeaders(headers: Headers): void {
  const raw = headers.get('x-ratelimit-remaining');
  const remaining = Number(raw);
  if (raw !== null && Number.isFinite(remaining)) state.monthlyRemaining = remaining;
  const reset = Number(headers.get('x-ratelimit-reset'));
  if (Number.isFinite(reset) && reset > 0) {
    // UNIX timestamp in seconds.
    state.monthlyResetAt = reset < 1e12 ? reset * 1000 : reset;
  }
}

export function recordPexelsRateLimited(now = Date.now()): void {
  state.blockedUntil = now + RATE_LIMITED_PAUSE_MS;
}

/** Test helper. */
export function resetPexelsBudgetForTests(): void {
  state.recent = [];
  state.monthlyRemaining = null;
  state.monthlyResetAt = null;
  state.blockedUntil = 0;
}
