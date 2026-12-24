import { PostageStamp } from '@/components/dashboard/PostageStamp';
import type { StopKind } from '@/components/dashboard/lessonStampConfig';
import type { PassportTheme } from '@/lib/curriculum/passportThemes';
import { getPodcastForTheme } from '@/lib/podcasts/catalog';
import { formatSongTime, getSongForTheme } from '@/lib/songs/catalog';

export type StopStatus = 'done' | 'open' | 'locked' | 'soon';

/** One of the three optional stops on the page after a theme's lessons. */
export type PassportStop = {
  /** Of the song or episode, once there is one. */
  id?: string;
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
          id: song.id,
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
          id: podcast.id,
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

const STOP_STATUS_LABEL: Record<Exclude<StopStatus, 'done'>, string> = {
  open: 'Opcional',
  locked: 'Abre no fim do tema',
  soon: 'Em breve',
};

export function stopStatusLabel({ kind, status }: PassportStop): string {
  if (status === 'done') return kind === 'music' ? 'Concluída' : 'Concluído';
  return STOP_STATUS_LABEL[status];
}

const STAMP_STATUS = { done: 'completed', open: 'new', locked: 'locked', soon: 'soon' } as const;

/** The postage stamp of a stop, postmarked once done. Its width comes from `--stamp-w`. */
export function StopStamp({
  stop,
  selected,
  justStamped,
}: {
  stop: PassportStop;
  selected?: boolean;
  justStamped?: boolean;
}) {
  return (
    <PostageStamp
      tag={stop.kind}
      status={STAMP_STATUS[stop.status]}
      seed={stop.id ?? stop.kind}
      selected={selected}
      justStamped={justStamped}
    />
  );
}

/** Which kind of stop a finished song or episode is. Null for a lesson. */
export function stopKindOf(id: string | null, themes: readonly PassportTheme[]): StopKind | null {
  if (!id) return null;
  if (themes.some((t) => getSongForTheme(t.lessons)?.id === id)) return 'music';
  if (themes.some((t) => getPodcastForTheme(t.lessons)?.id === id)) return 'podcast';
  return null;
}

/** The three stops, on the right page. */
export function StopList({
  stops,
  selected,
  justStampedId,
  onSelect,
}: {
  stops: PassportStop[];
  selected: StopKind;
  justStampedId: string | null;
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
            className="pp-slot pp-stop"
          >
            <span className="shrink-0">
              <StopStamp
                stop={stop}
                selected={stop.kind === selected}
                justStamped={stop.status === 'done' && stop.id === justStampedId}
              />
            </span>
            <span className="min-w-0 flex-1 text-left">
              <span className="pp-stop-kind">{stop.label}</span>
              <span lang={stop.titleLang} className="pp-stop-title">
                {stop.title}
              </span>
              <span className="pp-stop-status">
                {stopStatusLabel(stop)}
                {stop.status === 'open' && stop.time ? `, ${stop.time}` : ''}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
