'use client';

import { useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { JUST_STAMPED_KEY, OPEN_STOPS_KEY } from '@/components/dashboard/lessonStampConfig';
import { updateUser } from '@/services/firestore';
import { useAuthStore } from '@/store/authStore';

/** Saves the stamp of an optional stop in the profile, and goes back to its passport page. */
export function useStopDone(
  field: 'songsDone' | 'podcastsDone',
  { id, themeLessonId }: { id: string; themeLessonId: string },
) {
  const router = useRouter();
  /** Finished for the first time on this visit: the passport shows the postmark landing. */
  const justDone = useRef(false);

  const finish = useCallback(async () => {
    const { user, profile, setProfile } = useAuthStore.getState();
    if (!user || !profile || profile[field]?.includes(id)) return;
    const done = [...(profile[field] ?? []), id];
    await updateUser(user.uid, { [field]: done });
    setProfile({ ...profile, [field]: done });
    justDone.current = true;
  }, [field, id]);

  function exit() {
    try {
      sessionStorage.setItem(OPEN_STOPS_KEY, themeLessonId);
      if (justDone.current) sessionStorage.setItem(JUST_STAMPED_KEY, id);
    } catch {
      // Storage blocked: the passport opens on the current theme instead.
    }
    router.push('/dashboard');
  }

  return { finish, exit };
}
