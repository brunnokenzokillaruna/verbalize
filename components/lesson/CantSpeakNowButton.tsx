'use client';

import { MicOff } from 'lucide-react';
import { useDisableSpeaking } from './SpeakingToggleContext';

interface CantSpeakNowButtonProps {
  /** Skips the current exercise (counted as "skipped" in oral stats). */
  onSkip: () => void;
  /** `lg` matches the full-height record button used in the role-play turn. */
  size?: 'md' | 'lg';
}

/**
 * Crossed-out microphone: "não posso falar agora". Skips this exercise and turns
 * off speaking exercises for the rest of the lesson.
 */
export function CantSpeakNowButton({ onSkip, size = 'md' }: CantSpeakNowButtonProps) {
  const disableSpeaking = useDisableSpeaking();
  if (!disableSpeaking) return null;

  return (
    <button
      type="button"
      onClick={() => {
        onSkip();
        disableSpeaking();
      }}
      aria-label="Não posso falar agora — pular os exercícios de fala desta lição"
      title="Não posso falar agora"
      className={`flex shrink-0 items-center justify-center border border-[var(--color-border)] bg-[var(--color-surface-raised)] text-[var(--color-text-secondary)] transition-all duration-200 hover:border-[var(--color-error)]/40 hover:text-[var(--color-error)] active:scale-95 ${
        size === 'lg' ? 'h-12 w-12 rounded-2xl' : 'h-11 w-11 rounded-xl'
      }`}
    >
      <MicOff size={18} />
    </button>
  );
}
