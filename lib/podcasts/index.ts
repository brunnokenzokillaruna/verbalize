import theme01 from './content/fr-allo-je-suis-ou.json';
import { podcastSchema, type PodcastLesson } from './schema';

/** Every episode with its conversation: for the server and scripts. The browser uses ./catalog. */
const PODCASTS: PodcastLesson[] = [theme01].map((podcast) => podcastSchema.parse(podcast));

export function listPodcasts(): PodcastLesson[] {
  return PODCASTS;
}

export function getPodcast(id: string): PodcastLesson | undefined {
  return PODCASTS.find((podcast) => podcast.id === id);
}
