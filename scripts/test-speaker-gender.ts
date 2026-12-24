/**
 * Unit checks for speaker-gender → TTS voice mapping.
 * Run: npx tsx scripts/test-speaker-gender.ts
 */
import {
  inferSpeakerGender,
  resolveSpeakerGenders,
} from '../lib/speakerGender';
import { existsSync } from 'fs';
import {
  ELEVENLABS_DIALOGUE_VOICES,
  GOOGLE_DIALOGUE_VOICES,
  assignDialogueVoices,
  getDialogueVoicePortrait,
  seededRandom,
} from '../lib/dialogueVoices';

let failed = 0;

function assert(name: string, condition: boolean, detail?: string) {
  if (condition) console.log(`PASS ${name}`);
  else {
    failed += 1;
    console.error(`FAIL ${name}${detail ? ` — ${detail}` : ''}`);
  }
}

function isMixed(genders: Map<string, string>): boolean {
  const values = [...genders.values()];
  return values.includes('female') && values.includes('male');
}

assert('Sophie is female', inferSpeakerGender('Sophie') === 'female');
assert('Lucas is male', inferSpeakerGender('Lucas') === 'male');
assert('Serveuse is female', inferSpeakerGender('Serveuse') === 'female');
assert('Serveur is male', inferSpeakerGender('Serveur') === 'male');
assert('Léa normalizes to female', inferSpeakerGender('Léa') === 'female');
assert('Marcus is male', inferSpeakerGender('Marcus') === 'male');
assert('Mme Dubois is female', inferSpeakerGender('Mme Dubois') === 'female');
assert('Dr. Hayes is unknown', inferSpeakerGender('Dr. Hayes') === 'unknown');

const mixed = resolveSpeakerGenders(['Marc: Salut Sophie !', 'Sophie: Salut Marc !']);
assert('Marc → male', mixed.get('Marc') === 'male');
assert('Sophie → female', mixed.get('Sophie') === 'female');

const maleFirst = resolveSpeakerGenders(['Lucas: Ça va ?', 'Marie: Oui !']);
assert('Lucas first still male', maleFirst.get('Lucas') === 'male');
assert('Marie second still female', maleFirst.get('Marie') === 'female');

// Arc pairs from the curriculum: learner is always male.
const twoMen = resolveSpeakerGenders(['Lucas: Bonjour Julien.', 'Julien: Salut Lucas !', 'Lucas: Ça va ?']);
assert('Lucas + Julien → one male, one female', isMixed(twoMen));
assert('Lucas (learner) keeps the male voice', twoMen.get('Lucas') === 'male');

const twoWomen = resolveSpeakerGenders(['Julie: Tu as passé un bon week-end ?', 'Sophie: Oui !', 'Julie: Super !']);
assert('Julie + Sophie → one male, one female', isMixed(twoWomen));
assert('Julie (first) keeps the female voice', twoWomen.get('Julie') === 'female');

const doctor = resolveSpeakerGenders(['Jake: Hi, doctor.', 'Dr. Hayes: Hello Jake.']);
assert('Jake → male', doctor.get('Jake') === 'male');
assert('Dr. Hayes → female (missing gender)', doctor.get('Dr. Hayes') === 'female');

const marcus = resolveSpeakerGenders(['Jake: Hey Marcus.', 'Marcus: Hey!']);
assert('Jake + Marcus → mixed', isMixed(marcus));

const mission = resolveSpeakerGenders(['Você: Bonjour.', 'Serveur: Bonjour, monsieur.']);
assert('Você + Serveur → mixed', isMixed(mission));
assert('Serveur keeps male', mission.get('Serveur') === 'male');

const unlabeled = resolveSpeakerGenders(['Bonjour.', 'Salut.']);
assert('Unlabeled pair → mixed', isMixed(unlabeled));

// Voice catalog: 6 + 6 per language and provider, unique names, a portrait each.
const allNames: string[] = [];
for (const language of ['fr', 'en'] as const) {
  for (const gender of ['female', 'male'] as const) {
    const google = GOOGLE_DIALOGUE_VOICES[language][gender];
    const eleven = ELEVENLABS_DIALOGUE_VOICES[language][gender].map((v) => v.name);
    assert(`Google ${language} ${gender} has 6 voices`, google.length === 6);
    assert(`ElevenLabs ${language} ${gender} has 6 voices`, eleven.length === 6);
    allNames.push(...google, ...eleven);
    for (const name of [...google, ...eleven]) {
      const portrait = getDialogueVoicePortrait(name);
      if (!portrait || !existsSync(`public/images/dialogue-voices/${portrait}.jpg`)) {
        assert(`${name} has a portrait file`, false, String(portrait));
      }
    }
  }
}
const uniqueNames = new Set(allNames);
assert('Voice names are unique per voice', uniqueNames.size === allNames.length, `${uniqueNames.size}/${allNames.length}`);

const pair = new Map([
  ['Lucas', 'male' as const],
  ['Camille', 'female' as const],
]);
for (let run = 0; run < 50; run++) {
  const avoid = ['Puck', 'Aoede', 'Kore', 'Charon'];
  const voices = assignDialogueVoices(pair, GOOGLE_DIALOGUE_VOICES.fr, (n) => n, avoid);
  const picked = [...voices.values()];
  if (picked.some((v) => avoid.includes(v))) {
    assert('Recent voices are skipped', false, picked.join(','));
    break;
  }
  if (!GOOGLE_DIALOGUE_VOICES.fr.male.includes(voices.get('Lucas')!)) {
    assert('Lucas gets a male voice', false, voices.get('Lucas'));
    break;
  }
}
const seen = new Set(
  Array.from({ length: 60 }, () => assignDialogueVoices(pair, GOOGLE_DIALOGUE_VOICES.fr, (n) => n).get('Camille')),
);
assert('Random pick spreads over the female pool', seen.size >= 5, `${seen.size}`);

const draw = (text: string) =>
  [...assignDialogueVoices(pair, ELEVENLABS_DIALOGUE_VOICES.fr, (v) => v.name, [], seededRandom(text)).values()]
    .map((v) => v.name)
    .join();
assert('The same dialogue always gets the same voices', draw('Bonjour !') === draw('Bonjour !'));
assert(
  'Different dialogues get different voices',
  new Set(Array.from({ length: 40 }, (_, i) => draw(`Bonjour ${i}`))).size > 10,
);

if (failed > 0) {
  console.error(`\n${failed} failed`);
  process.exit(1);
}
console.log('\nAll assertions passed');
