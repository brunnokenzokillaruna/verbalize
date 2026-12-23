'use client';

import { CheckCircle2, RefreshCw, type LucideIcon } from 'lucide-react';
import type { ReviewTopic } from '@/types';

interface CheckpointDebriefScreenProps {
  mastered: ReviewTopic[];
  comingBack: ReviewTopic[];
}

function TopicGroup({
  title,
  icon: Icon,
  tone,
  topics,
}: {
  title: string;
  icon: LucideIcon;
  tone: string;
  topics: ReviewTopic[];
}) {
  if (topics.length === 0) return null;
  return (
    <section className="rounded-2xl border border-border bg-surface p-4">
      <h3 className={`flex items-center gap-2 text-sm font-bold ${tone}`}>
        <Icon size={18} aria-hidden="true" />
        {title}
      </h3>
      <ul className="mt-3 flex flex-col gap-3">
        {topics.map((topic) => (
          <li key={topic.grammarFocus}>
            <p className="text-sm font-semibold text-text-primary">{topic.grammarFocus}</p>
            <p className="mt-0.5 text-sm text-text-secondary">{topic.rulePt}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Last step of a review: what is solid now and what the next review brings back. No pass or fail. */
export function CheckpointDebriefScreen({ mastered, comingBack }: CheckpointDebriefScreenProps) {
  return (
    <div className="flex flex-col gap-5 animate-fade-in">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-text-primary">O que melhorou</h2>
        <p className="mt-1 text-sm text-text-secondary">
          {comingBack.length === 0
            ? 'Você acertou tudo. Estes pontos saem da sua lista de erros.'
            : mastered.length === 0
              ? 'Estes pontos ainda pedem treino. Eles voltam na próxima revisão com frases novas.'
              : 'O que você acertou sai da sua lista de erros. O resto volta com frases novas.'}
        </p>
      </div>
      <TopicGroup title="Dominados" icon={CheckCircle2} tone="text-success" topics={mastered} />
      <TopicGroup title="Voltam na próxima revisão" icon={RefreshCw} tone="text-warning" topics={comingBack} />
    </div>
  );
}
