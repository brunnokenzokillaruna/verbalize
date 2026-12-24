import { Check, Lock } from 'lucide-react';
import { SongStamp } from '@/components/music/SongStamp';
import { MUSIC_INK } from '@/components/music/theme';
import { PodcastStamp } from '@/components/podcast/PodcastStamp';
import { OutlineStamp } from '@/components/stops/OutlineStamp';
import type { PassportTheme } from '@/lib/curriculum/passportThemes';
import { getPodcastForTheme } from '@/lib/podcasts/catalog';
import { formatSongTime, getSongForTheme } from '@/lib/songs/catalog';

export type StopKind = 'music' | 'podcast' | 'video';
export type StopStatus = 'done' | 'open' | 'locked' | 'soon';

/** One of the three optional stops on the page after a theme's lessons. */
export type PassportStop = {
  kind: StopKind;
  label: string;
  title: string;
  /** Language of `title` when it is not Portuguese. */
  titleLang?: string;
  detail: string;
  status: StopStatus;
  time?: string;
  href?: string;
  cta?: string;
};

/** A theme gets its stops page as soon as one of the three is ready. */
export function themeHasStops(theme: PassportTheme): boolean {
  return !!getSongForTheme(theme.lessons) || !!getPodcastForTheme(theme.lessons);
}

export function buildPassportStops(
  theme: PassportTheme,
  themeFinished: boolean,
  songsDone: readonly string[] = [],
  podcastsDone: readonly string[] = [],
): PassportStop[] {
  const song = getSongForTheme(theme.lessons);
  const podcast = getPodcastForTheme(theme.lessons);
  const statusOf = (done: boolean): StopStatus =>
    done ? 'done' : themeFinished ? 'open' : 'locked';
  return [
    song
      ? {
          kind: 'music',
          label: 'Música',
          title: song.title,
          titleLang: song.language,
          detail: song.goal,
          status: statusOf(songsDone.includes(song.id)),
          time: formatSongTime(song.duration),
          href: `/music/${song.id}`,
          cta: songsDone.includes(song.id) ? 'Ouvir de novo' : 'Ouvir música',
        }
      : {
          kind: 'music',
          label: 'Música',
          title: 'Música do tema',
          detail: 'Uma canção com as palavras e a gramática deste tema.',
          status: 'soon',
        },
    podcast
      ? {
          kind: 'podcast',
          label: 'Podcast',
          title: podcast.title,
          titleLang: podcast.language,
          detail: podcast.goal,
          status: statusOf(podcastsDone.includes(podcast.id)),
          time: formatSongTime(podcast.duration),
          href: `/podcast/${podcast.id}`,
          cta: podcastsDone.includes(podcast.id) ? 'Ouvir de novo' : 'Ouvir',
        }
      : {
          kind: 'podcast',
          label: 'Podcast',
          title: 'Podcast do tema',
          detail: 'Uma conversa para ouvir com o que você aprendeu neste tema.',
          status: 'soon',
        },
    {
      kind: 'video',
      label: 'Vídeo',
      title: 'Vídeo do tema',
      detail: 'Uma cena para assistir com o que você aprendeu neste tema.',
      status: 'soon',
    },
  ];
}

export const STOP_STATUS_LABEL: Record<StopStatus, string> = {
  done: 'Concluída',
  open: 'Opcional',
  locked: 'Abre no fim do tema',
  soon: 'Em breve',
};

export function stopInk({ status }: PassportStop): string {
  return status === 'done' || status === 'open' ? MUSIC_INK : 'var(--pp-ink-faint)';
}

/** The seal of a stop: full ink once done, a faded preview before that. */
export function StopStamp({ stop, size }: { stop: PassportStop; size: number }) {
  return (
    <span
      className="inline-flex shrink-0"
      style={{ color: stopInk(stop), opacity: stop.status === 'done' ? 1 : 0.55 }}
    >
      {stop.kind === 'music' ? (
        <SongStamp size={size} seed={stop.title} />
      ) : stop.kind === 'podcast' ? (
        <PodcastStamp size={size} />
      ) : (
        <OutlineStamp size={size} rotate={-4}>
          <rect x="4" y="16" width="92" height="68" rx="8" strokeWidth="4" />
          <path d="M20 16v68M80 16v68" strokeWidth="1.5" />
          <path
            d="M12 27v4M12 42v4M12 57v4M12 72v2M88 27v4M88 42v4M88 57v4M88 72v2"
            strokeWidth="5"
          />
          <path d="M42 36l22 14-22 14z" fill="currentColor" strokeWidth="4" />
        </OutlineStamp>
      )}
    </span>
  );
}

/** The three stops, on the right page. */
export function StopList({
  stops,
  selected,
  onSelect,
}: {
  stops: PassportStop[];
  selected: StopKind;
  onSelect: (kind: StopKind) => void;
}) {
  return (
    <ul className="pp-stops" aria-label="Paradas opcionais do tema">
      {stops.map((stop) => (
        <li key={stop.kind}>
          <button
            type="button"
            onClick={() => onSelect(stop.kind)}
            aria-pressed={stop.kind === selected}
            className={`pp-slot pp-stop ${stop.kind === selected ? 'is-selected' : ''}`}
          >
            <StopStamp stop={stop} size={84} />
            <span className="min-w-0 flex-1 text-left">
              <span className="pp-slot-tag block" style={{ color: stopInk(stop), marginTop: 0 }}>
                {stop.label}
              </span>
              <span lang={stop.titleLang} className="pp-stop-title">
                {stop.title}
              </span>
              <span className="pp-stop-status">
                {stop.status === 'locked' && <Lock size={12} strokeWidth={2.6} aria-hidden />}
                {stop.status === 'done' && <Check size={14} strokeWidth={3} aria-hidden />}
                {STOP_STATUS_LABEL[stop.status]}
                {stop.status === 'open' && stop.time ? `, ${stop.time}` : ''}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
