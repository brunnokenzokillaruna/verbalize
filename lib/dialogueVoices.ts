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
 * Voices from the ElevenLabs library (paid plan). French alternates Paris and
 * Québec: each Québec voice was checked on eleven_v4 for the "tsu / dzi" sounds.
 */
export const ELEVENLABS_DIALOGUE_VOICES: Record<
  SupportedLanguage,
  Record<SpeakerGender, readonly ElevenLabsDialogueVoice[]>
> = {
  fr: {
    female: [
      { id: 'x10MLxaAmShMYt7vs7pl', name: 'Maevys' },
      { id: 'K7gx0ylJdff0yjM2uVQS', name: 'Jeanne Mance' },
      { id: 'i6ke7jvmGEVUyV4zjSaT', name: 'Emilie' },
      { id: '2CjvGoUw3yLswYUbWLpH', name: 'Maude' },
      { id: '6FXyooAOTqUK8m2HWm32', name: 'Marine' },
      { id: 'u5l0VNCfzO5oqrKTuA1e', name: 'Marie Line' },
    ],
    male: [
      { id: '1a3lMdKLUcfcMtvN772u', name: 'Antoine' },
      { id: 'j9RedbMRSNQ74PyikQwD', name: 'Louis' },
      { id: 'aQROLel5sQbj1vuIVi6B', name: 'Nicolas' },
      { id: '0Z7Lo7cYVyjM6WL0AP0n', name: 'Tremblay' },
      { id: 'jUHQdLfy668sllNiNTSW', name: 'Clément' },
      { id: 'vB6a2kqKn8Uola8QAlvL', name: 'Max' },
    ],
  },
  en: {
    female: [
      { id: 'tnSpp4vdxKPjI9w0GnoV', name: 'Hope' },
      { id: 'jqcCZkN6Knx8BJ5TBdYR', name: 'Zara' },
      { id: 'g6xIsTj2HwM6VR4iXFCw', name: 'Jessica' },
      { id: 'XfNU2rGpBa01ckF309OY', name: 'Nichalia' },
      { id: 'kdmDKE6EkgrWrrykO9Qt', name: 'Alexandra' },
      { id: 'yM93hbw8Qtvdma2wCnJG', name: 'Ivanna' },
    ],
    male: [
      { id: 'UgBBYS2sOqTuMpoF3BR0', name: 'Mark' },
      { id: 'MFZUKuGQUsGJPQjTS4wC', name: 'Jon' },
      { id: 'EkK5I93UQWFDigLMpZcX', name: 'James' },
      { id: 'uju3wxzG5OhpWcoi3SMy', name: 'Michael' },
      { id: 'ZthjuvLPty3kTMaNKVKb', name: 'Peter' },
      { id: 'Gubgw9l4dtIoQA9YZHgx', name: 'Brian' },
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
  random: () => number = Math.random,
): T {
  const avoidSet = new Set(avoid);
  const fresh = pool.filter((v) => !avoidSet.has(nameOf(v)));
  const choices = fresh.length > 0 ? fresh : pool;
  return choices[Math.floor(random() * choices.length)]!;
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
  random: () => number = Math.random,
): Map<string, T> {
  const taken = [...avoid];
  const result = new Map<string, T>();
  for (const [speaker, gender] of genders) {
    const pool = pools[gender];
    const inDialogue = new Set(result.values());
    const unused = pool.filter((v) => !inDialogue.has(v));
    const voice = pickFreshVoice(unused.length > 0 ? unused : pool, nameOf, taken, random);
    taken.push(nameOf(voice));
    result.set(speaker, voice);
  }
  return result;
}

/**
 * Random numbers that depend only on the text: the same dialogue always gets
 * the same voices, so its saved audio is found instead of generated again.
 */
export function seededRandom(text: string): () => number {
  let state = 2166136261;
  for (let i = 0; i < text.length; i++) state = Math.imul(state ^ text.charCodeAt(i), 16777619);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
