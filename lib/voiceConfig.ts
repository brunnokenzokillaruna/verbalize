import { getCharacterVoice, type CharacterVoice } from '@/lib/characterVoices';
import type { SupportedLanguage } from '@/types';

/**
 * Default voices used as the fixed NPC voice in mission role-play.
 * A single, deterministic voice per language avoids jarring gender/timbre
 * changes across dialogue lines.
 */
const DEFAULT_FIXED_VOICES: Record<SupportedLanguage, string> = {
  fr: 'fr-FR-Chirp3-HD-Aoede',
  en: 'en-US-Chirp3-HD-Kore',
};

/** Studio voices — fewer trailing artifacts on short phrases and conjugations. */
const STUDIO_VOICES: Record<SupportedLanguage, string> = {
  fr: 'fr-FR-Studio-A',
  en: 'en-US-Studio-O',
};

/**
 * Returns the fixed NPC voice name for a given language.
 * Call once on mount and pass to useAudio(fixedVoice).
 */
export function getFixedVoiceName(language: SupportedLanguage): string {
  return DEFAULT_FIXED_VOICES[language];
}

/** Stable Studio voice for word/conjugation playback buttons. */
export function getStudioVoiceName(language: SupportedLanguage): string {
  return STUDIO_VOICES[language];
}

/** Plays a recording when there is one, and a Google voice otherwise. Never pays for new audio. */
export interface RecordedVoice {
  recorded: CharacterVoice | null;
  google: string;
}

const WORD_VOICES: Record<SupportedLanguage, RecordedVoice> = {
  fr: { recorded: getCharacterVoice('fr', 'Camille'), google: STUDIO_VOICES.fr },
  en: { recorded: null, google: STUDIO_VOICES.en },
};

/** Voice of the learner's saved words: Camille, as in the lessons they came from. */
export function getWordVoice(language: SupportedLanguage): RecordedVoice {
  return WORD_VOICES[language];
}
