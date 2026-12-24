'use client';

import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { ReviewDesk } from '@/components/ui/ReviewDesk';
import type { ReviewTheme } from './reviewThemes';

interface ReviewSessionShellProps {
  theme: ReviewTheme;
  current: number;
  total: number;
  onCloseRequest: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function ReviewSessionShell({
  theme,
  current,
  total,
  onCloseRequest,
  children,
  footer,
}: ReviewSessionShellProps) {
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const progress = total > 0 ? current / total : 0;

  function handleCloseRequest() {
    setShowExitConfirm(true);
  }

  function confirmExit() {
    setShowExitConfirm(false);
    onCloseRequest();
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showExitConfirm) setShowExitConfirm(false);
        else handleCloseRequest();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showExitConfirm]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const getFocusable = () =>
      Array.from(
        container.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetWidth > 0 || el.offsetHeight > 0);

    const focusable = getFocusable();
    if (focusable.length > 0) focusable[0].focus();

    const handleFocusTrap = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const focusableElements = getFocusable();
      if (focusableElements.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      const active = document.activeElement as HTMLElement;

      if (e.shiftKey) {
        if (active === first || !focusableElements.includes(active)) {
          last.focus();
          e.preventDefault();
        }
      } else {
        if (active === last || !focusableElements.includes(active)) {
          first.focus();
          e.preventDefault();
        }
      }
    };

    container.addEventListener('keydown', handleFocusTrap);
    return () => container.removeEventListener('keydown', handleFocusTrap);
  }, [current, total, showExitConfirm, footer]);

  return (
    <ReviewDesk
      ref={containerRef}
      label={`Revisão: ${theme.label}`}
      footer={footer}
      strap={
        <div className="rv-strap-row">
          <button type="button" onClick={handleCloseRequest} className="rv-close" aria-label="Sair da revisão">
            <X size={22} strokeWidth={2.4} />
          </button>
          <div
            className="rv-track"
            role="progressbar"
            aria-label="Palavras desta rodada"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={current}
          >
            <span style={{ transform: `scaleX(${progress})` }} />
          </div>
          <span className="rv-count">
            {current} de {total}
          </span>
        </div>
      }
    >
      {children}

      {showExitConfirm && (
        <div className="bg-scrim/50 animate-fade-in fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="exit-review-title"
            className="bg-bg animate-scale-in w-full max-w-sm rounded-[24px] p-6 text-center"
          >
            <h3 id="exit-review-title" className="rv-title">
              Sair da revisão?
            </h3>
            <p className="rv-text">O que você respondeu nesta rodada não será salvo.</p>
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={confirmExit} className="rv-cta is-forgot">
                Sair
              </button>
              <button type="button" onClick={() => setShowExitConfirm(false)} className="rv-cta">
                Continuar
              </button>
            </div>
          </div>
        </div>
      )}
    </ReviewDesk>
  );
}
