import type { CSSProperties } from 'react';

/**
 * The app's own icon set, used by the grammar bridge and the exercises. Drawn
 * here instead of using system emojis, so the same "selo" (stamp) shows on
 * every device in the app's colours: a tinted round tile, a thin ring in the
 * tone, and a hand-drawn glyph.
 */
export type BridgeIconKind =
  | 'alerta'
  | 'certo'
  | 'ideia'
  | 'escudo'
  | 'mundo'
  | 'faisca'
  | 'chave'
  // Exercises
  | 'radar'
  | 'fone'
  | 'microfone'
  | 'raio'
  | 'carta'
  | 'brilho'
  | 'imagem'
  // Roleplay partners
  | 'amigo'
  | 'maleta'
  | 'sino'
  | 'hotel'
  | 'sacola'
  | 'professor'
  | 'casa'
  | 'conversa';

const VOCAB_TONE: Tone = { fill: 'var(--color-vocab-bg)', ring: 'var(--color-gold)', ink: 'var(--color-vocab)' };
const VERB_TONE: Tone = { fill: 'var(--color-verb-bg)', ring: 'var(--color-verb)', ink: 'var(--color-verb)' };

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
  radar: {
    fill: 'var(--color-highlight-bg)',
    ring: 'var(--color-highlight)',
    ink: 'var(--color-on-highlight)',
  },
  fone: VOCAB_TONE,
  microfone: VOCAB_TONE,
  raio: VERB_TONE,
  carta: VERB_TONE,
  brilho: { fill: 'var(--color-vocab-bg)', ring: 'var(--color-gold)', ink: 'var(--color-gold-dark)' },
  imagem: { fill: 'var(--color-bridge-bg)', ring: 'var(--color-bridge)', ink: 'var(--color-bridge)' },
  amigo: VERB_TONE,
  maleta: VERB_TONE,
  sino: VERB_TONE,
  hotel: VERB_TONE,
  sacola: VERB_TONE,
  professor: VERB_TONE,
  casa: VERB_TONE,
  conversa: VERB_TONE,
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
    case 'radar':
      // Error radar: rings with a sweep that has caught a blip.
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 5.5v13M5.5 12h13" strokeOpacity="0.35" strokeWidth="1.2" />
          <path d="M12 12 12 4a8 8 0 0 1 5.66 2.34Z" fill="currentColor" fillOpacity="0.28" stroke="none" />
          <path d="M12 12 17.66 6.34" />
          <circle cx="8.3" cy="15.2" r="1.4" fill="currentColor" stroke="none" />
        </>
      );
    case 'fone':
      return (
        <>
          <path d="M5 15v-3a7 7 0 0 1 14 0v3" />
          <rect x="3.8" y="13.5" width="3.6" height="5.6" rx="1.4" />
          <rect x="16.6" y="13.5" width="3.6" height="5.6" rx="1.4" />
        </>
      );
    case 'microfone':
      return (
        <>
          <rect x="9" y="3.5" width="6" height="10.5" rx="3" />
          <path d="M6.2 11.2a5.8 5.8 0 0 0 11.6 0" />
          <path d="M12 17v3M9.2 20.2h5.6" />
        </>
      );
    case 'raio':
      return <path d="M13.2 3.5 6 13.4h5.3L10.6 20.5 18 10.4h-5.3Z" />;
    case 'carta':
      return (
        <>
          <rect x="3.8" y="6" width="16.4" height="12" rx="2" />
          <path d="m4.6 7.2 7.4 5.8 7.4-5.8" />
        </>
      );
    case 'brilho':
      return (
        <>
          <path d="M10.5 6c.5 3.4 2.4 5.3 5.8 5.8-3.4.5-5.3 2.4-5.8 5.8-.5-3.4-2.4-5.3-5.8-5.8 3.4-.5 5.3-2.4 5.8-5.8Z" />
          <path d="M18 3.6v3.2M16.4 5.2h3.2" />
        </>
      );
    case 'imagem':
      return (
        <>
          <rect x="3.8" y="5" width="16.4" height="14" rx="2" />
          <circle cx="9" cy="10" r="1.6" />
          <path d="m4.6 17.2 4.8-4.6 3.8 3.6 2.4-2.3 3.8 3.6" />
        </>
      );
    case 'amigo':
      return (
        <>
          <circle cx="12" cy="8.3" r="3.3" />
          <path d="M5.5 19.5c.8-3.4 3.4-5.4 6.5-5.4s5.7 2 6.5 5.4" />
        </>
      );
    case 'maleta':
      return (
        <>
          <rect x="3.8" y="8" width="16.4" height="11" rx="2" />
          <path d="M9 8V6.5A1.5 1.5 0 0 1 10.5 5h3A1.5 1.5 0 0 1 15 6.5V8" />
          <path d="M3.8 13h16.4" />
        </>
      );
    case 'sino':
      // Service bell on a counter.
      return (
        <>
          <path d="M4.2 17.8h15.6" />
          <path d="M5.8 17.8a6.2 6.2 0 0 1 12.4 0" />
          <path d="M12 11.6V9.4M10.4 9h3.2" />
        </>
      );
    case 'hotel':
      // A bed.
      return (
        <>
          <path d="M3.5 18.5V7" />
          <path d="M3.5 14.5h17v4" />
          <path d="M20.5 14.5V12a2.5 2.5 0 0 0-2.5-2.5h-6.5v5" />
          <circle cx="7.4" cy="11.6" r="1.6" />
        </>
      );
    case 'sacola':
      return (
        <>
          <path d="M5.4 8.2h13.2l-1 11.3H6.4Z" />
          <path d="M9 10.4V7.3a3 3 0 0 1 6 0v3.1" />
        </>
      );
    case 'professor':
      // A board with lines of a lesson.
      return (
        <>
          <rect x="3.8" y="4.5" width="16.4" height="10.5" rx="1.6" />
          <path d="M7.6 8.4h5.2M7.6 11.2h8.6" />
          <path d="m9 19.5 1.6-4.5M15 19.5 13.4 15" />
        </>
      );
    case 'casa':
      return (
        <>
          <path d="M4.5 11.2 12 5l7.5 6.2" />
          <path d="M6.5 9.6V19h11V9.6" />
          <path d="M10.4 19v-4.4h3.2V19" />
        </>
      );
    case 'conversa':
      return (
        <path d="M5.2 6h13.6a1.6 1.6 0 0 1 1.6 1.6v7.1a1.6 1.6 0 0 1-1.6 1.6H10.4l-4 3.2v-3.2H5.2a1.6 1.6 0 0 1-1.6-1.6V7.6A1.6 1.6 0 0 1 5.2 6Z" />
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
