import { inferSpeakerGender } from '@/lib/speakerGender';
import type { SupportedLanguage } from '@/types';

const VOICES: Record<SupportedLanguage, Record<'female' | 'male', string>> = {
  fr: { female: 'fr-FR-Chirp3-HD-Aoede', male: 'fr-FR-Chirp3-HD-Charon' },
  en: { female: 'en-US-Chirp3-HD-Aoede', male: 'en-US-Chirp3-HD-Charon' },
};

/** Fixed voice of a character's single lines, matching the painted person. */
export function getSceneVoice(language: SupportedLanguage, name: string | undefined): string {
  return VOICES[language][name && inferSpeakerGender(name) === 'male' ? 'male' : 'female'];
}
