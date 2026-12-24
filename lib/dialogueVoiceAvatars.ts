import { findCharacterVoiceByName } from '@/lib/characterVoices';
import { getDialogueVoicePortrait } from '@/lib/dialogueVoices';

export type DialogueSpeakerVoice = {
  speaker: string;
  voiceName: string;
};

export function getDialogueVoiceAvatarPath(voiceName?: string): string | null {
  if (!voiceName) return null;
  const character = findCharacterVoiceByName(voiceName);
  if (character) return character.portrait;
  const portrait = getDialogueVoicePortrait(voiceName);
  return portrait ? `/images/dialogue-voices/${portrait}.jpg` : null;
}
