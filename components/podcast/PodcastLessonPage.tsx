'use client';

import { LessonDesk } from '@/components/lesson/LessonDesk';
import { PodcastLesson } from '@/components/podcast/PodcastLesson';
import { useStopDone } from '@/components/stops/useStopDone';
import type { PodcastLesson as Podcast } from '@/lib/podcasts/schema';

/** The episode with its seal in the profile and the way back to its passport page. */
export function PodcastLessonPage({ podcast }: { podcast: Podcast }) {
  const { finish, exit } = useStopDone('podcastsDone', podcast);
  return (
    <LessonDesk language={podcast.language}>
      <PodcastLesson podcast={podcast} onExit={exit} onFinish={finish} />
    </LessonDesk>
  );
}
