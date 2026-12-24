import type { SongSummary } from './catalog';
import type { SongLesson } from './schema';

/** The catalog entries of the songs whose recording is ready. */
export function summarizeSongs(songs: SongLesson[]): SongSummary[] {
  return songs
    .filter((song) => song.audioSrc)
    .map(({ id, language, themeLessonId, title, goal, duration }) => ({
      id,
      language,
      themeLessonId,
      title,
      goal,
      duration,
    }));
}
