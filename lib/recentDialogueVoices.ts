/**
 * Remembers the voices of the last lesson dialogues (in localStorage) so the
 * next dialogue can skip them: the same voice never plays in two lessons in
 * a row.
 */

const STORAGE_KEY = 'verbalize:recent-dialogue-voices';
/** Two dialogues × two speakers. */
const MAX_RECENT = 4;

export function getRecentDialogueVoices(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export function rememberDialogueVoices(voiceNames: string[]): void {
  if (typeof window === 'undefined' || voiceNames.length === 0) return;
  const recent = [...voiceNames, ...getRecentDialogueVoices().filter((v) => !voiceNames.includes(v))];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(recent.slice(0, MAX_RECENT)));
  } catch {
    /* storage full or blocked: variety still comes from the random pick */
  }
}
