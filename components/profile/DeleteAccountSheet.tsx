'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProfileDialog } from '@/components/profile/ProfileDialog';
import { deleteUserData } from '@/services/firestore';
import { deleteAccount } from '@/services/auth';
import type { User } from 'firebase/auth';

interface DeleteAccountSheetProps {
  user: User;
  onClose: () => void;
  onReset: () => void;
}

export function DeleteAccountSheet({ user, onClose, onReset }: DeleteAccountSheetProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  async function handleDeleteAccount() {
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteUserData(user.uid);
      await deleteAccount(user);
      onReset();
      router.replace('/');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      setDeleteError(
        code === 'auth/requires-recent-login'
          ? 'Por segurança, saia e faça login novamente antes de excluir sua conta.'
          : 'Erro ao excluir conta. Tente novamente.',
      );
      setDeleting(false);
    }
  }

  return (
    <ProfileDialog title="Excluir sua conta?" busy={deleting} onClose={onClose}>
      <p className="text-text-secondary mt-2 text-[16px] leading-relaxed">
        Seu progresso, seu vocabulário e o histórico das lições serão apagados para sempre. Não dá para desfazer.
      </p>
      {deleteError && (
        <p role="alert" className="bg-error-bg text-error mt-4 rounded-xl px-4 py-3 text-[15px] font-semibold">
          {deleteError}
        </p>
      )}
      <div className="mt-6 flex gap-3">
        <button type="button" disabled={deleting} onClick={handleDeleteAccount} className="pf-btn is-danger flex-1">
          {deleting ? 'Excluindo…' : 'Excluir conta'}
        </button>
        <button type="button" disabled={deleting} onClick={onClose} className="pf-btn flex-1">
          Ficar
        </button>
      </div>
    </ProfileDialog>
  );
}
