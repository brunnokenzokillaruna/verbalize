'use server';

import { callGemini } from '@/services/gemini';
import {
  TUTOR_LIMITS,
  buildTutorPrompt,
  buildTutorSystemPrompt,
  cleanTutorReply,
  type TutorMessage,
} from '@/lib/lessonTutor/context';
import type { SupportedLanguage } from '@/types';

export interface AskLessonTutorParams {
  language: SupportedLanguage;
  /** Lesson facts and the current screen, from buildLessonTutorContext. */
  context: string;
  /** The whole conversation, ending with the learner's new question. */
  messages: TutorMessage[];
}

export interface AskLessonTutorResult {
  reply: string;
  error?: 'EMPTY_QUESTION' | 'TUTOR_FAILED';
}

/**
 * Answers a learner's question during a lesson, in simple PT-BR, using the
 * lesson and the screen they are on as context.
 */
export async function askLessonTutor(params: AskLessonTutorParams): Promise<AskLessonTutorResult> {
  const language: SupportedLanguage = params.language === 'en' ? 'en' : 'fr';
  const messages = (Array.isArray(params.messages) ? params.messages : [])
    .filter((m): m is TutorMessage => !!m && typeof m.text === 'string' && (m.role === 'user' || m.role === 'tutor'))
    .map((m, i, all) =>
      i === all.length - 1 && m.role === 'user'
        ? { ...m, text: m.text.slice(0, TUTOR_LIMITS.questionChars) }
        : m,
    );
  const last = messages[messages.length - 1];
  if (!last || last.role !== 'user' || !last.text.trim()) {
    return { reply: '', error: 'EMPTY_QUESTION' };
  }

  const context = typeof params.context === 'string' ? params.context.slice(0, TUTOR_LIMITS.contextChars) : '';

  try {
    const raw = await callGemini(
      buildTutorPrompt(context, messages),
      buildTutorSystemPrompt(language),
      900,
      512,
      'standard',
    );
    const reply = cleanTutorReply(raw ?? '');
    if (!reply) return { reply: '', error: 'TUTOR_FAILED' };
    return { reply };
  } catch (err) {
    console.warn('[askLessonTutor] failed:', err);
    return { reply: '', error: 'TUTOR_FAILED' };
  }
}
