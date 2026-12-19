'use client';

import { useState } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { AudioPlayerButton } from '../../AudioPlayerButton';
import { stripHighlights } from '../shared';
import { formColor } from '../formColors';
import type { DecisionStep } from '@/lib/grammarBridgeSteps';
import type { SupportedLanguage } from '@/types';

interface DecisionStepViewProps {
  step: DecisionStep;
  language: SupportedLanguage;
}

function FormResult({
  form,
  when,
  example,
  formColors,
  language,
  highlighted,
}: {
  form: string;
  when?: string;
  example?: { target: string; portuguese: string };
  formColors: Record<string, number>;
  language: SupportedLanguage;
  highlighted: boolean;
}) {
  const c = formColor(form, formColors);
  return (
    <div
      className="rounded-xl border-2 px-3 py-2.5 transition-shadow"
      style={{
        borderColor: c.stroke,
        backgroundColor: c.fill,
        boxShadow: highlighted ? `0 0 0 3px color-mix(in srgb, ${c.stroke} 30%, transparent)` : undefined,
      }}
    >
      <p className="text-sm font-black" style={{ color: c.stroke }}>
        {form}
      </p>
      {when && <p className="text-[12px] font-semibold text-text-secondary mt-0.5">{when}</p>}
      {example && (
        <div className="mt-1.5 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[13px] font-bold text-text-primary leading-snug">{stripHighlights(example.target)}</p>
            <p className="grammar-secondary">{stripHighlights(example.portuguese)}</p>
          </div>
          <div className="shrink-0">
            <AudioPlayerButton text={stripHighlights(example.target)} language={language} size="sm" />
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * "Qual eu uso?" — a chain of yes/no tests. The learner can walk it by
 * tapping Sim / Não, or just read the whole chart.
 */
export function DecisionStepView({ step, language }: DecisionStepViewProps) {
  const { title, questions, otherwise, formColors } = step.data;
  // answers[i] = true (sim) / false (não); the walk stops at the first "sim".
  const [answers, setAnswers] = useState<boolean[]>([]);
  const reachedIndex = answers.length;
  const yesAt = answers.findIndex((a) => a);
  const landedOn: number | 'otherwise' | null =
    yesAt >= 0 ? yesAt : answers.length === questions.length ? 'otherwise' : null;

  const answer = (index: number, value: boolean) => {
    setAnswers((prev) => [...prev.slice(0, index), value]);
  };

  return (
    <div className="flex flex-col gap-3 w-full max-w-lg mx-auto px-1">
      <div className="text-center">
        <span className="grammar-step-label">Qual eu uso?</span>
        {title && <p className="grammar-secondary mt-2 max-w-sm mx-auto">{title}</p>}
        <p className="text-[11px] text-text-muted font-medium mt-1">
          Pense numa frase e responda as perguntas em ordem.
        </p>
      </div>

      <ol className="flex flex-col gap-2">
        {questions.map((q, index) => {
          const active = index <= reachedIndex && landedOn === null ? index === reachedIndex : false;
          const answered = answers[index];
          return (
            <li key={index} className="flex flex-col gap-2">
              <div className="flex flex-col sm:flex-row sm:items-stretch gap-2">
                <div
                  className="flex-1 rounded-xl border bg-surface px-3 py-2.5"
                  style={{ borderColor: active ? 'var(--color-primary)' : 'var(--color-border)' }}
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                    Pergunta {index + 1}
                  </p>
                  <p className="text-sm font-bold text-text-primary leading-snug">{q.question}</p>
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => answer(index, true)}
                      aria-pressed={answered === true}
                      className={`min-h-[36px] rounded-lg px-3 text-xs font-bold border ${
                        answered === true
                          ? 'bg-[var(--color-primary)] text-on-accent border-[var(--color-primary)]'
                          : 'bg-surface text-text-primary border-border'
                      }`}
                    >
                      Sim
                    </button>
                    <button
                      type="button"
                      onClick={() => answer(index, false)}
                      aria-pressed={answered === false}
                      className={`min-h-[36px] rounded-lg px-3 text-xs font-bold border ${
                        answered === false
                          ? 'bg-[var(--color-text-secondary)] text-on-accent border-[var(--color-text-secondary)]'
                          : 'bg-surface text-text-primary border-border'
                      }`}
                    >
                      Não
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-center text-text-muted gap-1 text-[11px] font-bold">
                  <span className="sm:hidden">sim</span>
                  <ArrowDown className="h-4 w-4 sm:hidden" aria-hidden />
                  <span className="hidden sm:inline">sim</span>
                  <ArrowRight className="hidden h-4 w-4 sm:block" aria-hidden />
                </div>
                <div className="flex-1">
                  <FormResult
                    form={q.yesForm}
                    example={q.example}
                    formColors={formColors}
                    language={language}
                    highlighted={landedOn === index}
                  />
                </div>
              </div>
              <div className="flex items-center gap-1 pl-4 text-[11px] font-bold text-text-muted">
                <ArrowDown className="h-4 w-4" aria-hidden />
                {index < questions.length - 1
                  ? `Se a resposta foi não, vá para a pergunta ${index + 2}`
                  : 'Se todas as respostas foram não:'}
              </div>
            </li>
          );
        })}
      </ol>

      <FormResult
        form={otherwise.form}
        when={otherwise.when}
        example={otherwise.example}
        formColors={formColors}
        language={language}
        highlighted={landedOn === 'otherwise'}
      />

      {answers.length > 0 && (
        <button
          type="button"
          onClick={() => setAnswers([])}
          className="self-center text-xs font-bold text-[var(--color-primary)] min-h-[36px]"
        >
          Recomeçar
        </button>
      )}
    </div>
  );
}
