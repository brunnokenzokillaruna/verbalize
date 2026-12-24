import type { PodcastSummary } from './catalog';
import type { PodcastLesson } from './schema';

/** The catalog entries of the recorded episodes. */
export function summarizePodcasts(podcasts: PodcastLesson[]): PodcastSummary[] {
  return podcasts
    .filter((podcast) => podcast.audioSrc)
    .map(({ id, language, themeLessonId, title, goal, duration }) => ({
      id,
      language,
      themeLessonId,
      title,
      goal,
      duration,
    }));
}
