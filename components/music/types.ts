import type { SongPlayer } from '@/hooks/useSongPlayer';
import type { SongLesson } from '@/lib/songs/schema';

export interface MusicStageProps {
  song: SongLesson;
  player: SongPlayer;
  /** Short status for the header, e.g. "Lacuna 2 de 4". */
  onDetail: (detail: string | undefined) => void;
  onNext: () => void;
}
