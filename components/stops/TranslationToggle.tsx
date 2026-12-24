import { Languages } from 'lucide-react';
import { FOCUS_RING } from '@/components/lesson/scripted/ui';
import { MUSIC_COVER } from '@/components/music/theme';

/** Shows or hides the Portuguese, inside the dark player card. */
export function TranslationToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={on}
      className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[14px] font-bold ${
        on ? 'border-branco bg-branco' : 'border-branco/50'
      } ${FOCUS_RING}`}
      style={on ? { color: MUSIC_COVER } : undefined}
    >
      <Languages size={17} aria-hidden />
      Tradução
    </button>
  );
}
