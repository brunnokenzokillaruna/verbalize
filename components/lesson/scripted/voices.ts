import { getCharacterVoice, type CharacterVoice } from '@/lib/characterVoices';
import { inferSpeakerGender } from '@/lib/speakerGender';
import type { SupportedLanguage } from '@/types';

const VOICES: Record<SupportedLanguage, Record<'female' | 'male', string>> = {
  fr: { female: 'fr-FR-Chirp3-HD-Aoede', male: 'fr-FR-Chirp3-HD-Charon' },
  en: { female: 'en-US-Chirp3-HD-Aoede', male: 'en-US-Chirp3-HD-Charon' },
};

/** Fixed voice of a character: the character's own, or a Google one of the same gender. */
export function getSceneVoice(
  language: SupportedLanguage,
  name: string | undefined,
): CharacterVoice | string {
  return (
    getCharacterVoice(language, name) ??
    VOICES[language][name && inferSpeakerGender(name) === 'male' ? 'male' : 'female']
  );
}
