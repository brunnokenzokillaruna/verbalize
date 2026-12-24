'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PaintedNotice } from '@/components/notice/PaintedNotice';
import { useSignOut } from '@/hooks/useSignOut';
import { updateUser } from '@/services/firestore';
import { useAuthStore } from '@/store/authStore';

/** Shown instead of the app to a learner whose English course is closed for works. */
export function CoursePaused() {
  const router = useRouter();
  const { user, setProfile } = useAuthStore();
  const { signOut, signingOut } = useSignOut();
  const [status, setStatus] = useState<'idle' | 'opening' | 'error'>('idle');

  async function openFrench() {
    if (!user) return;
    setStatus('opening');
    try {
      await updateUser(user.uid, { currentTargetLanguage: 'fr' });
      router.replace('/dashboard');
      setProfile({ ...useAuthStore.getState().profile!, currentTargetLanguage: 'fr' });
    } catch (err) {
      console.error('[CoursePaused] Error switching language:', err);
      setStatus('error');
    }
  }

  return (
    <PaintedNotice
      art={{ wide: '/landing/ponte.webp', tall: '/landing/ponte-retrato.webp' }}
      title="O inglês está em obras"
      text={
        status === 'error'
          ? 'Não deu para abrir o francês agora. Confira sua internet e tente de novo.'
          : 'Estamos refazendo o curso e as lições. O que você já fez está guardado.'
      }
      actions={
        <>
          <button type="button" className="ld-btn is-main" onClick={openFrench} disabled={status === 'opening'}>
            {status === 'opening' ? 'Abrindo…' : 'Estudar francês'}
          </button>
          <button type="button" className="ld-btn" onClick={signOut} disabled={signingOut}>
            Sair
          </button>
        </>
      }
      tuca={{ expression: 'feliz', motion: 'acenar', accessory: 'obra' }}
      line="Capacete na cabeça! Enquanto eu arrumo a estrada, bora passear em Paris?"
      props={
        <>
          <img className="pn-cone is-small" src="/obra/cone-pequeno.webp" alt="" draggable={false} />
          <img className="pn-barrier" src="/obra/cavalete.webp" alt="" draggable={false} />
          <img className="pn-cone" src="/obra/cone.webp" alt="" draggable={false} />
        </>
      }
    />
  );
}
