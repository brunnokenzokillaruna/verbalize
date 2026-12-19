/**
 * Unit checks for speaker-gender → TTS voice mapping.
 * Run: npx tsx scripts/test-speaker-gender.ts
 */
import {
  inferSpeakerGender,
  resolveSpeakerGenders,
} from '../lib/speakerGender';
import { pickDialogueVoice } from '../lib/dialogueVoicePick';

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

// Voice variety: deterministic per dialogue, varies across dialogues.
const pool = ['A', 'B', 'C', 'D'] as const;
const seedA = 'Lucas: Bonjour.\nCamille: Salut.';
assert('Same dialogue → same voice', pickDialogueVoice(pool, seedA, 'x') === pickDialogueVoice(pool, seedA, 'x'));
const picks = new Set(
  Array.from({ length: 40 }, (_, i) => pickDialogueVoice(pool, `Lucas: phrase ${i}`, 'x')),
);
assert('Different dialogues use different voices', picks.size >= 3, `got ${[...picks].join(',')}`);

if (failed > 0) {
  console.error(`\n${failed} failed`);
  process.exit(1);
}
console.log('\nAll assertions passed');
