import theme01 from './content/fr-allo-je-suis-ou.json';
import theme02 from './content/fr-monsieur-gagne.json';
import theme03 from './content/fr-bienvenue-a-l-aeroport.json';
import { podcastSchema, type PodcastLesson } from './schema';

/** Every episode with its conversation: for the server and scripts. The browser uses ./catalog. */
const PODCASTS: PodcastLesson[] = [theme01, theme02, theme03].map((podcast) =>
  podcastSchema.parse(podcast),
);

export function listPodcasts(): PodcastLesson[] {
  return PODCASTS;
}

export function getPodcast(id: string): PodcastLesson | undefined {
  return PODCASTS.find((podcast) => podcast.id === id);
}
