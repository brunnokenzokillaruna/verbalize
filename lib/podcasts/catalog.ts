import type { LessonDefinition, SupportedLanguage } from '@/types';
import catalog from './catalog.json';

/**
 * What the passport needs to know about each podcast episode. The conversations stay in
 * ./content and reach the browser one at a time. Written by scripts/podcast-catalog.ts.
 */
export interface PodcastSummary {
  id: string;
  language: SupportedLanguage;
  themeLessonId: string;
  title: string;
  goal: string;
  duration: number;
}

/** Only recorded episodes. */
const PODCASTS = catalog as PodcastSummary[];

/** The episode of a passport theme, once it is recorded. */
export function getPodcastForTheme(
  lessons: Pick<LessonDefinition, 'id'>[],
): PodcastSummary | undefined {
  return PODCASTS.find((podcast) => lessons.some((lesson) => lesson.id === podcast.themeLessonId));
}
