'use client';

import { useState, useRef, useEffect } from 'react';
import { Mic, Square, Loader2, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { AudioPlayerButton } from './AudioPlayerButton';
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder';
import { transcribeSpeech } from '@/app/actions/transcribeSpeech';
import { incrementProductionStats } from '@/services/firestore';
import { CantSpeakNowButton } from './CantSpeakNowButton';
import { recordOralExerciseOutcome } from '@/lib/oralExerciseTracking';
import { useAuthStore } from '@/store/authStore';
import type { SpeakRepeatData, SupportedLanguage } from '@/types';

interface SpeakRepeatExerciseProps {
  data: SpeakRepeatData;
  language: SupportedLanguage;
  strictMode?: boolean;
  onAnswer: (correct: boolean) => void;
  answered: boolean;
  setIsExerciseReady: (ready: boolean) => void;
  submitTrigger: number;
}

function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function similarity(target: string, transcript: string): number {
  const tWords = normalizeText(target).split(' ');
  const rWords = new Set(normalizeText(transcript).split(' '));
  const matches = tWords.filter((w) => rWords.has(w)).length;
  return matches / Math.max(tWords.length, 1);
}

function missingWords(target: string, transcript: string): string[] {
  const rWords = new Set(normalizeText(transcript).split(' '));
  return normalizeText(target).split(' ').filter((w) => w && !rWords.has(w));
}

type Phase = 'idle' | 'requesting-mic' | 'recording' | 'transcribing' | 'review' | 'answered';

export function SpeakRepeatExercise({
  data,
  language,
  strictMode = false,
  onAnswer,
  answered,
  setIsExerciseReady,
  submitTrigger
}: SpeakRepeatExerciseProps) {
  const { user } = useAuthStore();
  const threshold = strictMode ? 0.9 : 0.85;
  const recorder = useVoiceRecorder();
  const hasSpeechAPI = recorder.isSupported;
  const [phase, setPhase] = useState<Phase>(answered ? 'answered' : 'idle');
  const [transcript, setTranscript] = useState('');
  const [recordError, setRecordError] = useState('');

  const isCorrect = transcript ? similarity(data.text, transcript) >= threshold : null;
  const missed = transcript ? missingWords(data.text, transcript) : [];

  // Notify parent of readiness
  useEffect(() => {
    if (phase !== 'answered') {
      setIsExerciseReady(phase === 'review' || !hasSpeechAPI || !!recordError);
    } else {
      setIsExerciseReady(false);
    }
  }, [phase, hasSpeechAPI, recordError, setIsExerciseReady]);

  // Listen for global submit. Ignore the trigger value present at mount —
  // it may already be > 0 from a previously-submitted exercise on the same page,
  // which would otherwise auto-submit this exercise before the user records.
  const initialSubmitTriggerRef = useRef(submitTrigger);
  useEffect(() => {
    if (submitTrigger === initialSubmitTriggerRef.current) return;
    if (phase !== 'answered') {
      submit(isCorrect ?? true, phase !== 'review');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitTrigger]);

  useEffect(() => {
    if (answered) setPhase('answered');
  }, [answered]);

  async function startRecording() {
    if (phase === 'recording' || phase === 'transcribing' || phase === 'answered') return;
    setRecordError('');
    setTranscript('');
    setPhase('requesting-mic');
    await recorder.start();
    if (recorder.error) {
      setPhase('idle');
      setRecordError(recorder.error);
      return;
    }
    setPhase('recording');
  }

  async function stopRecording() {
    if (phase !== 'recording') return;
    setPhase('transcribing');
    const blob = await recorder.stop();
    if (!blob) {
      setPhase('idle');
      setRecordError(recorder.error || 'Nenhuma fala detectada. Tente de novo.');
      return;
    }
    try {
      const form = new FormData();
      form.append('file', blob, 'utterance.webm');
      form.append('language', language);
      form.append('prompt', data.text);
      const result = await transcribeSpeech(form);
      if ('error' in result) {
        setPhase('idle');
        setRecordError(result.error);
        return;
      }
      setTranscript(result.text.trim());
      setPhase('review');
    } catch (err) {
      console.error('[SpeakRepeatExercise] transcription failed:', err);
      setPhase('idle');
      setRecordError('Erro ao transcrever. Tente de novo.');
    }
  }

  function submit(correct: boolean, skipped = false) {
    if (phase === 'recording') {
      void recorder.stop();
    }
    setPhase('answered');
    if (user) {
      incrementProductionStats(user.uid, 'oral', correct).catch(console.error);
      recordOralExerciseOutcome(user.uid, skipped ? 'skipped' : 'completed');
    }
    onAnswer(correct);
  }

  const canRetry = Boolean(transcript) && phase === 'review';

  return (
    <div className="flex flex-col gap-8">
      {/* Instruction */}
      <div className="flex items-center gap-3 px-1 opacity-70">
        <span className="h-px w-6 bg-[var(--color-border)]" />
        <p className="text-xs font-medium italic text-[var(--color-text-muted)]">
          Ouça a frase e repita em voz alta:
        </p>
      </div>

      {/* Sentence card — the listen button sits next to the sentence it plays */}
      <div
        className="rounded-xl p-6 bg-[var(--color-surface-raised)]/30 border border-[var(--color-border)] space-y-3"
      >
        <div className="flex items-start gap-3.5">
          <div className="shrink-0 pt-0.5">
            <AudioPlayerButton text={data.text} language={language} size="md" />
          </div>
          <p className="font-display text-2xl font-bold leading-relaxed text-[var(--color-text-primary)]">
            {data.text}
          </p>
        </div>
        {data.translation?.trim() ? (
          <p className="text-xs font-medium italic text-[var(--color-text-muted)] opacity-70 border-l-2 border-[var(--color-primary)]/20 pl-4">
            {data.translation}
          </p>
        ) : null}
      </div>

      {/* Audio & Record Controls */}
      <div className="flex items-center gap-4 px-1 empty:hidden">
        {phase === 'idle' && hasSpeechAPI && (
          <button
            type="button"
            onClick={startRecording}
            className="flex items-center gap-2.5 rounded-xl px-5 py-2.5 text-sm font-bold text-on-accent transition-all duration-300 active:scale-95 shadow-sm"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            <Mic size={16} />
            <span>Gravar Voz</span>
          </button>
        )}

        {/* Only after a recording: redo it if it did not come out well */}
        {canRetry && (
          <button
            type="button"
            onClick={startRecording}
            className="flex items-center gap-2.5 rounded-xl px-5 py-2.5 text-sm font-bold border border-[var(--color-border)] bg-[var(--color-surface-raised)] text-[var(--color-text-primary)] transition-all duration-200 hover:border-[var(--color-primary)]/40 active:scale-95"
          >
            <RefreshCw size={15} />
            <span>Refazer gravação</span>
          </button>
        )}

        {/* Crossed-out mic = "não posso falar agora": replaces the old "Pular" */}
        {(phase === 'idle' || phase === 'review') && hasSpeechAPI && (
          <CantSpeakNowButton onSkip={() => submit(isCorrect ?? true, true)} />
        )}

        {phase === 'requesting-mic' && (
          <div
            className="flex items-center gap-2.5 rounded-xl px-5 py-2.5 text-sm font-semibold"
            style={{ backgroundColor: 'var(--color-surface-raised)', color: 'var(--color-text-secondary)' }}
          >
            <Loader2 size={14} className="animate-spin" />
            <span>Liberando microfone…</span>
          </div>
        )}

        {phase === 'recording' && (
          <button
            type="button"
            onClick={stopRecording}
            className="flex items-center gap-2.5 rounded-xl px-5 py-2.5 text-sm font-bold text-on-accent transition-all duration-300 active:scale-95 shadow-sm"
            style={{ backgroundColor: 'var(--color-error)' }}
          >
            <span className="h-2 w-2 rounded-full bg-light animate-pulse" />
            <span>Gravando</span>
            <Square size={12} fill="currentColor" />
            <span>Parar</span>
          </button>
        )}

        {phase === 'transcribing' && (
          <div
            className="flex items-center gap-2.5 rounded-xl px-5 py-2.5 text-sm font-semibold"
            style={{ backgroundColor: 'var(--color-surface-raised)', color: 'var(--color-text-secondary)' }}
          >
            <Loader2 size={14} className="animate-spin" />
            <span>Analisando (Whisper)…</span>
          </div>
        )}
      </div>

      {/* Record error */}
      {recordError && (
        <div className="p-3 rounded-lg bg-error-bg border border-error/30 animate-in fade-in duration-300">
          <p className="text-[11px] font-medium text-error">
            {recordError}
          </p>
        </div>
      )}

      {/* Transcript preview after recording — verify via footer "Verificar" */}
      {phase === 'review' && (
        <div className="flex flex-col gap-5 animate-in slide-in-from-bottom-2 duration-500">
          <div
            className="flex items-start gap-4 rounded-xl p-5 bg-[var(--color-surface-raised)]/50 border border-[var(--color-border)]"
          >
            <div className="mt-1">
              {isCorrect
                ? <CheckCircle size={20} className="text-[var(--color-success)]" />
                : <XCircle size={20} className="text-[var(--color-error)]" />}
            </div>
            <div className="flex-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-muted)] mb-1 opacity-60">Você disse:</p>
              <p className="text-base font-semibold text-[var(--color-text-primary)] leading-relaxed italic">&ldquo;{transcript}&rdquo;</p>
              {missed.length > 0 && !isCorrect && (
                <p className="text-xs text-[var(--color-error)] mt-2">
                  Palavras faltando: {missed.join(', ')}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Final Answered State Feedback */}
      {phase === 'answered' && transcript && (
        <div
          className="flex items-start gap-4 rounded-xl p-5 bg-[var(--color-surface-raised)]/30 border border-[var(--color-border)]/50 opacity-80"
        >
          <div className="mt-1">
            {isCorrect
              ? <CheckCircle size={18} className="text-[var(--color-success)]" />
              : <XCircle size={18} className="text-[var(--color-error)]" />}
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-[var(--color-text-muted)] mb-1 opacity-60">Sua fala registrada:</p>
            <p className="text-sm font-semibold text-[var(--color-text-primary)] italic leading-relaxed">&ldquo;{transcript}&rdquo;</p>
          </div>
        </div>
      )}
    </div>
  );
}
