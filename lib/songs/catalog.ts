import type { LessonDefinition, SupportedLanguage } from '@/types';
import catalog from './catalog.json';

/**
 * What the passport needs to know about each song. The lyrics stay in ./content and reach
 * the browser one song at a time. Written by scripts/song-catalog.ts.
 */
export interface SongSummary {
  id: string;
  language: SupportedLanguage;
  themeLessonId: string;
  title: string;
  goal: string;
  duration: number;
}

/** Only songs with a final recording. */
const SONGS = catalog as SongSummary[];

/** Who reads the key words of a song. Each word is recorded once, in public/audio/lessons. */
export const SONG_READER = 'Camille';

/** The song of a passport theme, once its recording is ready. */
export function getSongForTheme(lessons: Pick<LessonDefinition, 'id'>[]): SongSummary | undefined {
  return SONGS.find((song) => lessons.some((lesson) => lesson.id === song.themeLessonId));
}

export function formatSongTime(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
