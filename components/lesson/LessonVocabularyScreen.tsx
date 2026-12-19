import React from 'react';
import { BookOpen, Loader2 } from 'lucide-react';
import { VisualVocabCard } from './VisualVocabCard';
import { LessonStageIntro } from './LessonStageIntro';
import { sanitizeVocabularyToken } from '@/lib/hookSanitize';
import { lookupStoredTranslation } from '@/lib/vocabTranslation';

import type { SupportedLanguage, ProficiencyLevel } from '@/types';

interface LessonVocabularyScreenProps {
  isLoading: boolean;
  newVocabulary: string[];
  vocabImages: Record<string, { imageUrl?: string; imageAlt?: string } | null>;
  vocabTranslations: Record<string, string>;
  language: SupportedLanguage;
  /** Target-language definitions (e.g. "un fruit rouge") keyed by word. Used for immersive mode A2+. */
  targetDefinitions?: Record<string, string>;
  /** Lesson level — A2+ enables immersive mode on vocab cards. */
  level?: ProficiencyLevel;
}

export function LessonVocabularyScreen({
  isLoading,
  newVocabulary,
  vocabImages,
  vocabTranslations,
  language,
  targetDefinitions,
}: LessonVocabularyScreenProps) {
  // Disable immersive mode on the vocabulary screen so translations are shown directly.
  const useImmersive = false;
  const words = [...new Set(newVocabulary)];

  return (
    <div className="flex flex-col gap-6">
      <LessonStageIntro
        Icon={BookOpen}
        eyebrow="Vocabulário novo"
        title={words.length > 1 ? `${words.length} palavras desta lição` : 'Palavras desta lição'}
        instruction="Veja cada palavra e toque no alto-falante para ouvir. Você vai usá-las logo em seguida."
      />

      {isLoading && newVocabulary.length === 0 && (
        <div
          className="flex items-center gap-3 rounded-2xl px-5 py-4 shadow-sm ring-1 ring-[var(--color-border)] animate-pulse"
          style={{ backgroundColor: 'var(--color-surface)' }}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary-light)]">
            <Loader2 size={16} className="animate-spin text-[var(--color-primary)]" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-[var(--color-text-primary)]">Carregando as imagens…</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
        {words.map((word, idx) => {
          const cleanWord = sanitizeVocabularyToken(word);
          const img = vocabImages[cleanWord] ?? vocabImages[word];
          const translation = lookupStoredTranslation(vocabTranslations, cleanWord)
            ?? lookupStoredTranslation(vocabTranslations, word);
          const isImageLoading = !(cleanWord in vocabImages) && !(word in vocabImages);
          return (
            <div
              key={cleanWord}
              className="animate-slide-up-spring"
              style={{ 
                animationDelay: `${idx * 100}ms`, 
                animationFillMode: 'both' 
              }}
            >
              <VisualVocabCard
                word={cleanWord}
                translation={translation ?? ''}
                isTranslationLoading={!translation}
                language={language}
                imageUrl={img?.imageUrl}
                imageAlt={img?.imageAlt}
                isImageLoading={isImageLoading}
                targetDefinition={useImmersive ? targetDefinitions?.[word] : undefined}
                immersive={useImmersive}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

