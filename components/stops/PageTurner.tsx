import { ChevronLeft, ChevronRight } from 'lucide-react';
import { FOCUS_RING } from '@/components/lesson/scripted/ui';

const TURN_BUTTON = `border-border-strong bg-surface text-text-primary grid h-11 w-11 shrink-0 place-items-center rounded-full border disabled:opacity-35 ${FOCUS_RING}`;

/** Arrows and dots under a text that is read a few lines at a time. */
export function PageTurner({
  page,
  pages,
  onTurn,
}: {
  page: number;
  pages: number;
  onTurn: (page: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => onTurn(page - 1)}
        disabled={page === 0}
        aria-label="Parte anterior"
        className={TURN_BUTTON}
      >
        <ChevronLeft size={20} aria-hidden />
      </button>
      <span className="flex gap-1.5" aria-hidden>
        {Array.from({ length: pages }, (_, i) => (
          <span
            key={i}
            className={`h-2 rounded-full transition-all ${i === page ? 'bg-text-primary w-5' : 'bg-border-strong w-2'}`}
          />
        ))}
      </span>
      <button
        type="button"
        onClick={() => onTurn(page + 1)}
        disabled={page === pages - 1}
        aria-label="Próxima parte"
        className={TURN_BUTTON}
      >
        <ChevronRight size={20} aria-hidden />
      </button>
    </div>
  );
}
