'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

import { isChunkLoadError, reloadForNewDeploy } from '@/lib/chunkLoadRecovery';

export default function Error({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const chunkError = isChunkLoadError(error);
  const [reloading, setReloading] = useState(false);

  useEffect(() => {
    console.error('[App Error]', error);
    // A new version was deployed and this page still points at old files:
    // reload once to pick up the new version instead of showing an error.
    if (chunkError && reloadForNewDeploy()) setReloading(true);
  }, [error, chunkError]);

  // reset() only re-renders the same screen with the same data, so it breaks
  // again (and on a lesson, ends in the browser's own error page). A reload
  // starts the page fresh.
  const handleRetry = () => {
    window.location.reload();
  };

  if (reloading) {
    return (
      <main
        id="main-content"
        className="flex min-h-dvh flex-col items-center justify-center gap-3 px-6 py-12 text-center"
        style={{ backgroundColor: 'var(--color-bg)' }}
        aria-busy="true"
      >
        <p className="font-display text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
          Atualizando o app…
        </p>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
          Uma nova versão foi publicada. Só um instante.
        </p>
      </main>
    );
  }

  return (
    <main
      id="main-content"
      className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 py-12 text-center"
      style={{ backgroundColor: 'var(--color-bg)' }}
    >
      <div
        className="flex h-20 w-20 items-center justify-center rounded-3xl text-4xl"
        style={{
          backgroundColor: 'var(--color-error-bg)',
          border: '1.5px solid color-mix(in srgb, var(--color-error) 20%, transparent)',
        }}
        aria-hidden="true"
      >
        ⚠️
      </div>
      <div>
        <h1 className="font-display text-2xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
          Algo deu errado
        </h1>
        <p className="mt-2 text-sm leading-relaxed max-w-sm mx-auto" style={{ color: 'var(--color-text-muted)' }}>
          {chunkError
            ? 'Uma nova versão do app foi publicada. Recarregue a página para continuar.'
            : 'Ocorreu um erro inesperado. Tente novamente ou volte para o início.'}
        </p>
      </div>
      <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-xs">
        <button
          type="button"
          onClick={handleRetry}
          className="w-full rounded-2xl px-6 py-3.5 text-base font-semibold text-on-accent transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          style={{ backgroundColor: 'var(--color-primary)' }}
        >
          {chunkError ? 'Recarregar' : 'Tentar novamente'}
        </button>
        <Link
          href="/"
          className="w-full rounded-2xl px-6 py-3.5 text-base font-semibold border transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-border-strong)',
            color: 'var(--color-text-primary)',
          }}
        >
          Página inicial
        </Link>
      </div>
    </main>
  );
}
