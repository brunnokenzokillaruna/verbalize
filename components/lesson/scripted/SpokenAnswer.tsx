'use client';

import { useCallback, useState } from 'react';
import { Keyboard, Loader2, Mic, Square } from 'lucide-react';
import { evaluateFreeResponse } from '@/app/actions/evaluateFreeResponse';
import { useOralProduction } from '@/hooks/useOralProduction';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import type { EvaluateFreeResponseResult } from '@/lib/evaluateFreeResponse/types';
import { markSpontaneousProductionAccepted } from '@/lib/sessionProductionTracking';
import { incrementProductionStats } from '@/services/firestore';
import { useAuthStore } from '@/store/authStore';
import { useLessonStore } from '@/store/lessonStore';
import type { SupportedLanguage } from '@/types';
import { FOCUS_RING, QUIET_BUTTON, TucaSays } from './ui';

export interface AcceptedAnswer {
  said: string;
  /** A better way to say it, when there is one. */
  polished?: string;
}

interface SpokenAnswerProps {
  language: SupportedLanguage;
  /** What the learner has to say (PT-BR). */
  task: string;
  /** Model answers: said word for word, they are accepted without asking the AI. */
  models: string[];
  criteria: string;
  promptLine?: string;
  context: string[];
  help: string;
  color: string;
  onAccept: (answer: AcceptedAnswer) => void;
  onRefuse: (said: string) => void;
  /** The learner saw the model and moves on without an accepted answer. */
  onGiveUp: () => void;
}

