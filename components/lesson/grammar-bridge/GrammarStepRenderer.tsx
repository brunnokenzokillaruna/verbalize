'use client';

import { RegraStepView } from './steps/RegraStepView';
import { TimelineStepView } from './steps/TimelineStepView';
import { DecisionStepView } from './steps/DecisionStepView';
import { CuidadoStepView } from './steps/CuidadoStepView';
import { FormulaStepView } from './steps/FormulaStepView';
import { CompareStepView } from './steps/CompareStepView';
import { PatternStepView } from './steps/PatternStepView';
import { VerbIntroStepView } from './steps/VerbIntroStepView';
import { ConjugationStepView } from './steps/ConjugationStepView';
import { IdiomaticStepView } from './steps/IdiomaticStepView';
import { ItemStepView } from './steps/ItemStepView';
import { DialogueStepView } from './steps/DialogueStepView';
import { TransferStepView } from './steps/TransferStepView';
import { CulturaStepView } from './steps/CulturaStepView';
import { SynthesisStepView } from './steps/SynthesisStepView';
import { QuizStepView } from './steps/QuizStepView';
import {
  FormationIrregularsStepView,
  FormationLookalikeStepView,
  FormationPracticeStepView,
  FormationRecipeStepView,
  FormationReuseStepView,
  FormationTableStepView,
  FormationUsageStepView,
} from './steps/FormationStepViews';
import type { GrammarStep } from '@/lib/grammarBridgeSteps';
import type { LessonTag, SupportedLanguage, VocabImageResult } from '@/types';
import type { WordClickPayload } from '../ClickableWord';

interface GrammarStepRendererProps {
  step: GrammarStep;
  language: SupportedLanguage;
  tag?: LessonTag;
  sceneImage?: VocabImageResult | null;
  hideApplyList?: boolean;
  hideSurvivalTip?: boolean;
  verbInfinitive?: string;
  newVocabulary?: string[];
  newVerbs?: string[];
  onWordClick?: (payload: WordClickPayload) => void;
  onQuizAnswered?: (correct: boolean) => void;
  onPlaySound?: (type: 'correct' | 'incorrect') => void;
}

export function GrammarStepRenderer({
  step,
  language,
  tag,
  sceneImage = null,
  hideApplyList = false,
  hideSurvivalTip = false,
  verbInfinitive,
  newVocabulary = [],
  newVerbs = [],
  onWordClick,
  onQuizAnswered,
  onPlaySound,
}: GrammarStepRendererProps) {
  switch (step.type) {
    case 'formation-reuse':
      return <FormationReuseStepView step={step} language={language} />;
    case 'formation-recipe':
      return <FormationRecipeStepView step={step} language={language} />;
    case 'formation-table':
      return <FormationTableStepView step={step} language={language} />;
    case 'formation-lookalike':
      return <FormationLookalikeStepView step={step} language={language} />;
    case 'formation-irregulars':
      return <FormationIrregularsStepView step={step} language={language} />;
    case 'formation-practice':
      return <FormationPracticeStepView step={step} onPlaySound={onPlaySound} />;
    case 'formation-usage':
      return <FormationUsageStepView step={step} language={language} />;
    case 'regra':
      return (
        <RegraStepView
          step={step}
          language={language}
          tag={tag}
          verbInfinitive={verbInfinitive}
          hideApplyList={hideApplyList}
          newVocabulary={newVocabulary}
          newVerbs={newVerbs}
          onWordClick={onWordClick}
        />
      );
    case 'timeline':
      return <TimelineStepView step={step} language={language} />;
    case 'decision':
      return <DecisionStepView step={step} language={language} />;
    case 'cuidado':
      return <CuidadoStepView step={step} language={language} hideSurvivalTip={hideSurvivalTip} />;
    case 'formula':
      return (
        <FormulaStepView
          step={step}
          language={language}
          newVocabulary={newVocabulary}
          newVerbs={newVerbs}
          onWordClick={onWordClick}
        />
      );
    case 'compare':
      return (
        <CompareStepView
          step={step}
          language={language}
          newVocabulary={newVocabulary}
          newVerbs={newVerbs}
          onWordClick={onWordClick}
        />
      );
    case 'pattern':
      return (
        <PatternStepView
          step={step}
          language={language}
          newVocabulary={newVocabulary}
          newVerbs={newVerbs}
          onWordClick={onWordClick}
        />
      );
    case 'verb-intro':
      return <VerbIntroStepView step={step} language={language} />;
    case 'conjugation':
      return <ConjugationStepView step={step} language={language} />;
    case 'idiomatic':
      return <IdiomaticStepView step={step} language={language} />;
    case 'item':
      return <ItemStepView step={step} language={language} />;
    case 'dialogue':
      return (
        <DialogueStepView
          step={step}
          language={language}
          newVocabulary={newVocabulary}
          newVerbs={newVerbs}
          sceneImage={sceneImage}
          onWordClick={onWordClick}
        />
      );
    case 'transfer':
      return (
        <TransferStepView
          step={step}
          language={language}
          newVocabulary={newVocabulary}
          newVerbs={newVerbs}
          onWordClick={onWordClick}
        />
      );
    case 'cultura':
      return <CulturaStepView step={step} />;
    case 'synthesis':
      return <SynthesisStepView step={step} />;
    case 'quiz':
      return (
        <QuizStepView
          step={step}
          onAnswered={onQuizAnswered}
          onPlaySound={onPlaySound}
        />
      );
    default:
      return null;
  }
}

export { useGrammarSwipe } from './useGrammarSwipe';
