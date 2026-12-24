import type { StopStageControls } from '@/components/stops/StopLesson';
import type { SongPlayer } from '@/hooks/useSongPlayer';
import type { PodcastLesson } from '@/lib/podcasts/schema';

export interface PodcastStageProps extends StopStageControls {
  podcast: PodcastLesson;
  /** The conversation. */
  player: SongPlayer;
  /** The call and the endings of the last stage. */
  scenePlayer: SongPlayer;
}
