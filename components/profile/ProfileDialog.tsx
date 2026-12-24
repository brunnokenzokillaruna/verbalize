'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { PROFILE_DIALOG_CSS } from '@/components/profile/profileCss';
import { useFocusTrap } from '@/hooks/useFocusTrap';

type ProfileDialogProps = {
  title: string;
  /** While something is being saved the dialog cannot be dismissed. */
  busy?: boolean;
  onClose: () => void;
  children: ReactNode;
};

/** A sheet of cream paper: from the bottom on phones, centered on wide screens. */
export function ProfileDialog({ title, busy = false, onClose, children }: ProfileDialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busy, onClose]);

  // In <body>, because the painted desk's stacking context sits under the phone's navigation.
  return createPortal(
    <div
      className="pf-backdrop animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: PROFILE_DIALOG_CSS }} />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} className="pf-dialog animate-slide-up">
        <h2>{title}</h2>
        {children}
      </div>
    </div>,
    document.body,
  );
}
