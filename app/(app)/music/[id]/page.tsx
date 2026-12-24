import { redirect } from 'next/navigation';
import { MusicLessonPage } from '@/components/music/MusicLessonPage';
import { getSong, listSongs } from '@/lib/songs';

export function generateStaticParams() {
  return listSongs()
    .filter((song) => song.audioSrc)
    .map(({ id }) => ({ id }));
}

export default async function MusicPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const song = getSong(id);
  if (!song?.audioSrc) redirect('/dashboard');
  return <MusicLessonPage song={song} />;
}
