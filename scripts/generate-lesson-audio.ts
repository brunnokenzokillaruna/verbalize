/**
 * Records every line of the prepared lessons, the words they save in the learner's bank, the
 * grammar guide, and the key words of the French songs and podcasts, once, in public/audio/lessons.
 * Lines that already have a file, here or in R2, are skipped, so running it again costs nothing.
 * Then send the new files with scripts/upload-media.ts.
 *
 *   npx tsx scripts/generate-lesson-audio.ts            shows what is missing and its cost
 *   npx tsx scripts/generate-lesson-audio.ts --list     also lists the missing lines
 *   npx tsx scripts/generate-lesson-audio.ts --write    records it (needs ELEVENLABS_API_KEY and ffmpeg)
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { getCharacterVoice, recordedLinePath, spokenText } from '../lib/characterVoices';
import { ELEVENLABS_MODEL_ID, LEARNER_VOICE_SETTINGS } from '../lib/elevenLabsModel';
import { listGrammarLines } from '../lib/grammarGuide/text';
import { getSeedLessonScript, listSeedLessonIds } from '../lib/lessonScripts';
import { lessonSavedItems } from '../lib/lessonScripts/savedItems';
import { listPodcasts } from '../lib/podcasts';
import { listSongs } from '../lib/songs';
import { SONG_READER } from '../lib/songs/catalog';
import { listSpokenLines } from '../lib/lessonScripts/spokenLines';
import { vocabDisplayWord } from '../lib/vocabCanonical';
import { listGrammarPages } from './grammar/pages';
import { localFile, missingMedia } from './mediaFiles';

const PARALLEL = 3;
/** Credits per letter through the API on the Creator plan (Starter: 0.4), measured in December 2026. */
const CREDITS_PER_LETTER = 0.44;
/** Mean volume of every file, so the waiter is as loud as the station agent. */
const TARGET_DB = -20;
/** Words the voice misreads when they stand alone, spelled the way they sound. */
const SAY_AS: Record<string, string> = {
  pull: 'pul',
  eau: 'ô',
  sept: 'cette',
  vin: 'vingt',
  chaude: 'chôde',
  'chaud, chaude': 'chaut, chaude.',
  nous: '« nous »',
  "s'appeler": "s'appeler.",
  "l'eau": "l'eau.",
  acheter: 'acheter.',
  sans: 'sans.',
  'un bébé': 'un bébé.',
  ces: 'ces.',
  'roux, rousse': 'roux. rousse.',
  "Il n'y a pas d'œufs.": "Il n'y a pas d'eux.",
  'une baignoire': 'une baignoire.',
  caler: 'caler.',
  mars: 'mars.',
  lit: '« li »',
  train: '« train »',
  "l'appel": 'la pelle.',
  'ils dorment': '« ils dorme »',
  'il est en train de lire': 'il est en train de lire.',
  'un seau': 'un seau.',
  'un vol': '« un vol »',
  'une tuque': 'une tuque.',
  'un bulletin': 'un bulletin.',
  // Names of the letters.
  G: 'gé',
  H: 'ache',
  W: 'double vé',
  Y: 'i grec',
  J: 'ji',
  U: 'u',
  I: 'i',
  E: 'eux',
  O: 'oh',
  K: 'ka',
  Q: 'cu',
  'B, C, D, G, P, T, V': 'bé, cé, dé, gé, pé, té, vé.',
  'F, L, M, N, R, S': 'effe, elle, emme, enne, erre, esse.',
  'A, H, K': 'a, ache, ka.',
  'I, J, X': 'i, ji, ix.',
  'W, Y, Z': 'double vé, i grec, zède.',
};

type Recording = { file: string; voiceId: string; who: string; text: string };
/** By content path. */
const recordings = new Map<string, Recording>();
function addLine(id: string, speaker: string, text: string) {
  const voice = getCharacterVoice('fr', speaker);
  if (!voice) throw new Error(`${id}: no voice for ${speaker}`);
  const path = recordedLinePath(voice, text);
  recordings.set(path, {
    file: localFile(path),
    voiceId: voice.id,
    who: speaker,
    text: spokenText(text),
  });
}
for (const id of listSeedLessonIds()) {
  const script = getSeedLessonScript(id);
  if (!script) throw new Error(`Invalid script: ${id}`);
  for (const { speaker, text } of listSpokenLines(script)) addLine(id, speaker, text);
  for (const { word } of lessonSavedItems(script)) addLine(id, 'Camille', vocabDisplayWord(word));
}
for (const song of listSongs().filter((s) => s.language === 'fr')) {
  for (const { word } of song.keywords) addLine(song.id, SONG_READER, word);
}
for (const podcast of listPodcasts().filter((p) => p.language === 'fr')) {
  for (const { word } of podcast.words) addLine(podcast.id, SONG_READER, word);
}
for (const page of listGrammarPages()) {
  for (const text of listGrammarLines(page)) addLine(page.id, 'Camille', text);
}

function ffmpeg(args: string[], input: Buffer) {
  const run = spawnSync('ffmpeg', ['-hide_banner', '-i', '-', ...args], { input });
  if (run.status !== 0) throw new Error(`ffmpeg: ${run.error ?? run.stderr}`);
  return run;
}

function evenVolume(audio: Buffer): Buffer {
  const report = ffmpeg(['-af', 'volumedetect', '-f', 'null', '-'], audio).stderr.toString();
  const mean = Number(/mean_volume: (-?[\d.]+)/.exec(report)?.[1]);
  if (Number.isNaN(mean)) throw new Error('ffmpeg: no volume found');
  const filter = `volume=${(TARGET_DB - mean).toFixed(1)}dB,alimiter=limit=0.89:level=false`;
  return ffmpeg(['-af', filter, '-b:a', '64k', '-f', 'mp3', '-'], audio).stdout;
}

async function record({ file, voiceId, who, text }: Recording) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`;
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'xi-api-key': process.env.ELEVENLABS_API_KEY ?? '',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: SAY_AS[text] ?? text,
        model_id: ELEVENLABS_MODEL_ID,
        language_code: 'fr',
        voice_settings: LEARNER_VOICE_SETTINGS,
      }),
    });
    if (res.ok) {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, evenVolume(Buffer.from(await res.arrayBuffer())));
      console.log(`${basename(file)}  ${who}: ${text}`);
      return;
    }
    const busy = res.status === 429 || res.status === 409 || res.status >= 500;
    if (!busy || attempt === 4) throw new Error(`${res.status} ${await res.text()}`);
    await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
  }
}

async function main() {
  const missing = (await missingMedia(recordings.keys())).map((path) => recordings.get(path)!);
  const letters = missing.reduce((sum, r) => sum + r.text.length, 0);
  const credits = Math.ceil(letters * CREDITS_PER_LETTER);
  console.log(
    `${recordings.size} lines, ${missing.length} to record, ${letters} letters, about ${credits} credits`,
  );
  if (process.argv.includes('--list')) for (const r of missing) console.log(`${r.who}: ${r.text}`);
  if (!process.argv.includes('--write')) return;
  const queue = [...missing];
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      for (let next = queue.shift(); next; next = queue.shift()) await record(next);
    }),
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
