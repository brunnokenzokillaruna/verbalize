'use client';

import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { LessonDesk } from '@/components/lesson/LessonDesk';
import { Tuca } from '@/components/mascot/Tuca';

/** What is being put together, shown one after another while the lesson loads. */
const STEPS = ['Escrevendo o diálogo', 'Gravando o áudio', 'Montando os exercícios'];
const STEP_MS = 2600;

export function LessonLoadingScreen() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (step >= STEPS.length - 1) return;
    const timer = window.setTimeout(() => setStep((s) => s + 1), STEP_MS);
    return () => window.clearTimeout(timer);
  }, [step]);

  return (
    <LessonDesk>
      <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6" role="status" aria-live="polite">
        <div className="animate-scale-in">
          <Tuca size={150} expression="pensativo" motion="pensar" />
        </div>

        <div className="flex max-w-xs flex-col items-center text-center">
          <h1 className="font-display text-[26px] font-bold leading-tight tracking-tight text-text-primary">
            Preparando sua lição…
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
            Já, já a gente embarca. Leva só alguns segundos.
          </p>
        </div>

        {/* Indeterminate bar: a light sweeps across while the content is generated */}
        <span className="relative block h-1.5 w-48 overflow-hidden rounded-full bg-surface-raised" aria-hidden="true">
          <span className="vz-loading-sweep absolute inset-y-0 left-0 w-2/5 rounded-full bg-highlight" />
        </span>

        <ol className="flex w-full max-w-[260px] flex-col gap-2.5" aria-label="Etapas da preparação">
          {STEPS.map((label, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <li
                key={label}
                className={`flex items-center gap-2.5 text-[14px] transition-colors duration-300 ${
                  done ? 'text-text-secondary' : active ? 'font-semibold text-text-primary' : 'text-text-muted'
                }`}
              >
                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors duration-300 ${
                    done ? 'border-primary bg-primary text-on-accent' : active ? 'border-primary' : 'border-border'
                  }`}
                >
                  {done ? (
                    <Check size={12} strokeWidth={3} className="animate-pop" aria-hidden />
                  ) : active ? (
                    <span className="h-2 w-2 rounded-full bg-primary animate-pulse" aria-hidden />
                  ) : null}
                </span>
                {label}
                {done && <span className="sr-only"> (pronto)</span>}
              </li>
            );
          })}
        </ol>
      </div>
    </LessonDesk>
  );
}
