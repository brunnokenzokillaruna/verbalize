'use client';

import { Landmark, Lightbulb } from 'lucide-react';
import { GrammarBridgeFlow } from './grammar-bridge/GrammarBridgeFlow';
import { LessonStageIntro } from './LessonStageIntro';
import { useLessonStore } from '@/store/lessonStore';
import type { GrammarBridgeResult, LessonTag, SupportedLanguage, VocabImageResult } from '@/types';
import type { WordClickPayload } from './ClickableWord';

interface LessonGrammarScreenProps {
  bridge: GrammarBridgeResult;
  language: SupportedLanguage;
  tag?: LessonTag;
  grammarFocus?: string;
  newVocabulary?: string[];
  newVerbs?: string[];
  onWordClick?: (payload: WordClickPayload) => void;
  onComplete?: (complete: boolean) => void;
  onAdvanceToPractice?: () => void;
  onQuizCorrect?: (correct: boolean) => void;
  sceneImage?: VocabImageResult | null;
}

export function LessonGrammarScreen({
  bridge,
  language,
  tag,
  grammarFocus,
  newVocabulary,
  newVerbs,
  onWordClick,
  onComplete,
  onAdvanceToPractice,
  onQuizCorrect,
  sceneImage = null,
}: LessonGrammarScreenProps) {
  const isLoading = useLessonStore((s) => s.isLoading);
  const exercisesPrefetchStatus = useLessonStore((s) => s.exercisesPrefetchStatus);
  const isPreparingPractice = exercisesPrefetchStatus === 'pending';
  const exercisesReady = exercisesPrefetchStatus === 'ready';

  return (
    <div className="flex flex-col gap-5 sm:gap-6 animate-slide-up-spring">
      <LessonStageIntro
        Icon={tag === 'CULT' ? Landmark : Lightbulb}
        eyebrow={tag === 'CULT' ? 'Cultura' : 'Gramática'}
        title={grammarFocus?.trim() || 'Ponte gramatical'}
        instruction="Siga os passos com calma. No fim, você pratica o que aprendeu."
      />
      <GrammarBridgeFlow
        bridge={bridge}
        language={language}
        tag={tag}
        grammarFocus={grammarFocus}
        newVocabulary={newVocabulary}
        newVerbs={newVerbs}
        onWordClick={onWordClick}
        onComplete={onComplete}
        onAdvanceToPractice={onAdvanceToPractice}
        onQuizCorrect={onQuizCorrect}
        isPreparingPractice={isPreparingPractice}
        isAdvancingToPractice={isLoading}
        exercisesReady={exercisesReady}
        sceneImage={sceneImage}
      />
    </div>
  );
}
