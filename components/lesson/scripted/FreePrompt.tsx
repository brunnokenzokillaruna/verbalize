'use client';

import { useCallback } from 'react';
import type { SupportedLanguage } from '@/types';
import { SpokenAnswer, type AcceptedAnswer } from './SpokenAnswer';

export interface FreeAnswer extends AcceptedAnswer {
  /** The learner looked at the answer instead of finding it. */
  helped: boolean;
}

const NO_CONTEXT: string[] = [];

/** A free answer, spoken or written, with one signal for the lesson checks. */
export function FreePrompt({
  id,
  prompt,
  language,
  color,
  promptLine,
  context = NO_CONTEXT,
  miss,
  done,
  onAnswer,
}: {
  id: string;
  prompt: { task: string; models: string[]; mustHave: string[]; help: string };
  language: SupportedLanguage;
  color: string;
  promptLine?: string;
  context?: string[];
  miss: (id: string, refusedAnswer?: string) => void;
  done: (id: string) => void;
  onAnswer: (answer: FreeAnswer) => void;
}) {
  const accept = useCallback(
    (answer: AcceptedAnswer) => {
      done(id);
      onAnswer({ ...answer, helped: false });
    },
    [id, done, onAnswer],
  );
  const refuse = useCallback((said: string) => miss(id, said), [id, miss]);

  return (
    <SpokenAnswer
      language={language}
      task={prompt.task}
      models={prompt.models}
      criteria={`Precisa ter: ${prompt.mustHave.join('; ')}. Também valem: ${prompt.models.join(' / ')}. Aceite outras formas naturais de cumprir a tarefa.`}
      promptLine={promptLine}
      context={context}
      help={prompt.help}
      color={color}
      onAccept={accept}
      onRefuse={refuse}
      onGiveUp={() => {
        miss(id);
        done(id);
        onAnswer({ said: prompt.models[0], helped: true });
      }}
    />
  );
}

/** What the learner said, accepted, with a better version when there is one. */
export function SaidLine({ answer, language }: { answer: AcceptedAnswer; language: string }) {
  return (
    <div className="border-success bg-success-bg rounded-2xl border px-4 py-3">
      <p lang={language} className="text-text-primary text-[17px] font-semibold">
        {answer.said}
      </p>
      {answer.polished && (
        <p className="text-text-secondary mt-1 text-[15px]">
          Fica ainda melhor assim: <span lang={language}>{answer.polished}</span>
        </p>
      )}
    </div>
  );
}
