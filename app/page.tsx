import type { Metadata } from 'next';
import { Suspense } from 'react';
import { FirebaseProviders } from '@/components/FirebaseProviders';
import { AuthModalFromQuery } from '@/components/landing/AuthModalFromQuery';
import { LandingHero } from '@/components/landing/LandingHero';

export const metadata: Metadata = {
  title: 'Verbalize',
  description: 'Aprenda francês e inglês no seu ritmo.',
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
