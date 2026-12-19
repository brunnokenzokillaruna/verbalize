import React from 'react';
import { Loader2 } from 'lucide-react';
import { PassportDesk } from '@/components/ui/PassportDesk';

export function LessonLoadingScreen() {
  return (
    <PassportDesk>
      <div className="flex min-h-dvh flex-col items-center justify-center gap-5 px-6" role="status" aria-live="polite">
        <span
          className="grid h-20 w-20 place-items-center rounded-full text-on-accent"
          style={{
            background: 'linear-gradient(160deg, var(--color-primary) 0%, var(--color-primary-dark) 100%)',
            boxShadow: '0 0 0 4px var(--color-bg), 0 0 0 5px color-mix(in srgb, var(--color-gold) 60%, transparent)',
          }}
        >
          <Loader2 size={32} className="animate-spin" />
        </span>

        <div className="flex max-w-xs flex-col items-center text-center">
          <h1 className="font-display text-[26px] font-bold leading-tight tracking-tight text-text-primary">
            Preparando sua lição…
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">
            Estamos montando o diálogo, o áudio e os exercícios. Leva só alguns segundos.
          </p>
        </div>
      </div>
    </PassportDesk>
  );
}
