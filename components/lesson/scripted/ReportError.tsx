'use client';

import { useState } from 'react';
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

  if (status === 'sent') {
    return (
      <p role="status" className="text-text-secondary mt-8 text-center text-[15px]">
        Recebido, obrigado! Vamos conferir esta parte da lição.
      </p>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`text-text-secondary mx-auto mt-8 flex min-h-11 items-center gap-2 rounded-lg px-3 text-[15px] font-semibold underline-offset-4 hover:underline ${FOCUS_RING}`}
      >
        <Flag size={16} aria-hidden />
        Achei um erro
      </button>
    );
  }

  return (
    <form
      className="border-border bg-surface mt-8 flex flex-col gap-3 rounded-2xl border p-4"
      onSubmit={(e) => {
        e.preventDefault();
        void send();
      }}
    >
      <label htmlFor="lesson-error-note" className="text-text-primary text-[16px] font-bold">
        O que está errado aqui?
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
      <div className="flex flex-wrap gap-2.5">
        <button
          type="submit"
          disabled={status === 'sending' || note.trim().length < 3}
          className={QUIET_BUTTON}
        >
          {status === 'sending' ? 'Enviando…' : 'Enviar'}
        </button>
        <button type="button" onClick={() => setOpen(false)} className={QUIET_BUTTON}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
