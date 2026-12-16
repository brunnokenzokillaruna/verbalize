import type { ProficiencyLevel, SupportedLanguage } from '../../types';

/** Plausible "already learned" words per level, so the hook picks new words like it would for a real learner. */
const FR_A1 = [
  'être', 'avoir', 'aller', 'faire', 'vouloir', 'pouvoir', 'aimer', 'parler', 'manger', 'boire', 'habiter', 'travailler',
  'bonjour', 'salut', 'merci', 'oui', 'non', 'au revoir', "s'il vous plaît", 'je', 'tu', 'il', 'elle', 'nous', 'vous',
  'ils', 'le', 'la', 'les', 'un', 'une', 'des', 'et', 'mais', 'ou', 'avec', 'pour', 'dans', 'sur', 'à', 'de', 'en',
  'maison', 'ami', 'amie', 'famille', 'père', 'mère', 'frère', 'sœur', 'café', 'pain', 'eau', 'ville', 'rue', 'école',
  'jour', 'nuit', 'matin', 'soir', 'aujourd\'hui', 'demain', 'hier', 'bien', 'mal', 'très', 'petit', 'grand', 'bon',
  'nouveau', 'beau', 'heure', 'temps', 'argent', 'travail', 'chien', 'chat', 'voiture', 'train', 'gare',
];
const FR_A2 = [
  'venir', 'partir', 'arriver', 'prendre', 'mettre', 'voir', 'savoir', 'connaître', 'devoir', 'dire', 'acheter',
  'payer', 'chercher', 'trouver', 'attendre', 'appeler', 'commencer', 'finir', 'oublier', 'penser', 'croire',
  'magasin', 'marché', 'restaurant', 'hôtel', 'chambre', 'clé', 'billet', 'voyage', 'vacances', 'plage', 'montagne',
  'semaine', 'mois', 'année', 'week-end', 'déjà', 'encore', 'toujours', 'jamais', 'souvent', 'parfois', 'trop',
  'beaucoup', 'peu', 'assez', 'parce que', 'quand', 'si', 'alors', 'donc', 'avant', 'après', 'pendant', 'depuis',
  'médecin', 'pharmacie', 'malade', 'fatigué', 'content', 'triste', 'cher', 'pas cher', 'facile', 'difficile',
];
const FR_B1 = [
  'réussir', 'échouer', 'expliquer', 'proposer', 'accepter', 'refuser', 'décider', 'choisir', 'essayer', 'éviter',
  'regretter', 'espérer', 'craindre', 'promettre', 'prévenir', 'réunion', 'entreprise', 'équipe', 'collègue', 'patron',
  'client', 'projet', 'problème', 'solution', 'erreur', 'retard', 'délai', 'rapport', 'dossier', 'courriel', 'avis',
  'raison', 'cause', 'conséquence', 'situation', 'confiance', 'avenir', 'expérience', 'pourtant', 'cependant',
  'en effet', 'd\'ailleurs', 'au moins', 'plutôt', 'surtout', 'vraiment', 'peut-être', 'sans doute', 'quand même',
];
const FR_B2 = [
  'négocier', 'convaincre', 'justifier', 'exiger', 'reprocher', 'admettre', 'reconnaître', 'supposer', 'gérer',
  'contrat', 'budget', 'bénéfice', 'perte', 'marché', 'concurrent', 'stratégie', 'crise', 'risque', 'décision',
  'compromis', 'accord', 'désaccord', 'argument', 'point de vue', 'responsabilité', 'crédibilité', 'réputation',
  'néanmoins', 'toutefois', 'en revanche', 'par contre', 'au contraire', 'bien que', 'même si', 'malgré', 'afin de',
  'pour que', 'à moins que', 'grâce à', 'à cause de', 'lorsque', 'dont', 'lequel',
];
const FR_C1 = [
  'gouvernement', 'diplomatie', 'frontière', 'puissance', 'alliance', 'conflit', 'sanction', 'traité', 'négociation',
  'tension', 'enjeu', 'régime', 'élection', 'opinion publique', 'désinformation', 'souveraineté', 'influence',
  'affirmer', 'nier', 'prétendre', 'souligner', 'contester', 'remettre en cause', 's\'engager', 's\'opposer',
  'inévitable', 'légitime', 'ambigu', 'lucide', 'désormais', 'auparavant', 'davantage', 'guère', 'en outre',
  'par ailleurs', 'en somme', 'faute de', 'en raison de', 'au sein de', 'vis-à-vis de', 'quoi qu\'il en soit',
];

