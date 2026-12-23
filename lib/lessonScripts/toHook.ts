import type { HookResult } from '@/types';
import type { LessonScript } from './schema';

/** The dialogue lines as the audio player and the tutor expect them ("Camille: Bonjour !"). */
export function scriptDialogue(script: LessonScript): string {
  const names = new Map(script.cast.map((c) => [c.id, c.name]));
  return script.dialogue.map((l) => `${names.get(l.who) ?? l.who}: ${l.text}`).join('\n');
}

/** The parts of a generated lesson that the end of the lesson, the audio and the tutor read. */
export function scriptToHook(script: LessonScript, grammarFocus: string): HookResult {
  return {
    dialogue: scriptDialogue(script),
    dialogueTranslations: script.dialogue.map((l) => l.pt),
    newVocabulary: script.newItems.filter((i) => i.kind === 'word').map((i) => i.word),
    newChunks: script.newItems.flatMap((i) =>
      i.kind === 'word' ? [] : [{ phrase: i.word, translation: i.pt, entryType: i.kind }],
    ),
    grammarFocus,
  };
}
