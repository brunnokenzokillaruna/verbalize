'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Flag } from 'lucide-react';
import { reportLessonError } from '@/app/actions/lessonScripts';
import { useAuthStore } from '@/store/authStore';
import { FOCUS_RING, QUIET_BUTTON } from './ui';

/** "Achei um erro": the learner's words go to the next check of this lesson. */
export function ReportError({
  lessonId,
  version,
  stage,
}: {
  lessonId: string;
  version: number;
  stage: string;
}) {
  const user = useAuthStore((s) => s.user);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');

  async function send() {
    if (!user || note.trim().length < 3) return;
    setStatus('sending');
    try {
      const idToken = await user.getIdToken();
      const { saved } = await reportLessonError({ idToken, lessonId, version, stage, note });
      setStatus(saved ? 'sent' : 'failed');
    } catch {
      setStatus('failed');
    }
  }

  function close() {
    setOpen(false);
    if (status !== 'sent') return;
    setStatus('idle');
    setNote('');
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Achei um erro"
        title="Achei um erro"
        className={`border-border-strong text-text-secondary hover:border-primary grid h-14 w-12 shrink-0 place-items-center rounded-2xl border transition-colors ${FOCUS_RING}`}
      >
        <Flag size={20} aria-hidden />
      </button>
      {open && (
        <Dialog onClose={close}>
          {status === 'sent' ? (
            <>
              <p role="status" className="text-text-primary text-[17px]">
                Recebido, obrigado! Vamos conferir esta parte da lição.
              </p>
              <button type="button" onClick={close} className={QUIET_BUTTON}>
                Voltar à lição
              </button>
            </>
          ) : (
            <form
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                void send();
              }}
            >
              <label
                htmlFor="lesson-error-note"
                className="text-text-primary text-[17px] font-bold"
              >
                Achou um erro? Conte o que está errado.
              </label>
              <textarea
                id="lesson-error-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={300}
                rows={3}
                placeholder="Ex.: a tradução de “le sel” está errada"
                className={`border-border-strong bg-bg text-text-primary placeholder:text-text-secondary rounded-xl border-2 px-3 py-2 text-[16px] ${FOCUS_RING}`}
              />
              {status === 'failed' && (
                <p role="alert" className="text-error text-[15px]">
                  Não consegui enviar. Tente de novo.
                </p>
              )}
              <div className="flex gap-2.5">
                <button
                  type="submit"
                  disabled={status === 'sending' || note.trim().length < 3}
                  className={QUIET_BUTTON}
                >
                  {status === 'sending' ? 'Enviando…' : 'Enviar'}
                </button>
                <button type="button" onClick={close} className={QUIET_BUTTON}>
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </Dialog>
      )}
    </>
  );
}

/** The browser's own modal: keeps the focus inside and closes with Esc. */
function Dialog({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label="Achei um erro"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="bg-surface border-border backdrop:bg-preto/60 m-auto w-[min(28rem,calc(100vw-2rem))] rounded-3xl border p-5"
    >
      <div className="flex flex-col gap-4">{children}</div>
    </dialog>
  );
}
