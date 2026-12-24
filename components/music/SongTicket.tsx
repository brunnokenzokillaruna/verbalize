import Link from 'next/link';
import { Check, ChevronRight, Lock } from 'lucide-react';
import { FOCUS_RING } from '@/components/lesson/scripted/ui';
import { formatSongTime } from '@/lib/songs';
import type { SongLesson } from '@/lib/songs/schema';
import { SongStamp } from './SongStamp';
import { MUSIC_INK } from './theme';

/** The optional song of a theme, below its six stamps. Opens once the theme is finished. */
export function SongTicket({
  song,
  locked,
  done,
}: {
  song: SongLesson;
  locked: boolean;
  done: boolean;
}) {
  const body = (
    <>
      <span
        className="shrink-0"
        style={{ color: locked ? 'var(--pp-ink-faint)' : MUSIC_INK, opacity: done ? 1 : 0.55 }}
      >
        <SongStamp size={40} seed={song.id} />
      </span>
      <span className="min-w-0 flex-1">
        <span
          lang={song.language}
          className="block truncate text-[14px] font-bold"
          style={{ color: 'var(--pp-ink)' }}
        >
          {song.title}
        </span>
        <span className="block text-[12.5px]" style={{ color: 'var(--pp-ink-soft)' }}>
          {locked
            ? 'Música: abre no fim do tema'
            : done
              ? 'Música concluída'
              : `Música opcional, ${formatSongTime(song.duration)}`}
        </span>
      </span>
      {locked ? (
        <Lock size={16} aria-hidden style={{ color: 'var(--pp-ink-faint)' }} />
      ) : done ? (
        <Check size={18} strokeWidth={3} aria-hidden style={{ color: MUSIC_INK }} />
      ) : (
        <ChevronRight size={18} strokeWidth={2.6} aria-hidden style={{ color: MUSIC_INK }} />
      )}
    </>
  );
  const shape = 'mt-3 flex min-h-14 items-center gap-3 rounded-2xl border-[1.5px] px-3 py-2';
  if (locked)
    return (
      <div className={`${shape} border-dashed`} style={{ borderColor: 'var(--pp-line)' }}>
        {body}
      </div>
    );
  return (
    <Link
      href={`/music/${song.id}`}
      className={`${shape} transition-colors hover:bg-[var(--pp-tint)] ${FOCUS_RING}`}
      style={{ borderColor: `color-mix(in srgb, ${MUSIC_INK} 45%, transparent)` }}
    >
      {body}
    </Link>
  );
}
