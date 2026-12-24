import type { LessonDefinition } from '@/types';
import theme01 from './content/fr-salut-cest-moi.json';
import { songLessonSchema, type SongLesson } from './schema';

const SONGS: SongLesson[] = [songLessonSchema.parse(theme01)];

/** Who reads the key words of a song. Each word is recorded once, in public/audio/lessons. */
export const SONG_READER = 'Camille';

export function listSongs(): SongLesson[] {
  return SONGS;
}

export function getSong(id: string): SongLesson | undefined {
  return SONGS.find((song) => song.id === id);
}

/** The song of a passport theme, once its recording is ready. */
export function getSongForTheme(lessons: Pick<LessonDefinition, 'id'>[]): SongLesson | undefined {
  return SONGS.find(
    (song) => song.audioSrc && lessons.some((lesson) => lesson.id === song.themeLessonId),
  );
}

export function formatSongTime(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}
