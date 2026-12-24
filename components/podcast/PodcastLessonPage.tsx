'use client';

import { LessonDesk } from '@/components/lesson/LessonDesk';
import { PodcastLesson } from '@/components/podcast/PodcastLesson';
import { useStopDone } from '@/components/stops/useStopDone';
import type { PassportScene } from '@/lib/passportScenes';
import type { PodcastLesson as Podcast } from '@/lib/podcasts/schema';

/** The episode with its stamp in the profile and the way back to its passport page. */
export function PodcastLessonPage({ podcast, scene }: { podcast: Podcast; scene: PassportScene }) {
  const { finish, exit } = useStopDone('podcastsDone', podcast);
  return (
    <LessonDesk language={podcast.language}>
      <PodcastLesson podcast={podcast} scene={scene} onExit={exit} onFinish={finish} />
    </LessonDesk>
  );
}