const plain = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’]/g, "'")
    .replace(/[^\p{L}\p{N}' ]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Answer out loud or by typing, with feedback, a hint and a way out. */
export function SpokenAnswer({
  language,
  task,
  models,
  criteria,
  promptLine,
  context,
  help,
  color,
  onAccept,
  onRefuse,
  onGiveUp,
}: SpokenAnswerProps) {
  const { play } = useSoundEffects();
  const user = useAuthStore((s) => s.user);
  const speakingDisabled = useLessonStore((s) => s.speakingDisabled);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const [refused, setRefused] = useState<EvaluateFreeResponseResult | null>(null);
  const [failure, setFailure] = useState('');

  const evaluate = useCallback(
    async (said: string): Promise<EvaluateFreeResponseResult> => {
      const exact = models.some((m) => plain(m) === plain(said));
      const result: EvaluateFreeResponseResult = exact
        ? { isCorrect: true, feedback: '' }
        : await evaluateFreeResponse({
            transcript: said,
            intent: task,
            language,
            previousContext: context,
            promptLine,
            expectedLine: models[0],
            evaluationCriteria: criteria,
          });
      if (result.error) return result;
      if (result.isCorrect) {
        play('correct');
        const better = result.correctedSentence?.trim();
        onAccept({ said, polished: better && plain(better) !== plain(said) ? better : undefined });
      } else {
        play('incorrect');
        setRefused(result);
        onRefuse(said);
      }
      return result;
    },
    [models, task, language, context, promptLine, criteria, play, onAccept, onRefuse],
  );

  /** An accepted spoken answer counts for the learner's weekly speaking total. */
  const evaluateSpoken = useCallback(
    async (said: string) => {
      const result = await evaluate(said);
      if (user && result.isCorrect && !result.error) {
        incrementProductionStats(user.uid, 'oralSpontaneous', true).catch(console.error);
        markSpontaneousProductionAccepted('oralSpontaneous');
      }
      return result;
    },
    [evaluate, user],
  );

  const oral = useOralProduction({
    language,
    transcriptionPrompt: models[0],
    evaluate: evaluateSpoken,
  });
  const canSpeak = oral.hasSpeechAPI && !speakingDisabled;
  const byKeyboard = typing || !canSpeak;
  const busy =
    sending ||
    oral.phase === 'transcribing' ||
    oral.phase === 'evaluating' ||
    oral.phase === 'requesting-mic';
  const recording = oral.phase === 'recording';

  async function send() {
    const said = draft.trim();
    if (!said || busy) return;
    setSending(true);
    setFailure('');
    setRefused(null);
    try {
      const result = await evaluate(said);
      if (result.error) setFailure(result.feedback);
    } catch {
      setFailure('Não consegui conferir a resposta. Verifique a internet e tente de novo.');
    } finally {
      setSending(false);
    }
  }

  function toggleRecording() {
    if (recording) return void oral.stopRecording();
    setRefused(null);
    void oral.startRecording();
  }

  const error = failure || oral.recordError;

  return (
    <div className="flex flex-col gap-4">
      {byKeyboard ? (
        <form
          className="flex flex-col gap-2.5 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            lang={language}
            maxLength={300}
            autoComplete="off"
            autoCapitalize="sentences"
            aria-label="Sua resposta em francês"
            placeholder="Escreva em francês"
            className={`border-border-strong bg-surface text-text-primary placeholder:text-text-secondary min-h-12 min-w-0 flex-1 rounded-xl border-2 px-4 text-[17px] ${FOCUS_RING}`}
          />
          <button
            type="submit"
            disabled={!draft.trim() || busy}
            className={`text-branco min-h-12 rounded-xl px-6 text-[16px] font-bold disabled:opacity-60 ${FOCUS_RING}`}
            style={{ backgroundColor: color }}
          >
            {sending ? 'Conferindo…' : 'Responder'}
          </button>
        </form>
      ) : (
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={toggleRecording}
            disabled={busy}
            aria-label={recording ? 'Parar de gravar' : 'Falar a resposta'}
            className={`text-branco grid h-20 w-20 place-items-center rounded-full shadow-lg ${FOCUS_RING}`}
            style={{ backgroundColor: color }}
          >
            {busy ? (
              <Loader2 size={32} className="animate-spin" />
            ) : recording ? (
              <Square size={28} fill="currentColor" />
            ) : (
              <Mic size={34} />
            )}
          </button>
          <p role="status" className="text-text-primary text-[16px] font-semibold">
            {busy
              ? 'Conferindo…'
              : recording
                ? 'Gravando. Toque para terminar'
                : refused
                  ? 'Tentar de novo'
                  : 'Toque e fale'}
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="bg-error-bg text-text-primary rounded-xl px-4 py-3 text-[15px]">
          {error}
        </p>
      )}
      {refused && !busy && !recording && (
        <TucaSays expression="quase">
          {!byKeyboard && oral.transcript && (
            <span className="block">Eu ouvi: “{oral.transcript}”.</span>
          )}
          {refused.feedback}
        </TucaSays>
      )}
      {showHelp && !showModel && (
        <TucaSays>
          Comece com <strong lang={language}>{help}</strong>
        </TucaSays>
      )}
      {showModel && (
        <TucaSays expression="feliz">
          Você pode dizer: <strong lang={language}>{models[0]}</strong>
        </TucaSays>
      )}

      <div className="flex flex-wrap justify-center gap-2.5">
        {!showHelp && !showModel && (
          <button type="button" className={QUIET_BUTTON} onClick={() => setShowHelp(true)}>
            Ver uma ajuda
          </button>
        )}
        {(showHelp || refused) && !showModel && (
          <button type="button" className={QUIET_BUTTON} onClick={() => setShowModel(true)}>
            Ver a resposta
          </button>
        )}
        {showModel && (
          <button
            type="button"
            className={QUIET_BUTTON}
            onClick={onGiveUp}
            disabled={busy || recording}
          >
            Seguir
          </button>
        )}
        {canSpeak && !recording && !busy && (
          <button
            type="button"
            className={`${QUIET_BUTTON} inline-flex items-center gap-2`}
            onClick={() => setTyping((v) => !v)}
          >
            {typing ? <Mic size={17} aria-hidden /> : <Keyboard size={17} aria-hidden />}
            {typing ? 'Prefiro falar' : 'Prefiro digitar'}
          </button>
        )}
      </div>
    </div>
  );
}
