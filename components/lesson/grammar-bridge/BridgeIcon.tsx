import type { CSSProperties } from 'react';

/**
 * The bridge's own icon set. Drawn here instead of using system emojis, so the
 * same "selo" (stamp) shows on every device in the app's colours: a tinted
 * round tile, a thin ring in the tone, and a hand-drawn glyph.
 */
export type BridgeIconKind = 'alerta' | 'certo' | 'ideia' | 'escudo' | 'mundo' | 'faisca' | 'chave';

type Tone = { fill: string; ring: string; ink: string };

const TONES: Record<BridgeIconKind, Tone> = {
  alerta: {
    fill: 'var(--color-highlight-bg)',
    ring: 'var(--color-highlight)',
    ink: 'var(--color-on-highlight)',
  },
  certo: {
    fill: 'var(--color-success-bg)',
    ring: 'var(--color-success)',
    ink: 'var(--color-success)',
  },
  ideia: {
    fill: 'var(--color-vocab-bg)',
    ring: 'var(--color-gold)',
    ink: 'var(--color-gold-dark)',
  },
  escudo: {
    fill: 'var(--color-primary-light)',
    ring: 'var(--color-primary)',
    ink: 'var(--color-primary)',
  },
  mundo: { fill: 'var(--color-verb-bg)', ring: 'var(--color-verb)', ink: 'var(--color-verb)' },
  faisca: {
    fill: 'var(--color-primary-light)',
    ring: 'var(--color-primary)',
    ink: 'var(--color-primary)',
  },
  chave: { fill: 'var(--color-cover)', ring: 'var(--color-gold)', ink: 'var(--color-on-cover)' },
};

function Glyph({ kind }: { kind: BridgeIconKind }) {
  switch (kind) {
    case 'alerta':
      // A rounded warning triangle with a bold mark.
      return (
        <>
          <path d="M12 4.2 20.2 18.6a1 1 0 0 1-.87 1.5H4.67a1 1 0 0 1-.87-1.5Z" />
          <path d="M12 10v4.2" />
          <circle cx="12" cy="17.1" r="0.35" fill="currentColor" />
        </>
      );
    case 'certo':
      return <path d="m6.5 12.5 3.6 3.6 7.4-7.6" />;
    case 'ideia':
      return (
        <>
          <path d="M9.2 16.5c0-1.6-2.7-3-2.7-6a5.5 5.5 0 0 1 11 0c0 3-2.7 4.4-2.7 6Z" />
          <path d="M10 19.5h4" />
          <path d="M12 2.4v1.1M4.2 6.1l.9.6M19.8 6.1l-.9.6" />
        </>
      );
    case 'escudo':
      return (
        <>
          <path d="M12 3.5 18.5 6v5.2c0 4.2-2.8 7.3-6.5 9.3-3.7-2-6.5-5.1-6.5-9.3V6Z" />
          <path d="m9.3 12 2 2 3.6-3.8" />
        </>
      );
    case 'mundo':
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M4 12h16" />
          <path d="M12 4c2.4 2.3 3.4 5 3.4 8s-1 5.7-3.4 8c-2.4-2.3-3.4-5-3.4-8s1-5.7 3.4-8Z" />
        </>
      );
    case 'faisca':
      return (
        <path d="M12 4.5c.6 4 2.9 6.3 7 7-4.1.7-6.4 3-7 7-.6-4-2.9-6.3-7-7 4.1-.7 6.4-3 7-7Z" />
      );
    case 'chave':
      // An arch: the bridge between Portuguese and the target language.
      return (
        <>
          <path d="M3.5 17.5h17" />
          <path d="M5.5 17.5c0-4.4 2.9-8 6.5-8s6.5 3.6 6.5 8" />
          <path d="M9 17.5v-3M12 17.5v-4.6M15 17.5v-3" />
        </>
      );
  }
}

export function BridgeIcon({
  kind,
  size = 'md',
  className = '',
  label,
}: {
  kind: BridgeIconKind;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  /** Read aloud by screen readers; decorative when omitted. */
  label?: string;
}) {
  const tone = TONES[kind];
  const box = { xs: 'h-5 w-5', sm: 'h-7 w-7', md: 'h-10 w-10', lg: 'h-12 w-12' }[size];
  const glyph = { xs: 12, sm: 16, md: 22, lg: 26 }[size];
  const style: CSSProperties = {
    backgroundColor: tone.fill,
    color: tone.ink,
    boxShadow: `inset 0 0 0 1.5px color-mix(in srgb, ${tone.ring} 70%, transparent)`,
  };

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full ${box} ${className}`}
      style={style}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg
        width={glyph}
        height={glyph}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={kind === 'certo' ? 2.6 : 1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Glyph kind={kind} />
      </svg>
    </span>
  );
}
