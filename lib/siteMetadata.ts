import type { Metadata } from 'next';
import { OPEN_COURSES } from '@/lib/pausedCourses';

export const SITE_URL = 'https://verbalize.pineclair.com';

export const ogImage = {
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: `Verbalize — Aprenda ${OPEN_COURSES} com micro-histórias`,
} as const;

export function withOgImage(
  metadata: Metadata,
  pageUrl: string,
): Metadata {
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      url: pageUrl,
      images: [ogImage],
    },
    twitter: {
      ...metadata.twitter,
      images: [ogImage.url],
    },
  };
}
