'use client';

import { useEffect } from 'react';
import { onAuthChange } from '@/services/auth';
import { fetchUserProfile, syncUserProfile } from '@/services/firestore';
import type { UserDocument } from '@/types';
import type { CurriculumSyncNotice } from '@/types/curriculumSync';
import { useAuthStore } from '@/store/authStore';
import { shouldShowCurriculumNotice } from '@/components/dashboard/CurriculumSyncNotice';

/**
 * Mounts once in the root layout. Subscribes to Firebase auth state and
 * syncs both the User object and their Firestore profile into Zustand.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const setInitialized = useAuthStore((s) => s.setInitialized);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    void onAuthChange(async (user) => {
      if (!user) {
        useAuthStore.setState({ user: null, profile: null, curriculumSyncNotice: null });
        setInitialized(true);
        return;
      }

      // Load the profile BEFORE publishing the user. Publishing the user first
      // left a window where `user` was set but `profile` was still null, and
      // the login form / AuthGuard read that as "no profile yet" and sent
      // returning Google users to the onboarding (name) screen.
      let profile: UserDocument | null = null;
      let notice: CurriculumSyncNotice | null = null;
      try {
        const result = await syncUserProfile(user.uid);
        profile = result?.profile ?? null;
        notice =
          result?.notice && shouldShowCurriculumNotice(result.notice) ? result.notice : null;
      } catch (err) {
        console.warn('[AuthProvider] Profile sync failed, falling back to a plain read:', err);
        profile = await fetchUserProfile(user.uid).catch(() => null);
      }

      useAuthStore.setState({ user, profile, curriculumSyncNotice: notice });
      setInitialized(true);
    }).then((unsub) => {
      unsubscribe = unsub;
    });

    return () => unsubscribe?.();
  }, [setInitialized]);

  return <>{children}</>;
}
