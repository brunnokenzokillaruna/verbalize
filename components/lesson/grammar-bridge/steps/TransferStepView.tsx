'use client';

import { AudioPlayerButton } from '../../AudioPlayerButton';
import { GrammarFlagAvatar, stripHighlights, TargetPhrase } from '../shared';
import { ExamplePhoto } from '../ExamplePhoto';
import type { TransferStep } from '@/lib/grammarBridgeSteps';
import type { SupportedLanguage } from '@/types';
import type { WordClickPayload } from '../../ClickableWord';

interface TransferStepViewProps {
  step: TransferStep;
  language: SupportedLanguage;
  newVocabulary?: string[];
  newVerbs?: string[];
  onWordClick?: (payload: WordClickPayload) => void;
}

/** The extra examples together, so the learner sees the same form come back. */
export function TransferStepView({
  step,
  language,
  newVocabulary = [],
  newVerbs = [],
  onWordClick,
}: TransferStepViewProps) {
  const { examples } = step.data;

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-1">
      <div className="text-center">
        <span className="grammar-step-label">Em outras situações</span>
        <p className="grammar-secondary mx-auto mt-2 max-w-sm">
          {examples.length > 1
            ? 'O mesmo padrão, com outras palavras. Repare no que se repete:'
            : 'O mesmo padrão, com outras palavras:'}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {examples.map((example, i) => (
          <div
            key={i}
            className="motion-safe:animate-slide-up-spring flex flex-col overflow-hidden rounded-2xl border"
            style={{
              animationDelay: `${i * 160}ms`,
              borderColor: 'color-mix(in srgb, var(--color-primary) 20%, transparent)',
            }}
          >
            <div
              className="flex items-start gap-3 px-3.5 py-3 sm:px-4 sm:py-3.5"
              style={{ backgroundColor: 'var(--color-primary-light)' }}
            >
              <GrammarFlagAvatar
                variant="target"
                language={language}
                className="h-7 w-7 shrink-0"
              />
              <TargetPhrase
                text={example.target}
                language={language}
                newVocabulary={newVocabulary}
                newVerbs={newVerbs}
                onWordClick={onWordClick}
                className="grammar-body text-text-primary min-w-0 flex-1 text-left leading-relaxed font-semibold"
                highlightClassName="bg-primary text-on-accent px-1 py-0.5 rounded font-bold"
              />
              <div className="shrink-0">
                <AudioPlayerButton
                  text={stripHighlights(example.target)}
                  language={language}
                  size="sm"
                />
              </div>
            </div>
            <div className="border-border/50 bg-surface flex items-center gap-3 border-t px-3.5 py-2.5 sm:px-4">
              <GrammarFlagAvatar variant="pt-br" className="h-7 w-7 shrink-0" />
              <p className="grammar-secondary flex-1 text-left">
                {stripHighlights(example.portuguese)}
              </p>
              <ExamplePhoto portuguese={example.portuguese} language={language} variant="thumb" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
