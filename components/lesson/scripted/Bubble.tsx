'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';

/** One line of a conversation, with the painted face of who speaks. */
export function Bubble({
  name,
  face,
  side,
  active = false,
  dashed = false,
  accent,
  children,
}: {
  name: string;
  face?: string;
  side: 'left' | 'right';
  active?: boolean;
  dashed?: boolean;
  accent?: string;
  children: ReactNode;
}) {
  return (
    <div className={`flex items-start gap-2.5 ${side === 'right' ? 'flex-row-reverse' : ''}`}>
      {face && (
        <Image
          src={face}
          alt=""
          width={44}
          height={44}
          className="h-11 w-11 shrink-0 rounded-xl object-cover"
        />
      )}
      <div
        className={`short:py-1.5 max-w-[86%] min-w-0 flex-1 rounded-2xl px-3.5 py-2.5 transition-colors sm:max-w-md ${
          side === 'right' ? 'rounded-tr-sm' : 'rounded-tl-sm'
        } ${dashed ? 'border-2 border-dashed bg-transparent' : side === 'right' ? 'bg-verb-bg border' : 'bg-surface border'}`}
        style={{
          borderColor:
            active || dashed ? (accent ?? 'var(--color-primary)') : 'var(--color-border)',
        }}
      >
        <p
          className="text-[14px] font-bold"
          style={{ color: accent ?? 'var(--color-text-secondary)' }}
        >
          {name}
        </p>
        {children}
      </div>
    </div>
  );
}
