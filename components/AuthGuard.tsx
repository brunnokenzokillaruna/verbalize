'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { PassportLoader } from '@/components/ui/PassportLoader';
import { CoursePaused } from '@/components/notice/CoursePaused';
import { isCoursePaused } from '@/lib/pausedCourses';
import { saveLastLanguage } from '@/lib/lastLanguage';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, profile, initialized } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!initialized) return;
    if (!user) {
      router.replace('/?auth=login');
      return;
    }
    if (!profile) {
      router.replace('/onboarding');
    }
  }, [initialized, user, profile, router]);

  const language = profile?.currentTargetLanguage;
  useEffect(() => {
    if (language) saveLastLanguage(language);
  }, [language]);

  if (!initialized) {
    return (
      <main id="main-content">
        <PassportLoader title="Abrindo seu passaporte…" />
        <noscript>
          <Link href="/?auth=login" className="sr-only">
            Abrir modal de login
          </Link>
        </noscript>
      </main>
    );
  }

  if (!user || !profile) return null;
  if (isCoursePaused(profile.currentTargetLanguage)) return <CoursePaused />;

  return <>{children}</>;
}
