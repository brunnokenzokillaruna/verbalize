'use client';

import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUp, Loader2, RotateCcw, X } from 'lucide-react';
import { Tuca } from '@/components/mascot/Tuca';
import { askLessonTutor } from '@/app/actions/askLessonTutor';
import { TUTOR_LIMITS, type TutorMessage } from '@/lib/lessonTutor/context';
import type { SupportedLanguage } from '@/types';

interface LessonTutorChatProps {
  open: boolean;
  onClose: () => void;
  language: SupportedLanguage;
  /** Changes when a new lesson starts: the conversation starts over. */
  lessonKey: string;
  /** Lesson facts and the current screen (buildLessonTutorContext), read at send time. */
  getContext: () => string;
}

const STARTERS = [
  'Explica esta tela de um jeito mais simples',
  'Me dá mais um exemplo',
  'Por que é assim e não de outro jeito?',
];

const FOLLOW_UPS = ['Ainda não entendi', 'Me dá outro exemplo', 'Entendi!'];

const LIST_ITEM = /^\s*([-*•]|\d+[.)])\s+/;

/** **bold** and *italic* inside a line. */
function renderInline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-bold text-text-primary">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** Paragraphs and "- " lists, the only formatting the tutor is asked to use. */
function TutorText({ text }: { text: string }) {
  // Group lines into runs: a list run, or a paragraph run (blank lines split paragraphs).
  const runs: Array<{ list: boolean; lines: string[] }> = [];
  for (const raw of text.split('\n')) {
    if (!raw.trim()) {
      runs.push({ list: false, lines: [] });
      continue;
    }
    const isItem = LIST_ITEM.test(raw);
    const last = runs[runs.length - 1];
    if (last && last.list === isItem && last.lines.length > 0) last.lines.push(raw);
    else runs.push({ list: isItem, lines: [raw] });
  }
  return (
    <div className="flex flex-col gap-2.5">
      {runs
        .filter((r) => r.lines.length > 0)
        .map((run, ri) =>
          run.list ? (
            <ul key={ri} className="flex flex-col gap-1.5 pl-1">
              {run.lines.map((l, li) => (
                <li key={li} className="flex gap-2">
                  <span aria-hidden className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  <span>{renderInline(l.replace(LIST_ITEM, ''))}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p key={ri}>
              {run.lines.map((l, li) => (
                <Fragment key={li}>
                  {li > 0 && <br />}
                  {renderInline(l)}
                </Fragment>
              ))}
            </p>
          ),
        )}
    </div>
  );
}

/**
 * "Tirar dúvida": a chat over the lesson. The learner asks anything about the
 * screen they are on (or the language in general) and the tutor answers simply,
 * then checks they understood. The conversation lasts for the whole lesson.
 */
export function LessonTutorChat({ open, onClose, language, lessonKey, getContext }: LessonTutorChatProps) {
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const requestRef = useRef(0);

  // New lesson → new conversation.
  useEffect(() => {
    requestRef.current++;
    setMessages([]);
    setDraft('');
    setIsSending(false);
    setFailed(false);
  }, [lessonKey]);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, isSending, failed, open]);

  const send = useCallback(
    async (history: TutorMessage[]) => {
      const id = ++requestRef.current;
      setIsSending(true);
      setFailed(false);
      const result = await askLessonTutor({ language, context: getContext(), messages: history }).catch(
        () => ({ reply: '', error: 'TUTOR_FAILED' as const }),
      );
      if (id !== requestRef.current) return;
      setIsSending(false);
      if (result.reply) {
        setMessages([...history, { role: 'tutor', text: result.reply }]);
      } else {
        setFailed(true);
      }
    },
    [language, getContext],
  );

  const ask = useCallback(
    (text: string) => {
      const question = text.trim().slice(0, TUTOR_LIMITS.questionChars);
      if (!question || isSending) return;
      const history: TutorMessage[] = [...messages, { role: 'user', text: question }];
      setMessages(history);
      setDraft('');
      void send(history);
    },
    [messages, isSending, send],
  );

  const retry = useCallback(() => {
    if (isSending || messages[messages.length - 1]?.role !== 'user') return;
    void send(messages);
  }, [isSending, messages, send]);

  const lastIsTutor = messages[messages.length - 1]?.role === 'tutor';

  return (
    <div
      className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none invisible'}`}
      aria-hidden={!open}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Fechar dúvidas"
        onClick={onClose}
        className={`absolute inset-0 bg-text-primary/30 transition-opacity duration-200 ${open ? 'opacity-100' : 'opacity-0'}`}
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="lesson-tutor-title"
        className={`absolute inset-x-0 bottom-0 flex h-[85dvh] flex-col overflow-hidden rounded-t-3xl border border-border bg-bg shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none sm:inset-y-0 sm:left-auto sm:right-0 sm:h-auto sm:w-[420px] sm:rounded-none sm:rounded-l-3xl ${
          open ? 'translate-y-0 sm:translate-x-0' : 'translate-y-full sm:translate-y-0 sm:translate-x-full'
        }`}
      >
        <header className="flex items-center gap-3 border-b border-border px-4 py-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-primary-light">
            <Tuca variant="cabeca" size={44} expression="feliz" motion={isSending ? 'falar' : 'nenhum'} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="lesson-tutor-title" className="text-[16px] font-bold leading-tight text-text-primary">
              Tirar dúvida com o Tuca
            </h2>
            <p className="truncate text-[13px] leading-tight text-text-secondary">
              Pergunte sobre esta tela ou qualquer coisa da lição
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border bg-surface text-text-secondary transition-colors hover:bg-surface-raised hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
          {messages.length === 0 ? (
            <div className="flex flex-col gap-4">
              <Tuca expression="piscadinha" motion="acenar" size={96} className="mx-auto" />
              <div className="rounded-2xl rounded-tl-md bg-surface px-4 py-3 text-[15px] leading-relaxed text-text-secondary shadow-sm">
                Oi! Travou em alguma coisa? Pergunte do seu jeito, sem vergonha nenhuma. Por exemplo:{' '}
                <span className="font-semibold text-text-primary">
                  {language === 'fr'
                    ? '“qual a diferença entre j’aurais e j’avais?”'
                    : '“qual a diferença entre would e will?”'}
                </span>
                . Explico quantas vezes precisar, até fazer sentido para você.
              </div>
              <div className="flex flex-wrap gap-2">
                {STARTERS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => ask(s)}
                    className="rounded-full border border-border bg-surface px-3.5 py-2 text-left text-[14px] font-semibold text-text-primary transition-colors hover:border-primary hover:bg-primary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ol className="flex flex-col gap-3">
              {messages.map((m, i) => (
                <li key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={
                      m.role === 'user'
                        ? 'max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-[15px] leading-relaxed text-white'
                        : 'max-w-[92%] rounded-2xl rounded-tl-md bg-surface px-4 py-3 text-[15px] leading-relaxed text-text-secondary shadow-sm'
                    }
                  >
                    {m.role === 'user' ? m.text : <TutorText text={m.text} />}
                  </div>
                </li>
              ))}
              {isSending && (
                <li className="flex justify-start">
                  <div className="flex items-center gap-2 rounded-2xl rounded-tl-md bg-surface py-1.5 pl-1.5 pr-4 text-[14px] text-text-muted shadow-sm">
                    <Tuca variant="cabeca" size={36} expression="pensativo" motion="pensar" />
                    Deixa eu pensar…
                  </div>
                </li>
              )}
              {failed && !isSending && (
                <li className="flex flex-col items-start gap-2">
                  <p className="rounded-xl bg-error-bg px-3.5 py-2.5 text-[14px] font-semibold text-error">
                    Ih, me enrolei e não consegui responder agora.
                  </p>
                  <button
                    type="button"
                    onClick={retry}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-2 text-[14px] font-semibold text-text-primary hover:bg-surface-raised"
                  >
                    <RotateCcw size={15} /> Tentar de novo
                  </button>
                </li>
              )}
            </ol>
          )}
        </div>

        {lastIsTutor && !isSending && (
          <div className="flex flex-wrap gap-2 px-4 pb-2">
            {FOLLOW_UPS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => ask(s)}
                className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-[14px] font-semibold text-text-primary transition-colors hover:border-primary hover:bg-primary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <form
          className="flex items-end gap-2 border-t border-border px-3 pt-3"
          style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
          onSubmit={(e) => {
            e.preventDefault();
            ask(draft);
          }}
        >
          <label htmlFor="lesson-tutor-input" className="sr-only">
            Sua dúvida
          </label>
          <textarea
            id="lesson-tutor-input"
            ref={inputRef}
            value={draft}
            rows={1}
            maxLength={TUTOR_LIMITS.questionChars}
            placeholder="Escreva sua dúvida…"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                ask(draft);
              }
            }}
            className="max-h-32 min-h-[44px] flex-1 resize-none rounded-2xl border border-border bg-surface px-4 py-2.5 text-[16px] leading-snug text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            style={{ fieldSizing: 'content' } as React.CSSProperties}
          />
          <button
            type="submit"
            disabled={!draft.trim() || isSending}
            aria-label="Enviar dúvida"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-white transition-colors hover:bg-primary-dark disabled:bg-surface-raised disabled:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            {isSending ? <Loader2 size={18} className="animate-spin motion-reduce:animate-none" /> : <ArrowUp size={20} strokeWidth={2.5} />}
          </button>
        </form>
      </section>
    </div>
  );
}
