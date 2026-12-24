'use client';

import { use, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { OPEN_STOPS_KEY } from '@/components/dashboard/lessonStampConfig';
import { LessonDesk } from '@/components/lesson/LessonDesk';
import { MusicLesson } from '@/components/music/MusicLesson';
import { getSong } from '@/lib/songs';
import { updateUser } from '@/services/firestore';
import { useAuthStore } from '@/store/authStore';

export default function MusicPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const song = getSong(id);
  const available = !!song?.audioSrc;

  useEffect(() => {
    if (!available) router.replace('/dashboard');
  }, [available, router]);

  const finish = useCallback(async () => {
    const { user, profile, setProfile } = useAuthStore.getState();
    if (!user || !profile || profile.songsDone?.includes(id)) return;
    const songsDone = [...(profile.songsDone ?? []), id];
    await updateUser(user.uid, { songsDone });
    setProfile({ ...profile, songsDone });
  }, [id]);

  if (!song || !available) return null;

  function exit() {
    try {
      sessionStorage.setItem(OPEN_STOPS_KEY, song!.themeLessonId);
    } catch {
      // Storage blocked: the passport opens on the current theme instead.
    }
    router.push('/dashboard');
  }

  return (
    <LessonDesk language={song.language}>
      <MusicLesson song={song} onExit={exit} onFinish={finish} />
    </LessonDesk>
  );
}
