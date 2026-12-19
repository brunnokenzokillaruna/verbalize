import { getDialogueVoicePortrait } from '@/lib/dialogueVoices';

export type DialogueSpeakerVoice = {
  speaker: string;
  voiceName: string;
};

export function getDialogueVoiceAvatarPath(voiceName?: string): string | null {
  if (!voiceName) return null;
  const portrait = getDialogueVoicePortrait(voiceName);
  return portrait ? `/images/dialogue-voices/${portrait}.jpg` : null;
}
