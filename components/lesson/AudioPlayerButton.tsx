'use client';

import { useEffect } from 'react';
import { Volume2, Square, Loader2 } from 'lucide-react';
import { useAudio, type AudioControls } from '@/hooks/useAudio';
import { getStudioVoiceName, getWordVoice } from '@/lib/voiceConfig';
import type { SupportedLanguage } from '@/types';

interface AudioPlayerButtonProps {
  text: string;
  language: SupportedLanguage;
  size?: 'sm' | 'md' | 'lg';
  /** A word of the learner's bank: plays the recording from its lesson when there is one. */
  savedWord?: boolean;
  /** Shares the player of a screen that also speaks on its own, so the button shows and stops that sound. */
  audio?: AudioControls;
}

const SIZE = {
  sm: { btn: 32, icon: 14, ring: 40 },
  md: { btn: 44, icon: 18, ring: 56 },
  lg: { btn: 56, icon: 24, ring: 72 },
};

export function AudioPlayerButton({
  text,
  language,
  size = 'md',
  savedWord = false,
  audio,
}: AudioPlayerButtonProps) {
  const own = useAudio(
    savedWord ? getWordVoice(language) : getStudioVoiceName(language),
  );
  const { toggle, isPlaying, isLoading } = audio ?? own;
  const { stop: stopOwn } = own;
  const s = SIZE[size];
  const busy = isPlaying || isLoading;

  // A word still loading must not start after its button is gone.
  useEffect(() => stopOwn, [stopOwn]);

  return (
    <button
      type="button"
      onClick={() => toggle(text, language)}
      disabled={isLoading}
      aria-label={isPlaying ? 'Parar áudio' : 'Ouvir pronúncia'}
      className="relative flex items-center justify-center rounded-full transition-transform duration-150 active:scale-90 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-primary"
      style={{
        width: s.btn,
        height: s.btn,
        backgroundColor: busy ? 'var(--color-primary)' : 'var(--color-primary-light)',
        color: busy ? 'var(--color-text-inverse)' : 'var(--color-primary)',
      }}
    >
      {/* Pulsing ring while playing */}
      {isPlaying && (
        <span
          className="absolute rounded-full"
          style={{
            width: s.ring,
            height: s.ring,
            border: '2px solid var(--color-primary)',
            opacity: 0.35,
            animation: 'pulse-ring 1.4s ease-out infinite',
          }}
        />
      )}

      {isLoading
        ? <Loader2 size={s.icon} className="animate-spin" />
        : isPlaying
          ? <Square size={s.icon} fill="currentColor" />
          : <Volume2 size={s.icon} />}
    </button>
  );
}
