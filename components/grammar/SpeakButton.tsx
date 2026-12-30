import { Volume2 } from 'lucide-react';

export function SpeakButton({ text, onSpeak }: { text: string; onSpeak: (text: string) => void }) {
  return (
    <button type="button" onClick={() => onSpeak(text)} aria-label={`Ouvir ${text}`} className="gr-speak">
      <Volume2 size={18} aria-hidden="true" />
    </button>
  );
}
