import theme01 from './content/fr-salut-cest-moi.json';
import theme02 from './content/fr-lucas.json';
import theme03 from './content/fr-je-vais-a-paris.json';
import theme04 from './content/fr-chambre-vingt-deux.json';
import theme05 from './content/fr-voici-mes-voisins.json';
import theme06 from './content/fr-j-ai-faim.json';
import theme07 from './content/fr-le-chat-est-sous-le-lit.json';
import theme08 from './content/fr-ma-famille.json';
import theme09 from './content/fr-sept-heures-et-quart.json';
import theme10 from './content/fr-un-cafe.json';
import theme11 from './content/fr-il-n-y-a-pas-de-pain.json';
import theme12 from './content/fr-chez-moi-chez-toi.json';
import theme13 from './content/fr-un-kilo-de-soleil.json';
import theme14 from './content/fr-une-petite-robe-noire.json';
import theme15 from './content/fr-qui-est-ce-sur-la-photo.json';
import theme16 from './content/fr-c-est-trop-cher.json';
import theme17 from './content/fr-du-lundi-au-dimanche.json';
import theme18 from './content/fr-quel-temps-fait-il.json';
import theme19 from './content/fr-tournez-a-gauche.json';
import theme20 from './content/fr-d-ou-viens-tu.json';
import theme21 from './content/fr-j-aime-nager.json';
import theme22 from './content/fr-on-y-va.json';
import theme23 from './content/fr-allo-c-est-moi.json';
import theme24 from './content/fr-aie-aie-aie.json';
import theme25 from './content/fr-la-lecon-du-lundi.json';
import theme26 from './content/fr-pourquoi-paris.json';
import theme27 from './content/fr-une-table-pour-deux.json';
import theme28 from './content/fr-ma-nouvelle-vie.json';
import theme29 from './content/fr-samedi-dimanche.json';
import theme30 from './content/fr-je-suis-partie.json';
import theme31 from './content/fr-as-tu-vu-mon-sac.json';
import theme32 from './content/fr-la-valise-de-grand-mere.json';
import theme33 from './content/fr-tu-ne-vas-pas-me-croire.json';
import theme34 from './content/fr-quand-j-etais-petit.json';
import theme35 from './content/fr-il-faisait-nuit.json';
import theme36 from './content/fr-plus-belle-que-paris.json';
import theme37 from './content/fr-tous-les-cartons.json';
import theme38 from './content/fr-voie-numero-neuf.json';
import theme39 from './content/fr-je-lui-offre-une-chanson.json';
import theme40 from './content/fr-reposez-vous.json';
import theme41 from './content/fr-j-y-vais-j-en-ai.json';
import theme42 from './content/fr-tu-as-deja-vu-la-mer.json';
import theme43 from './content/fr-depuis-que-tu-es-loin.json';
import theme44 from './content/fr-lundi-je-changerai.json';
import theme45 from './content/fr-mot-de-passe-oublie.json';
import { songLessonSchema, type SongLesson } from './schema';

/** Every song with its lyrics: for the server and scripts. The browser uses ./catalog. */
const SONGS: SongLesson[] = [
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
  theme11,
  theme12,
  theme13,
  theme14,
  theme15,
  theme16,
  theme17,
  theme18,
  theme19,
  theme20,
  theme21,
  theme22,
  theme23,
  theme24,
  theme25,
  theme26,
  theme27,
  theme28,
  theme29,
  theme30,
  theme31,
  theme32,
  theme33,
  theme34,
  theme35,
  theme36,
  theme37,
  theme38,
  theme39,
  theme40,
  theme41,
  theme42,
  theme43,
  theme44,
  theme45,
].map((song) => songLessonSchema.parse(song));

export function listSongs(): SongLesson[] {
  return SONGS;
}

export function getSong(id: string): SongLesson | undefined {
  return SONGS.find((song) => song.id === id);
}
