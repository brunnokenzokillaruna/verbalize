import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Loader2, Languages, Lightbulb, XCircle } from 'lucide-react';
import { TranslationCorrectionList, TranslationSuggestionBox } from './TranslationCorrectionList';
import type { TranslationCorrection } from '@/lib/reverseTranslationCorrections';
import type { ReverseTranslationData, ProficiencyLevel } from '@/types';
import { isAccentOnlyDiff } from '@/utils/accent';
import { validateReverseTranslation } from '@/app/actions/validateAnswer';
import { formatTranslationCorrectionHint, answersDifferOnlyByForm } from '@/lib/elaborationHints';
import { incrementProductionStats } from '@/services/firestore';
import { useAuthStore } from '@/store/authStore';
import { useLessonStore } from '@/store/lessonStore';
import type { OnExerciseAnswer, ExerciseAnswerMeta } from '@/hooks/useSoundEffects';

interface ReverseTranslationInputProps {
  data: ReverseTranslationData;
  language: string;
  level?: ProficiencyLevel;
  onAnswer: OnExerciseAnswer;
  answered: boolean;
  setIsExerciseReady: (ready: boolean) => void;
  submitTrigger: number;
}

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[.,!?;:'"-]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

type AnswerStatus = 'idle' | 'validating' | 'correct' | 'soft' | 'accent-warning' | 'wrong';

export function ReverseTranslationInput({ 
  data, 
  language,
  level,
  onAnswer, 
  answered,
  setIsExerciseReady,
  submitTrigger
}: ReverseTranslationInputProps) {
  const { user } = useAuthStore();
  const setLastProductionPolishHint = useLessonStore((s) => s.setLastProductionPolishHint);
  const showHint =
    !!data.hint &&
    !!level &&
    !(['A2', 'B1', 'B2', 'C1', 'C2'] as ProficiencyLevel[]).includes(level);

  function reportProduction(correct: boolean, meta?: ExerciseAnswerMeta) {
    if (user) incrementProductionStats(user.uid, 'freeWrite', correct).catch(console.error);
    onAnswer(correct, meta);
  }
  const [input, setInput] = useState('');
  const [hintOpen, setHintOpen] = useState(false);
  const [answerStatus, setAnswerStatus] = useState<AnswerStatus>('idle');
  const [aiNote, setAiNote] = useState<string | undefined>();
  const [correctedSentence, setCorrectedSentence] = useState<string | undefined>();
  const [corrections, setCorrections] = useState<TranslationCorrection[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const frenchAccents = ['é', 'à', 'è', 'ù', 'ç', 'œ', 'ê', 'â', 'ô', 'î', 'ë', 'ï'];

  // Notify parent of readiness
  useEffect(() => {
    if (!answered) {
      setIsExerciseReady(input.trim().length > 0);
    } else {
      setIsExerciseReady(false);
    }
  }, [input, answered, setIsExerciseReady]);

  // Listen for global submit
  useEffect(() => {
    if (submitTrigger > 0 && !answered) {
      handleSubmit();
    }
  }, [submitTrigger]);

  const userNorm = normalize(input);
  const isCorrect =
    userNorm === normalize(data.target_translation) ||
    data.acceptable_variants.some((v) => userNorm === normalize(v));

  const isAccentWarning =
    !isCorrect &&
    (isAccentOnlyDiff(input, data.target_translation) ||
      data.acceptable_variants.some((v) => isAccentOnlyDiff(input, v)));

  async function handleSubmit() {
    if (input.trim() === '' || answered || answerStatus === 'validating') return;

    if (isCorrect) {
      setLastProductionPolishHint(null);
      setAnswerStatus('correct');
      reportProduction(true);
      return;
    }

    if (isAccentWarning) {
      setLastProductionPolishHint(`Atenção aos acentos na sua frase: ${data.target_translation}`);
      setAnswerStatus('accent-warning');
      reportProduction(true, { accentOnly: true });
      return;
    }

    setAnswerStatus('validating');
    setLastProductionPolishHint(null);
    const result = await validateReverseTranslation(
      input,
      data.target_translation,
      data.portuguese_sentence,
      language,
      data.acceptable_variants,
    );

    if (result.accepted) {
      const hasFormFixes = answersDifferOnlyByForm(input, result.correctedSentence);
      const isSoft = result.verdict === 'soft' || hasFormFixes;
      const polish = formatTranslationCorrectionHint({
        learnerText: input,
        note: result.note,
        correctedSentence: result.correctedSentence,
      });
      setLastProductionPolishHint(polish);
      setAiNote(result.note);
      setCorrectedSentence(result.correctedSentence);
      setCorrections(result.corrections ?? []);
      setAnswerStatus(isSoft ? 'soft' : 'correct');
      reportProduction(true);
    } else {
      setAiNote(result.note);
      setCorrectedSentence(result.correctedSentence || data.target_translation);
      setCorrections(result.corrections ?? []);
      setLastProductionPolishHint(null);
      setAnswerStatus('wrong');
      reportProduction(false);
    }
  }

  function insertAccent(char: string) {
    if (isAnswered || isSubmitting) return;
    setInput((prev) => prev + char);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }

  const isSubmitting = answerStatus === 'validating';
  const isAnswered = answered || (answerStatus !== 'idle' && answerStatus !== 'validating');

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* 1. Elegant Translation Prompt Card */}
      <div 
        className="rounded-2xl p-4.5 border border-dashed border-[var(--color-border)]"
        style={{ backgroundColor: 'var(--color-surface)' }}
      >
        <div className="flex items-center gap-2 mb-2.5 text-[var(--color-text-muted)]">
          <Languages size={15} className="text-[var(--color-vocab)]" />
          <span className="text-[10px] font-black uppercase tracking-[0.15em]">Como se diz em francês?</span>
        </div>
        <div className="border-l-4 border-[var(--color-vocab)] pl-3.5 py-1">
          <p className="text-[17px] font-semibold text-[var(--color-text-primary)] leading-relaxed">
            {data.portuguese_sentence}
          </p>
        </div>
      </div>

      {/* 2. Text input container */}
      <div className="relative group">
        <textarea
          ref={textareaRef}
          rows={3}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={isAnswered || isSubmitting}
          placeholder="Digite sua tradução aqui..."
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          className="w-full resize-none rounded-2xl bg-[var(--color-surface-raised)] px-6 py-5 text-base font-semibold outline-none transition-all duration-300 ring-1 shadow-inner leading-relaxed"
          style={{
            borderColor: 
              answerStatus === 'correct'
                ? 'var(--color-success)'
                : answerStatus === 'soft' || answerStatus === 'accent-warning'
                  ? 'var(--color-vocab)'
                  : answerStatus === 'wrong'
                    ? 'var(--color-error)'
                    : 'var(--color-border)',
            boxShadow: 
              answerStatus === 'correct'
                ? '0 0 15px color-mix(in srgb, var(--color-success) 5%, transparent), inset 0 2px 4px color-mix(in srgb, var(--color-shadow) 5%, transparent)'
                : answerStatus === 'soft' || answerStatus === 'accent-warning'
                  ? '0 0 15px color-mix(in srgb, var(--color-vocab) 5%, transparent), inset 0 2px 4px color-mix(in srgb, var(--color-shadow) 5%, transparent)'
                  : answerStatus === 'wrong'
                    ? '0 0 15px color-mix(in srgb, var(--color-error) 5%, transparent), inset 0 2px 4px color-mix(in srgb, var(--color-shadow) 5%, transparent)'
                    : 'inset 0 2px 4px color-mix(in srgb, var(--color-shadow) 2%, transparent)',
            color: 'var(--color-text-primary)',
            caretColor: 'var(--color-primary)',
          }}
          onFocus={(e) => {
            if (!isAnswered && !isSubmitting) {
              e.target.style.borderColor = 'var(--color-primary)';
            }
          }}
          onBlur={(e) => {
            if (!isAnswered && !isSubmitting) {
              e.target.style.borderColor = 'var(--color-border)';
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />
        
        {isSubmitting && (
          <div className="absolute inset-x-0 bottom-4 flex justify-center animate-in fade-in duration-300">
            <div
              className="flex items-center gap-2 rounded-full px-3.5 py-1 shadow-sm ring-1 ring-text-primary/5"
              style={{ backgroundColor: 'var(--color-surface)' }}
            >
              <Loader2 size={12} className="animate-spin text-[var(--color-primary)]" />
              <span className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-muted)]">Verificando...</span>
            </div>
          </div>
        )}
      </div>

      {/* Accent helper keyboard for French */}
      {!isAnswered && language === 'fr' && (
        <div className="flex items-center gap-1.5 flex-wrap px-1 animate-in fade-in duration-300">
          {frenchAccents.map((char) => (
            <button
              key={char}
              type="button"
              onClick={() => insertAccent(char)}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] text-sm font-semibold text-[var(--color-text-primary)] transition-all duration-100 hover:bg-[var(--color-surface-raised)] hover:scale-105 active:scale-95 shadow-sm"
            >
              {char}
            </button>
          ))}
        </div>
      )}

      {/* Accent warning */}
      {isAnswered && answerStatus === 'accent-warning' && (
        <div className="p-4.5 rounded-xl bg-warning/10 border border-warning/20 animate-in fade-in zoom-in-95 duration-300">
          <p className="text-[10px] font-black uppercase tracking-wider text-warning mb-1 opacity-90">
            Quase lá! Atenção aos acentos:
          </p>
          <p className="text-sm font-bold text-[var(--color-text-primary)] italic">
            {data.target_translation}
          </p>
        </div>
      )}

      {/* Soft accept — meaning OK, form notes */}
      {/* Correct, with optional "more natural" tips in yellow */}
      {isAnswered && answerStatus === 'correct' && (
        <TranslationSuggestionBox corrections={corrections} />
      )}

      {isAnswered && answerStatus === 'soft' && (
        <div className="flex flex-col gap-3 animate-in fade-in slide-in-from-top-2 duration-400">
          <div className="p-4.5 rounded-xl bg-warning/10 border border-warning/20">
            <p className="text-[10px] font-black uppercase tracking-wider text-warning mb-1.5">
              Aceita — com correções na sua frase
            </p>
            {aiNote && (
              <p className="text-sm font-medium leading-relaxed text-[var(--color-text-secondary)] whitespace-pre-line mb-2">
                {aiNote}
              </p>
            )}
            {corrections.length > 0 && (
              <div className="mb-3">
                <TranslationCorrectionList corrections={corrections} />
              </div>
            )}
            <p className="text-[10px] font-black uppercase tracking-wider text-warning/80 mb-1">
              Sua frase corrigida
            </p>
            <p className="text-sm font-semibold text-[var(--color-text-primary)] italic leading-relaxed">
              {correctedSentence || data.target_translation}
            </p>
          </div>
        </div>
      )}

      {/* Correct answer display on wrong */}
      {isAnswered && answerStatus === 'wrong' && (
        <div className="flex flex-col gap-4.5 animate-in fade-in slide-in-from-top-2 duration-400">
          <div className="p-4.5 rounded-xl bg-[var(--color-error-bg)]/30 border border-[var(--color-error)]/20">
            <div className="flex items-center gap-2 mb-1.5">
              <XCircle size={15} className="text-[var(--color-error)]" />
              <span className="text-[10px] font-black uppercase tracking-wider text-[var(--color-error)] opacity-70">
                Resposta sugerida:
              </span>
            </div>
            <p className="text-base font-semibold text-[var(--color-text-primary)] leading-relaxed italic pl-0.5">
              {correctedSentence || data.target_translation}
            </p>
          </div>
          
          {(aiNote || corrections.length > 0) && (
            <div 
              className="rounded-xl p-4.5 border-l-4 border-warning/40"
              style={{ backgroundColor: 'var(--color-surface-raised)' }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb size={15} className="text-warning" />
                <span className="text-[10px] font-black uppercase tracking-wider text-[var(--color-text-muted)]">
                  Análise
                </span>
              </div>
              {aiNote && (
                <p className="text-sm font-medium leading-relaxed text-[var(--color-text-secondary)]">
                  {aiNote}
                </p>
              )}
              {corrections.length > 0 && (
                <div className={aiNote ? 'mt-3 border-t border-[var(--color-border)] pt-3' : ''}>
                  <TranslationCorrectionList corrections={corrections} />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Optional hint (collapsible) */}
      {showHint && (
        <div className="flex flex-col gap-2.5 mt-1">
          <button
            type="button"
            onClick={() => setHintOpen((o) => !o)}
            className="flex items-center gap-1.5 text-xs font-bold text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors uppercase tracking-widest group"
          >
            <div className={`transition-transform duration-300 ${hintOpen ? 'rotate-180' : ''}`}>
              <ChevronDown size={14} />
            </div>
            {hintOpen ? 'Esconder ajuda' : 'Precisa de uma dica?'}
          </button>
          
          {hintOpen && (
            <div className="p-4.5 rounded-xl bg-[var(--color-primary-light)] border border-[var(--color-primary)]/10 animate-in slide-in-from-top-2 duration-300">
              <p className="text-xs italic leading-relaxed text-[var(--color-primary-dark)]">
                {data.hint}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
