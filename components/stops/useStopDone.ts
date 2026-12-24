'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { OPEN_STOPS_KEY } from '@/components/dashboard/lessonStampConfig';
import { updateUser } from '@/services/firestore';
import { useAuthStore } from '@/store/authStore';

/** Saves the seal of an optional stop in the profile, and goes back to its passport page. */
export function useStopDone(
  field: 'songsDone' | 'podcastsDone',
  { id, themeLessonId }: { id: string; themeLessonId: string },
) {
  const router = useRouter();

  const finish = useCallback(async () => {
    const { user, profile, setProfile } = useAuthStore.getState();
    if (!user || !profile || profile[field]?.includes(id)) return;
    const done = [...(profile[field] ?? []), id];
    await updateUser(user.uid, { [field]: done });
    setProfile({ ...profile, [field]: done });
  }, [field, id]);

  function exit() {
    try {
      sessionStorage.setItem(OPEN_STOPS_KEY, themeLessonId);
    } catch {
      // Storage blocked: the passport opens on the current theme instead.
    }
    router.push('/dashboard');
  }

  return { finish, exit };
}
