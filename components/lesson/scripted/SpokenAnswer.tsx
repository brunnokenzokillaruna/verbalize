'use client';

import { useCallback, useState } from 'react';
import { Keyboard, Loader2, Mic, SendHorizontal } from 'lucide-react';
import { evaluateFreeResponse } from '@/app/actions/evaluateFreeResponse';
import { useOralProduction } from '@/hooks/useOralProduction';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import type { EvaluateFreeResponseResult } from '@/lib/evaluateFreeResponse/types';
import { markSpontaneousProductionAccepted } from '@/lib/sessionProductionTracking';
import { incrementProductionStats } from '@/services/firestore';
import { useAuthStore } from '@/store/authStore';
import { useLessonStore } from '@/store/lessonStore';
import type { SupportedLanguage } from '@/types';
import { MicRow } from './MicRow';
import { BUTTON_PAIR, FOCUS_RING, QUIET_BUTTON, TucaSays } from './ui';

export interface AcceptedAnswer {
  said: string;
  /** A better way to say it, when there is one. */
  polished?: string;
  /** The learner looked at the answer instead of finding it. */
  helped?: boolean;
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
      setFailure('Ih, não consegui conferir a resposta. Veja a internet e tente de novo.');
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

  const helpButton = showModel ? (
    <button type="button" className={QUIET_BUTTON} onClick={onGiveUp} disabled={busy || recording}>
      Seguir
    </button>
  ) : showHelp ? (
    <button type="button" className={QUIET_BUTTON} onClick={() => setShowModel(true)}>
      Ver a resposta
    </button>
  ) : (
    <button type="button" className={QUIET_BUTTON} onClick={() => setShowHelp(true)}>
      Uma ajuda
    </button>
  );
  const modeButton = canSpeak && (
    <button
      type="button"
      className={`${QUIET_BUTTON} inline-flex items-center justify-center gap-1.5`}
      disabled={busy || recording}
      onClick={() => setTyping((v) => !v)}
    >
      {typing ? <Mic size={17} aria-hidden /> : <Keyboard size={17} aria-hidden />}
      {typing ? 'Falar' : 'Digitar'}
    </button>
  );

  return (
    <div className="flex flex-col gap-3">
      {byKeyboard ? (
        <>
          <form
            className="flex gap-2"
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
              className={`border-border-strong bg-surface text-text-primary placeholder:text-text-secondary min-h-12 min-w-0 flex-1 rounded-xl border-2 px-3 text-[17px] ${FOCUS_RING}`}
            />
            <button
              type="submit"
              disabled={!draft.trim() || busy}
              aria-label={sending ? 'Conferindo' : 'Responder'}
              className={`text-branco grid min-h-12 w-14 shrink-0 place-items-center rounded-xl disabled:opacity-60 ${FOCUS_RING}`}
              style={{ backgroundColor: color }}
            >
              {sending ? (
                <Loader2 size={22} className="animate-spin" />
              ) : (
                <SendHorizontal size={22} />
              )}
            </button>
          </form>
          <div className={BUTTON_PAIR}>
            {helpButton}
            {modeButton}
          </div>
        </>
      ) : (
        <MicRow
          label={recording ? 'Parar de gravar' : 'Falar a resposta'}
          status={
            busy
              ? 'Conferindo…'
              : recording
                ? 'Gravando. Toque para terminar'
                : refused
                  ? 'Tentar de novo'
                  : 'Toque e fale'
          }
          color={color}
          busy={busy}
          recording={recording}
          onToggle={toggleRecording}
          left={helpButton}
          right={modeButton}
        />
      )}

      {error && (
        <TucaSays expression="quase">
          <span role="alert">{error}</span>
        </TucaSays>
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
          Eu começo e você termina: <strong lang={language}>{help}</strong>
        </TucaSays>
      )}
      {showModel && (
        <TucaSays expression="feliz" tone="info">
          Sem problema! Dá para dizer assim: <strong lang={language}>{models[0]}</strong>
        </TucaSays>
      )}
    </div>
  );
}
