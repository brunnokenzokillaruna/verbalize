'use client';

import { Lightbulb, Target } from 'lucide-react';
import type { ReviewTopic, SupportedLanguage } from '@/types';

interface CheckpointBriefingScreenProps {
  topics: ReviewTopic[];
  language: SupportedLanguage;
}

/** First step of a review: the points it trains, each with a right sentence and its rule. */
export function CheckpointBriefingScreen({ topics, language }: CheckpointBriefingScreenProps) {
  const mistakeCount = topics.filter((topic) => topic.mistakeId).length;

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
          <Target size={20} className="text-primary" aria-hidden="true" />
        </div>
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-text-primary">
            {mistakeCount > 0 ? 'Seus erros' : 'Você não tem erros pendentes'}
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            {mistakeCount > 0
              ? 'Releia a frase certa e a regra. Depois, vêm os mini desafios.'
              : 'Vamos relembrar pontos das últimas lições. Depois, vêm os mini desafios.'}
          </p>
        </div>
      </div>

      <ol className="flex flex-col gap-3">
        {topics.map((topic) => (
          <li key={topic.grammarFocus} className="rounded-2xl border border-border bg-surface p-4">
            <p className="text-xs font-semibold text-text-secondary">
              {topic.grammarFocus}
              {mistakeCount > 0 && !topic.mistakeId && ' · das últimas lições'}
            </p>
            <p lang={language} className="mt-2 text-lg font-semibold leading-snug text-text-primary">
              {topic.example}
            </p>
            <p className="mt-0.5 text-sm text-text-secondary">{topic.translationPt}</p>
            <p className="mt-3 flex items-start gap-2 rounded-xl bg-primary/5 px-3 py-2.5 text-sm leading-relaxed text-text-primary">
              <Lightbulb size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
              {topic.rulePt}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
