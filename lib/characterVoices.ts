import type { SupportedLanguage } from '@/types';

/** The fixed voice of a recurring character, chosen to match the painted person. */
export interface CharacterVoice {
  /** ElevenLabs voice. */
  id: string;
  name: string;
  accent: 'Paris' | 'Québec';
  /** Google voice used when ElevenLabs is unavailable, with the same accent. */
  google: string;
  portrait: string;
}

const FRENCH: Record<string, CharacterVoice> = {
  // Young woman. Also reads single words and the pronunciation lessons.
  camille: {
    id: 'txtf1EDouKke753vN8SL',
    name: 'Jeanne',
    accent: 'Paris',
    google: 'fr-FR-Chirp3-HD-Aoede',
    portrait: '/images/lessons/rosto-camille.webp',
  },
  // Young man, newly arrived from Montréal. His accent only survives on eleven_v4: v3 flattens it.
  // Do not use the voice "Thomas" (4FLkNETtL5THnClfpjpb): rejected for its harsh sound.
  lucas: {
    id: '93nuHbke4dTER9x2pDwE',
    name: 'Adam',
    accent: 'Québec',
    google: 'fr-CA-Chirp3-HD-Puck',
    portrait: '/images/lessons/rosto-lucas.webp',
  },
  // Grey hair and moustache: a deep voice, in his fifties.
  serveur: {
    id: 'fEtpdogpDkBrq53KdupV',
    name: 'David',
    accent: 'Paris',
    google: 'fr-FR-Chirp3-HD-Charon',
    portrait: '/images/lessons/rosto-serveur.webp',
  },
  // Woman in her forties behind the station counter.
  agente: {
    id: 'WeAAwKYcS06VmXw086yZ',
    name: 'Victoria',
    accent: 'Paris',
    google: 'fr-FR-Chirp3-HD-Kore',
    portrait: '/images/lessons/rosto-agente.webp',
  },
};

const slug = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export function getCharacterVoice(
  language: SupportedLanguage,
  name: string | undefined,
): CharacterVoice | null {
  return language === 'fr' && name ? (FRENCH[slug(name)] ?? null) : null;
}

export function findCharacterVoiceById(id: string): CharacterVoice | null {
  return Object.values(FRENCH).find((v) => v.id === id) ?? null;
}

export function findCharacterVoiceByName(name: string): CharacterVoice | null {
  return Object.values(FRENCH).find((v) => v.name === name) ?? null;
}

/** 53-bit string hash (cyrb53): the same name in the browser and in the generator. */
function hash(text: string): string {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

/** Non-breaking spaces and curly apostrophes sound the same: they share one recording. */
export const spokenText = (text: string) =>
  text.replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();

/** Where the recording of a line lives, made once by scripts/generate-lesson-audio.ts. */
export function recordedLinePath(voice: CharacterVoice, text: string): string {
  return `/audio/lessons/${hash(`${voice.id}|${spokenText(text)}`)}.mp3`;
}
