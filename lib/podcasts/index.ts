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
import theme11 from './content/fr-la-soupe-de-lucas.json';
import theme12 from './content/fr-chez-moi-chez-toi.json';
import theme13 from './content/fr-douze-kilos-de-citrons.json';
import theme14 from './content/fr-une-petite-robe-noire.json';
import theme15 from './content/fr-le-bel-homme-de-la-photo.json';
import theme16 from './content/fr-la-lampe-a-quarante-dollars.json';
import theme17 from './content/fr-le-treize-juillet.json';
import theme18 from './content/fr-il-fait-chaud-non.json';
import theme19 from './content/fr-au-premier-etage.json';
import theme20 from './content/fr-le-monsieur-du-cafe.json';
import theme21 from './content/fr-lucas-champion-de-hockey.json';
import theme22 from './content/fr-en-fin-de-semaine.json';
import theme23 from './content/fr-je-suis-dans-le-metro.json';
import theme24 from './content/fr-docteur-j-ai-mal-partout.json';
import theme25 from './content/fr-le-premier-jour-de-classe.json';
import theme26 from './content/fr-pourquoi-paris.json';
import theme27 from './content/fr-un-steak-bleu.json';
import theme28 from './content/fr-un-mois-a-paris.json';
import theme29 from './content/fr-le-grand-menage.json';
import theme30 from './content/fr-la-double-surprise.json';
import theme31 from './content/fr-le-sac-qui-a-miaule.json';
import theme32 from './content/fr-le-garcon-du-bateau.json';
import theme33 from './content/fr-tu-ne-vas-pas-me-croire.json';
import theme34 from './content/fr-la-maitresse-savait-tout.json';
import theme35 from './content/fr-il-faisait-nuit.json';
import theme36 from './content/fr-le-canape-le-moins-cher.json';
import theme37 from './content/fr-le-cinquieme-etage.json';
import theme38 from './content/fr-je-l-ai-eu.json';
import theme39 from './content/fr-un-cadeau-pour-une-amie.json';
import theme40 from './content/fr-les-comprimes-du-chat.json';
import theme41 from './content/fr-le-colis-de-montreal.json';
import theme42 from './content/fr-je-n-ai-jamais.json';
import theme43 from './content/fr-le-journal-de-l-immeuble.json';
import theme44 from './content/fr-la-reunion-de-lundi.json';
import theme45 from './content/fr-mon-telephone-est-mort.json';
import theme46 from './content/fr-la-marmotte-voleuse.json';
import theme47 from './content/fr-une-petite-fete.json';
import theme48 from './content/fr-vous-etes-parisien.json';
import theme49 from './content/fr-l-entretien.json';
import theme50 from './content/fr-vue-sur-la-tour-eiffel.json';
import theme51 from './content/fr-la-liste-de-janvier.json';
import theme52 from './content/fr-dix-millions.json';
import theme53 from './content/fr-il-parait-que-tu-te-maries.json';
import theme54 from './content/fr-la-poubelle-la-plus-propre.json';
import theme55 from './content/fr-deux-millions-de-vues.json';
import theme56 from './content/fr-je-veux-que-tu-restes.json';
import theme57 from './content/fr-ne-me-raconte-pas-la-fin.json';
import theme58 from './content/fr-j-avais-tout-prevu.json';
import theme59 from './content/fr-rendez-le-moi.json';
import theme60 from './content/fr-retour-a-l-universite.json';
import theme61 from './content/fr-toc-toc-toc.json';
import theme62 from './content/fr-il-faut-mettre-du-gaz.json';
import theme63 from './content/fr-quatorze-heures-de-sommeil.json';
import theme64 from './content/fr-un-an-deja.json';
import theme65 from './content/fr-pour-ou-contre.json';
import theme66 from './content/fr-le-chocolat-rend-intelligent.json';
import theme67 from './content/fr-si-j-avais-su.json';
import theme68 from './content/fr-bureau-avec-vue.json';
import theme69 from './content/fr-quarante-secondes-de-silence.json';
import theme70 from './content/fr-le-voleur-du-onzieme.json';
import theme71 from './content/fr-le-quart-d-heure-de-politesse.json';
import theme72 from './content/fr-une-oeuvre-bouleversante.json';
import theme73 from './content/fr-le-candidat-surprise.json';
import theme74 from './content/fr-demain-sans-faute.json';
import theme75 from './content/fr-poser-un-lapin.json';
import theme76 from './content/fr-changer-de-ton.json';
import theme77 from './content/fr-l-indice-croissant.json';
import theme78 from './content/fr-que-pense-mon-chat.json';
import theme79 from './content/fr-synergie.json';
import theme80 from './content/fr-l-affaire-croissant.json';
import theme81 from './content/fr-le-club-de-lecture.json';
import theme82 from './content/fr-paris-contre-montreal.json';
import theme83 from './content/fr-en-attendant-l-addition.json';
import theme84 from './content/fr-l-art-de-ne-pas-payer.json';
import theme85 from './content/fr-le-manuscrit-inedit.json';
import theme86 from './content/fr-barre-la-porte.json';
import theme87 from './content/fr-allo-je-suis-ou-montreal.json';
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
].map((podcast) => podcastSchema.parse(podcast));

export function listPodcasts(): PodcastLesson[] {
  return PODCASTS;
}

export function getPodcast(id: string): PodcastLesson | undefined {
  return PODCASTS.find((podcast) => podcast.id === id);
}
