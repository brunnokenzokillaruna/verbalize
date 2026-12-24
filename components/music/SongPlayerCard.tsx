'use client';

import { Loader2, Pause, Play, RotateCcw } from 'lucide-react';
import Image from 'next/image';
import type { ReactNode } from 'react';
import { FOCUS_RING } from '@/components/lesson/scripted/ui';
import type { SongPlayer } from '@/hooks/useSongPlayer';
import { formatSongTime } from '@/lib/songs/catalog';
import type { SongLesson } from '@/lib/songs/schema';
import { MUSIC_COVER } from './theme';

/** The painted scene with the song's controls over a dark band. */
export function SongPlayerCard({
  song,
  player,
  noun = 'música',
  compact = false,
  action,
}: {
  song: Pick<SongLesson, 'title' | 'language' | 'duration' | 'image'>;
  player: SongPlayer;
  /** What is playing, for the labels. */
  noun?: 'música' | 'conversa';
  /** Only the controls, without the scene. */
  compact?: boolean;
  /** Takes the place of the "from the start" button. */
  action?: ReactNode;
}) {
  const { isPlaying, isLoading, failed, time } = player;
  const progress = Math.min(1, time / song.duration);
  return (
    <section
      className={`text-branco flex flex-col overflow-hidden rounded-3xl ${
        compact || !song.image ? 'shrink-0' : 'min-h-0 flex-1'
      }`}
      style={{ backgroundColor: MUSIC_COVER }}
      aria-label={`${noun === 'música' ? 'Música' : 'Conversa'}: ${song.title}`}
    >
      {song.image && !compact && (
        <div className="relative min-h-24 w-full flex-1">
          <Image
            src={song.image.src}
            alt={song.image.alt}
            fill
            priority
            sizes="(min-width: 1024px) 848px, 100vw"
            className="object-cover object-[50%_40%]"
          />
        </div>
      )}
      <div className={`flex items-center ${compact ? 'gap-3 px-3.5 py-2.5' : 'gap-4 px-5 py-4'}`}>
        <button
          type="button"
          onClick={() => (isPlaying ? player.pause() : player.play(progress >= 1 ? 0 : undefined))}
          disabled={isLoading}
          aria-label={`${isPlaying ? 'Pausar' : 'Tocar'} a ${noun}`}
          className={`bg-branco grid ${compact ? 'h-12 w-12' : 'h-16 w-16'} shrink-0 place-items-center rounded-full active:scale-95 ${FOCUS_RING}`}
          style={{ color: MUSIC_COVER }}
        >
          {isLoading ? (
            <Loader2 size={28} className="animate-spin" aria-hidden />
          ) : isPlaying ? (
            <Pause size={28} fill="currentColor" aria-hidden />
          ) : (
            <Play size={28} fill="currentColor" className="ml-1" aria-hidden />
          )}
        </button>
        <div className="min-w-0 flex-1">
          <p
            lang={song.language}
            className={`font-display truncate text-[20px] font-bold ${compact ? 'short:hidden' : ''}`}
          >
            {song.title}
          </p>
          <div className="bg-branco/25 mt-2 h-1.5 overflow-hidden rounded-full" aria-hidden>
            <span className="bg-branco block h-full" style={{ width: `${progress * 100}%` }} />
          </div>
          <p className="mt-1.5 text-[14px] tabular-nums">
            {formatSongTime(time)} de {formatSongTime(song.duration)}
          </p>
        </div>
        {action ?? (
          <button
            type="button"
            onClick={() => player.play(0)}
            aria-label="Tocar do começo"
            title="Tocar do começo"
            className={`border-branco/50 grid h-11 w-11 shrink-0 place-items-center rounded-full border ${FOCUS_RING}`}
          >
            <RotateCcw size={19} aria-hidden />
          </button>
        )}
      </div>
      {failed && (
        <p role="alert" className="px-5 pb-4 text-[15px]">
          A {noun} não carregou. Confira a internet e toque para tentar de novo.
        </p>
      )}
    </section>
  );
}
