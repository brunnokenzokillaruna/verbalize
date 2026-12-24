import type { Metadata } from 'next';
import { Suspense } from 'react';
import { FirebaseProviders } from '@/components/FirebaseProviders';
import { AuthModalFromQuery } from '@/components/landing/AuthModalFromQuery';
import { LandingHero } from '@/components/landing/LandingHero';
import { OPEN_COURSES } from '@/lib/pausedCourses';

export const metadata: Metadata = {
  title: 'Verbalize',
  description: `Aprenda ${OPEN_COURSES} no seu ritmo.`,
  alternates: {
    canonical: '/',
  },
};

export default function LandingPage() {
  return (
    <FirebaseProviders>
      <Suspense fallback={null}>
        <AuthModalFromQuery />
      </Suspense>
      <LandingHero />
    </FirebaseProviders>
  );
}
