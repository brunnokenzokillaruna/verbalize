import { redirect } from 'next/navigation';
import { PodcastLessonPage } from '@/components/podcast/PodcastLessonPage';
import { getPodcast, listPodcasts } from '@/lib/podcasts';
import { getStopScene } from '@/lib/stopScene';

export function generateStaticParams() {
  return listPodcasts()
    .filter((podcast) => podcast.audioSrc)
    .map(({ id }) => ({ id }));
}

export default async function PodcastPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const podcast = getPodcast(id);
  if (!podcast?.audioSrc) redirect('/dashboard');
  return <PodcastLessonPage podcast={podcast} scene={getStopScene(podcast)} />;
}
