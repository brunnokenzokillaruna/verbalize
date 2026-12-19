/**
 * Deterministic voice choice per dialogue: the same dialogue always gets the
 * same voices (so per-line TTS caches keep hitting), while different
 * lessons spread across the whole voice pool.
 */

function hashString(text: string): number {
  // FNV-1a, 32-bit.
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function pickDialogueVoice<T>(pool: readonly T[], dialogueSeed: string, salt: string): T {
  if (pool.length === 0) throw new Error('pickDialogueVoice: empty pool');
  const index = hashString(`${salt}|${dialogueSeed.trim().toLowerCase()}`) % pool.length;
  return pool[index]!;
}
