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
import theme46 from './content/fr-la-marmotte-qui-chante.json';
import theme47 from './content/fr-joyeux-tout.json';
import theme48 from './content/fr-je-vais-le-faire.json';
import theme49 from './content/fr-je-serais-parfait.json';
import theme50 from './content/fr-l-appartement-dont-je-reve.json';
import theme51 from './content/fr-des-que-j-aurai-le-temps.json';
import theme52 from './content/fr-si-j-etais-un-oiseau.json';
import theme53 from './content/fr-il-parait-que.json';
import theme54 from './content/fr-le-jardin-sur-le-toit.json';
import theme55 from './content/fr-celui-qui-clique.json';
import theme56 from './content/fr-je-veux-que-tu-viennes.json';
import theme57 from './content/fr-en-regardant-l-ecran.json';
import theme58 from './content/fr-j-avais-tout-prevu.json';
import theme59 from './content/fr-rends-le-moi.json';
import theme60 from './content/fr-avant-que-la-cloche-sonne.json';
import theme61 from './content/fr-le-voisin-du-dessus.json';
import theme62 from './content/fr-ni-carte-ni-boussole.json';
import theme63 from './content/fr-chacun-son-souffle.json';
import theme64 from './content/fr-un-an-deja.json';
import theme65 from './content/fr-bien-que-tu-cries.json';
import theme66 from './content/fr-la-decouverte.json';
import theme67 from './content/fr-si-j-avais-su.json';
import theme68 from './content/fr-quand-j-aurai-fini.json';
import theme69 from './content/fr-il-a-dit-qu-il-viendrait.json';
import theme70 from './content/fr-a-la-une.json';
import theme71 from './content/fr-le-pont-sur-lequel-on-danse.json';
import theme72 from './content/fr-bleu-fatigue.json';
import theme73 from './content/fr-une-voix-de-plus.json';
import theme74 from './content/fr-ce-que-je-ne-dis-pas.json';
import theme75 from './content/fr-j-ai-pose-un-lapin.json';
import theme76 from './content/fr-autour-de-la-table.json';
import theme77 from './content/fr-faute-de-monnaie.json';
import theme78 from './content/fr-jusqu-ou-irons-nous.json';
import theme79 from './content/fr-veuillez-agreer.json';
import theme80 from './content/fr-nonobstant-la-pluie.json';
import theme81 from './content/fr-il-fut-un-soir.json';
import theme82 from './content/fr-c-est-ainsi-que-je-parle.json';
import theme83 from './content/fr-le-vertige-et-le-cafe.json';
import theme84 from './content/fr-ce-monde-je-l-aime.json';
import theme85 from './content/fr-le-bateau-sans-voyelles.json';
import theme86 from './content/fr-mille-accents.json';
import theme87 from './content/fr-le-dernier-mot.json';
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
  theme46,
  theme47,
  theme48,
  theme49,
  theme50,
  theme51,
  theme52,
  theme53,
  theme54,
  theme55,
  theme56,
  theme57,
  theme58,
  theme59,
  theme60,
  theme61,
  theme62,
  theme63,
  theme64,
  theme65,
  theme66,
  theme67,
  theme68,
  theme69,
  theme70,
  theme71,
  theme72,
  theme73,
  theme74,
  theme75,
  theme76,
  theme77,
  theme78,
  theme79,
  theme80,
  theme81,
  theme82,
  theme83,
  theme84,
  theme85,
  theme86,
  theme87,
].map((song) => songLessonSchema.parse(song));

export function listSongs(): SongLesson[] {
  return SONGS;
}

export function getSong(id: string): SongLesson | undefined {
  return SONGS.find((song) => song.id === id);
}
