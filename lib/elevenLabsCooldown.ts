/**
 * Pauses ElevenLabs after an error that the next call would hit too, so the
 * dialogue goes straight to the Google voices instead of waiting line by line.
 *
 * State lives per server process, like the other TTS limiters.
 */

/** Out of credits, key refused or voice gone: only a new billing cycle or a config change fixes it. */
const BLOCKED_COOLDOWN_MS = 60 * 60_000;
/** Slow API: give it a short break. */
const TIMEOUT_COOLDOWN_MS = 60_000;

let cooldownUntil = 0;

/**
 * True when the free credits ran out or the account can't make this call.
 * ElevenLabs reports exhausted credits as 401 `quota_exceeded` or 402
 * `insufficient_credits`, and the daily cap as 429 `daily_generation_limit_reached`.
 * 404 is a retired voice: every default voice in lib/dialogueVoices expires on
 * 2026-12-31 (https://elevenlabs.io/docs/overview/capabilities/voices).
 */
export function isElevenLabsBlockedError(status: number, body: string): boolean {
  if ([401, 402, 403, 404].includes(status)) return true;
  return /quota_exceeded|insufficient_credits|daily_generation_limit_reached/i.test(body);
}

export function isElevenLabsInCooldown(now = Date.now()): boolean {
  return now < cooldownUntil;
}

export function markElevenLabsUnavailable(reason: 'blocked' | 'timeout', now = Date.now()): void {
  const duration = reason === 'blocked' ? BLOCKED_COOLDOWN_MS : TIMEOUT_COOLDOWN_MS;
  cooldownUntil = Math.max(cooldownUntil, now + duration);
  console.warn(
    `[ElevenLabs] ${reason === 'blocked' ? 'Out of credits or access refused' : 'Timed out'} — using Google voices for ${Math.round(duration / 60_000)} min.`,
  );
}

export function resetElevenLabsCooldown(): void {
  cooldownUntil = 0;
}
