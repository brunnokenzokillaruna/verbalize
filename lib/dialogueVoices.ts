/**
 * Voice catalog for lesson dialogues.
 *
 * Each provider offers 6 female + 6 male voices per language. Voice slot i
 * of a gender shares portrait i of that gender (6 female + 6 male portraits
 * in public/images/dialogue-voices), so every provider shows the same faces.
 * Voice names are unique across the whole catalog.
 *
 * Google Cloud TTS (Chirp 3: HD) and Gemini TTS share the same timbres, so
 * Gemini reuses the Google list. French Google voices come in two accents
 * (fr-FR and fr-CA): one accent is picked per dialogue.
 */

import type { SpeakerGender } from '@/lib/speakerGender';
import type { SupportedLanguage } from '@/types';

export type DialogueVoiceProvider = 'google' | 'elevenlabs';

/** Portrait files, by gender; voice slot i uses portrait i. */
const PORTRAITS: Record<SpeakerGender, readonly string[]> = {
  female: ['Aoede', 'Kore', 'Leda', 'Zephyr', 'Alice', 'Sarah'],
  male: ['Puck', 'Charon', 'Fenrir', 'Orus', 'Charlie', 'George'],
};

/** Chirp 3: HD / Gemini TTS timbre names. */
export const GOOGLE_DIALOGUE_VOICES: Record<
  SupportedLanguage,
  Record<SpeakerGender, readonly string[]>
> = {
  fr: {
    female: ['Aoede', 'Kore', 'Leda', 'Zephyr', 'Despina', 'Callirrhoe'],
    male: ['Puck', 'Charon', 'Fenrir', 'Orus', 'Iapetus', 'Achird'],
  },
  en: {
    female: ['Achernar', 'Autonoe', 'Erinome', 'Gacrux', 'Sulafat', 'Vindemiatrix'],
    male: ['Algieba', 'Alnilam', 'Enceladus', 'Sadaltager', 'Schedar', 'Umbriel'],
  },
};

/** Google locales per language; French alternates France / Québec. */
export const GOOGLE_DIALOGUE_LOCALES: Record<SupportedLanguage, readonly string[]> = {
  fr: ['fr-FR', 'fr-CA'],
  en: ['en-US'],
};

export interface ElevenLabsDialogueVoice {
  id: string;
  name: string;
}

/**
 * ElevenLabs default voices (the only ones the free plan can use through
 * the API). The free plan has 6 female default voices, so both languages
 * share them; male voices differ per language.
 */
const ELEVENLABS_FEMALE: readonly ElevenLabsDialogueVoice[] = [
  { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Sarah' },
  { id: 'FGY2WhTYpPnrIDTdsKH5', name: 'Laura' },
  { id: 'Xb7hH8MSUJpSbSDYk0k2', name: 'Alice' },
  { id: 'XrExE9yKIg1WjnnlVkGX', name: 'Matilda' },
  { id: 'cgSgspJ2msm6clMCkdW9', name: 'Jessica' },
  { id: 'pFZP5JQG7iQjIQuC4Bku', name: 'Lily' },
];

export const ELEVENLABS_DIALOGUE_VOICES: Record<
  SupportedLanguage,
  Record<SpeakerGender, readonly ElevenLabsDialogueVoice[]>
> = {
  fr: {
    female: ELEVENLABS_FEMALE,
    male: [
      { id: 'IKne3meq5aSn9XLyUdCD', name: 'Charlie' },
      { id: 'JBFqnCBsd6RMkjVDRZzb', name: 'George' },
      { id: 'N2lVS1w4EtoT3dr4eOWO', name: 'Callum' },
      { id: 'TX3LPaxmHKxFdv7VOQHJ', name: 'Liam' },
      { id: 'bIHbv24MWmeRgasZH58o', name: 'Will' },
      { id: 'cjVigY5qzO86Huf0OWal', name: 'Eric' },
    ],
  },
  en: {
    female: ELEVENLABS_FEMALE,
    male: [
      { id: 'CwhRBWXzGAHq8TQ4Fs17', name: 'Roger' },
      { id: 'iP95p4xoKVk53GoZ742B', name: 'Chris' },
      { id: 'nPczCjzI2devNBz1zQrb', name: 'Brian' },
      { id: 'onwK4e9ZLuTAKqWW03F9', name: 'Daniel' },
      { id: 'pqHfZKP75CvOlQylNhV4', name: 'Bill' },
      { id: 'SOYHLrjzK2X1ezoPC6cr', name: 'Harry' },
    ],
  },
};

/** voice name → portrait path, built from both providers' lists. */
const PORTRAIT_BY_VOICE = new Map<string, string>();
for (const language of Object.keys(GOOGLE_DIALOGUE_VOICES) as SupportedLanguage[]) {
  for (const gender of ['female', 'male'] as const) {
    GOOGLE_DIALOGUE_VOICES[language][gender].forEach((name, i) => {
      PORTRAIT_BY_VOICE.set(name, PORTRAITS[gender][i]!);
    });
    ELEVENLABS_DIALOGUE_VOICES[language][gender].forEach(({ name }, i) => {
      PORTRAIT_BY_VOICE.set(name, PORTRAITS[gender][i]!);
    });
  }
}

export function getDialogueVoicePortrait(voiceName: string): string | null {
  return PORTRAIT_BY_VOICE.get(voiceName) ?? null;
}

/** Every voice name in the catalog (unique across providers). */
export function listDialogueVoiceNames(): string[] {
  return [...PORTRAIT_BY_VOICE.keys()];
}

/**
 * Random pick that skips recently used voices, so the same voice does not
 * come back in two lessons in a row. Falls back to the full pool if every
 * voice was used recently.
 */
export function pickFreshVoice<T>(
  pool: readonly T[],
  nameOf: (voice: T) => string,
  avoid: readonly string[] = [],
): T {
  const avoidSet = new Set(avoid);
  const fresh = pool.filter((v) => !avoidSet.has(nameOf(v)));
  const choices = fresh.length > 0 ? fresh : pool;
  return choices[Math.floor(Math.random() * choices.length)]!;
}

/**
 * One voice per speaker from the gender pools: never the same voice for two
 * speakers, and recently used voices are skipped when possible.
 */
export function assignDialogueVoices<T>(
  genders: Map<string, SpeakerGender>,
  pools: Record<SpeakerGender, readonly T[]>,
  nameOf: (voice: T) => string,
  avoid: readonly string[] = [],
): Map<string, T> {
  const taken = [...avoid];
  const result = new Map<string, T>();
  for (const [speaker, gender] of genders) {
    const pool = pools[gender];
    const inDialogue = new Set(result.values());
    const unused = pool.filter((v) => !inDialogue.has(v));
    const voice = pickFreshVoice(unused.length > 0 ? unused : pool, nameOf, taken);
    taken.push(nameOf(voice));
    result.set(speaker, voice);
  }
  return result;
}