const EN_A1 = [
  'be', 'have', 'go', 'do', 'want', 'can', 'like', 'eat', 'drink', 'live', 'work', 'hello', 'hi', 'thanks', 'yes',
  'no', 'bye', 'please', 'I', 'you', 'he', 'she', 'we', 'they', 'the', 'a', 'and', 'but', 'or', 'with', 'for', 'in',
  'on', 'at', 'house', 'friend', 'family', 'father', 'mother', 'brother', 'sister', 'coffee', 'bread', 'water',
  'city', 'street', 'school', 'day', 'night', 'morning', 'evening', 'today', 'tomorrow', 'yesterday', 'good', 'bad',
  'very', 'small', 'big', 'new', 'time', 'money', 'job', 'dog', 'cat', 'car', 'train', 'station',
];
const EN_A2 = [
  'come', 'leave', 'arrive', 'take', 'put', 'see', 'know', 'must', 'say', 'buy', 'pay', 'look for', 'find', 'wait',
  'call', 'start', 'finish', 'forget', 'think', 'believe', 'store', 'market', 'restaurant', 'hotel', 'room', 'key',
  'ticket', 'trip', 'vacation', 'beach', 'week', 'month', 'year', 'weekend', 'already', 'still', 'always', 'never',
  'often', 'sometimes', 'too', 'a lot', 'a little', 'because', 'when', 'if', 'so', 'before', 'after', 'during',
  'doctor', 'pharmacy', 'sick', 'tired', 'happy', 'sad', 'expensive', 'cheap', 'easy', 'hard',
];
const EN_B1 = [
  'succeed', 'fail', 'explain', 'suggest', 'accept', 'refuse', 'decide', 'choose', 'try', 'avoid', 'regret', 'hope',
  'promise', 'warn', 'meeting', 'company', 'team', 'coworker', 'boss', 'client', 'project', 'problem', 'solution',
  'mistake', 'delay', 'deadline', 'report', 'email', 'opinion', 'reason', 'situation', 'trust', 'future',
  'experience', 'however', 'actually', 'at least', 'rather', 'especially', 'really', 'maybe', 'probably', 'anyway',
];
const EN_B2 = [
  'negotiate', 'convince', 'justify', 'demand', 'admit', 'acknowledge', 'assume', 'manage', 'contract', 'budget',
  'profit', 'loss', 'competitor', 'strategy', 'crisis', 'risk', 'decision', 'compromise', 'agreement', 'argument',
  'point of view', 'responsibility', 'credibility', 'reputation', 'nevertheless', 'on the other hand', 'although',
  'even if', 'despite', 'in order to', 'unless', 'thanks to', 'because of', 'whose', 'which',
];
const EN_C1 = [
  'government', 'diplomacy', 'border', 'power', 'alliance', 'conflict', 'sanction', 'treaty', 'negotiation',
  'tension', 'stake', 'regime', 'election', 'public opinion', 'disinformation', 'sovereignty', 'influence', 'claim',
  'deny', 'stress', 'challenge', 'question', 'commit', 'oppose', 'inevitable', 'legitimate', 'ambiguous',
  'henceforth', 'previously', 'hardly', 'moreover', 'furthermore', 'in short', 'for lack of', 'due to', 'within',
];

const ORDER: ProficiencyLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export function knownVocabularyFor(language: SupportedLanguage, level: ProficiencyLevel): string[] {
  const tiers = language === 'fr' ? [FR_A1, FR_A2, FR_B1, FR_B2, FR_C1, FR_C1] : [EN_A1, EN_A2, EN_B1, EN_B2, EN_C1, EN_C1];
  const upTo = ORDER.indexOf(level);
  // A learner starting level X knows the words of the levels below it (A1 learners know a little of A1).
  const words = upTo === 0 ? tiers[0].slice(0, 40) : tiers.slice(0, upTo).flat();
  return [...new Set(words)];
}
