'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { OPEN_STOPS_KEY } from '@/components/dashboard/lessonStampConfig';
import { MusicLesson } from '@/components/music/MusicLesson';
import type { SongLesson } from '@/lib/songs/schema';
import { updateUser } from '@/services/firestore';
import { useAuthStore } from '@/store/authStore';

/** The song lesson with its seal in the profile and the way back to its passport page. */
export function MusicLessonPage({ song }: { song: SongLesson }) {
  const { id, themeLessonId } = song;
  const router = useRouter();

  const finish = useCallback(async () => {
    const { user, profile, setProfile } = useAuthStore.getState();
    if (!user || !profile || profile.songsDone?.includes(id)) return;
    const songsDone = [...(profile.songsDone ?? []), id];
    await updateUser(user.uid, { songsDone });
    setProfile({ ...profile, songsDone });
  }, [id]);

  function exit() {
    try {
      sessionStorage.setItem(OPEN_STOPS_KEY, themeLessonId);
    } catch {
      // Storage blocked: the passport opens on the current theme instead.
    }
    router.push('/dashboard');
  }

  return <MusicLesson song={song} onExit={exit} onFinish={finish} />;
}
