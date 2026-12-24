import type { ReactNode } from 'react';
import { Loader2, Mic, Square } from 'lucide-react';
import { FOCUS_RING } from './ui';

/** The microphone in the middle, with one quiet choice on each side. */
export function MicRow({
  label,
  status,
  color,
  busy,
  recording,
  onToggle,
  left,
  right,
}: {
  label: string;
  status: string;
  color: string;
  busy: boolean;
  recording: boolean;
  onToggle: () => void;
  left: ReactNode;
  right: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="grid w-full max-w-md grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 [&_button]:px-2">
        <div className="flex flex-col items-stretch gap-2">{left}</div>
        <button
          type="button"
          onClick={onToggle}
          disabled={busy}
          aria-label={label}
          className={`text-branco grid h-[72px] w-[72px] place-items-center rounded-full shadow-lg ${FOCUS_RING}`}
          style={{ backgroundColor: color }}
        >
          {busy ? (
            <Loader2 size={30} className="animate-spin" />
          ) : recording ? (
            <Square size={26} fill="currentColor" />
          ) : (
            <Mic size={32} />
          )}
        </button>
        <div className="flex flex-col items-stretch gap-2">{right}</div>
      </div>
      <p role="status" className="text-text-primary text-[15px] font-semibold">
        {status}
      </p>
    </div>
  );
}
