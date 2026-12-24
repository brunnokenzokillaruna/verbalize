import theme01 from './content/fr-allo-je-suis-ou.json';
import theme02 from './content/fr-monsieur-gagne.json';
import theme03 from './content/fr-bienvenue-a-l-aeroport.json';
import theme04 from './content/fr-chambre-dix-neuf.json';
import theme05 from './content/fr-qui-est-croissant.json';
import theme06 from './content/fr-j-ai-froid.json';
import theme07 from './content/fr-le-chat-invisible.json';
import theme08 from './content/fr-la-star-de-la-famille.json';
import theme09 from './content/fr-toujours-a-six-heures.json';
import theme10 from './content/fr-le-dejeuner-de-lucas.json';
import { podcastSchema, type PodcastLesson } from './schema';

/** Every episode with its conversation: for the server and scripts. The browser uses ./catalog. */
const PODCASTS: PodcastLesson[] = [
  theme01,
  theme02,
  theme03,
  theme04,
  theme05,
  theme06,
  theme07,
  theme08,
  theme09,
  theme10,
].map((podcast) => podcastSchema.parse(podcast));

export function listPodcasts(): PodcastLesson[] {
  return PODCASTS;
}

export function getPodcast(id: string): PodcastLesson | undefined {
  return PODCASTS.find((podcast) => podcast.id === id);
}
