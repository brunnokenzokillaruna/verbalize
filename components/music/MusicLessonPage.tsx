'use client';

import { LessonDesk } from '@/components/lesson/LessonDesk';
import { MusicLesson } from '@/components/music/MusicLesson';
import { useStopDone } from '@/components/stops/useStopDone';
import type { SongLesson } from '@/lib/songs/schema';

/** The song lesson with its seal in the profile and the way back to its passport page. */
export function MusicLessonPage({ song }: { song: SongLesson }) {
  const { finish, exit } = useStopDone('songsDone', song);
  return (
    <LessonDesk language={song.language}>
      <MusicLesson song={song} onExit={exit} onFinish={finish} />
    </LessonDesk>
  );
}
