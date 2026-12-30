/**
 * Records one podcast episode (lib/podcasts/content/<id>.json), mixes it into two files in
 * public/audio/podcasts and writes the time of every word back into the episode.
 *
 *   npx tsx scripts/podcast-audio.ts <episode.json> <raw folder> <name>            what is missing, and its cost
 *   npx tsx scripts/podcast-audio.ts <episode.json> <raw folder> <name> --write    records and mixes
 *
 * Recordings are paid. Keep the raw folder, outside this repository: what is already there is
 * never recorded again, so an episode can be mixed again for free. It holds, for each part,
 * the mp3 and the JSON of the ElevenLabs answer: `conversa`, `ligacao`, `fim-1` to `fim-3`.
 * The two fixed opening lines are shared by all episodes, in `../comum/abertura`. An optional
 * `ambiente.mp3`, a loop of the place, plays very low under the conversation.
 * Needs ELEVENLABS_API_KEY to record, and ffmpeg.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { getCharacterVoice } from '../lib/characterVoices';
import { ELEVENLABS_MODEL_ID } from '../lib/elevenLabsModel';
import { podcastSchema, type PodcastLine } from '../lib/podcasts/schema';
import { songWords } from '../lib/songs/schema';

const [episodePath, rawFolder, name] = process.argv.slice(2);
if (!name) throw new Error('Usage: podcast-audio.ts <episode.json> <raw folder> <name> [--write]');

const RATE = 44100;
/** Lines of the fixed opening, at the top of every episode. */
const OPENING_LINES = 2;
/** Air added between two lines, for ears that are still learning. */
const LINE_GAP = 0.25;
const AFTER_OPENING = 0.7;
/** Silence between the stretches of the final scene, so none leaks into the next. */
const STRETCH_GAP = 1;
const LEAD_IN = 0.9;
const LEAD_OUT = 1.2;
const VOICE_DB = -19;
/** How much of the difference to VOICE_DB is corrected: a whisper stays softer than a shout. */
const EVENING = 0.7;
const AMBIENCE_DB = { alone: -33, underVoice: -43 };

interface Raw {
  alignment: {
    characters: string[];
    character_start_times_seconds: number[];
    character_end_times_seconds: number[];
  };
  voice_segments: {
    start_time_seconds: number;
    end_time_seconds: number;
    character_start_index: number;
    character_end_index: number;
  }[];
}
type Part = { file: string; lines: PodcastLine[] };

const episode = podcastSchema.parse(JSON.parse(readFileSync(episodePath, 'utf8')));
const { lines, choice } = episode;
const opening: Part = {
  file: join(rawFolder, '..', 'comum', 'abertura'),
  lines: lines.slice(0, OPENING_LINES),
};
const conversation: Part = {
  file: join(rawFolder, 'conversa'),
  lines: lines.slice(OPENING_LINES),
};
const finale: Part[] = [
  { file: join(rawFolder, 'ligacao'), lines: choice.lines },
  ...choice.endings.map((ending, i) => ({
    file: join(rawFolder, `fim-${i + 1}`),
    lines: ending.lines,
  })),
];

const said = (line: PodcastLine) => (line.say ?? line.text).replace(/\s/g, ' ');

async function record({ file, lines: spoken }: Part) {
  const inputs = spoken.map((line) => {
    const voice = getCharacterVoice(episode.language, line.speaker);
    if (!voice) throw new Error(`No voice for ${line.speaker}`);
    return { text: said(line), voice_id: voice.id };
  });
  const res = await fetch(
    'https://api.elevenlabs.io/v1/text-to-dialogue/with-timestamps?output_format=mp3_44100_128',
    {
      method: 'POST',
      headers: {
        'xi-api-key': process.env.ELEVENLABS_API_KEY ?? '',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs,
        model_id: ELEVENLABS_MODEL_ID,
        language_code: episode.language,
      }),
    },
  );
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  const { audio_base64, ...raw } = (await res.json()) as Raw & { audio_base64: string };
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(`${file}.mp3`, Buffer.from(audio_base64, 'base64'));
  writeFileSync(`${file}.json`, JSON.stringify(raw));
}

function ffmpeg(args: string[], input?: Buffer): Buffer {
  const run = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', ...args], {
    input,
    maxBuffer: 2 ** 28,
  });
  if (run.status !== 0) throw new Error(`ffmpeg: ${run.error ?? run.stderr}`);
  return run.stdout;
}

function decode(file: string): Float32Array {
  const pcm = ffmpeg(['-i', file, '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-']);
  return new Float32Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + pcm.byteLength));
}

const at = (seconds: number) => Math.round(seconds * RATE);
const gain = (db: number) => 10 ** (db / 20);
const round = (seconds: number) => Math.round(seconds * 100) / 100;

function level(samples: Float32Array): number {
  let sum = 0;
  for (const s of samples) sum += s * s;
  return 10 * Math.log10(sum / Math.max(1, samples.length) + 1e-10);
}

/** The quietest moment near the border between two lines, which is only approximate. */
function quietCut(audio: Float32Array, border: number): number {
  const half = at(0.02);
  let best = at(border);
  let lowest = Infinity;
  for (let t = at(border - 0.3); t <= at(border + 0.3); t += half) {
    const energy = level(audio.subarray(Math.max(0, t - half), t + half));
    if (energy < lowest - 0.5) [best, lowest] = [t, energy];
  }
  return best;
}

/** Word times of one line in its recording, without the emotion tags. */
function wordTimes(line: PodcastLine, raw: Raw, index: number): [number, number][] {
  const { characters, character_start_times_seconds, character_end_times_seconds } = raw.alignment;
  const segment = raw.voice_segments[index];
  const letters: [string, number, number][] = [];
  let inTag = false;
  for (let i = segment.character_start_index; i < segment.character_end_index; i++) {
    const c = characters[i];
    if (c === '[') inTag = true;
    if (!inTag && c.trim())
      letters.push([c, character_start_times_seconds[i], character_end_times_seconds[i]]);
    if (c === ']') inTag = false;
  }
  const expected = line.text.replace(/\s/g, '');
  const got = letters.map(([c]) => c).join('');
  if (got !== expected) throw new Error(`${line.id}: recorded "${got}", written "${expected}"`);
  let next = 0;
  return songWords(line.text).map((word) => {
    const own = letters.slice(next, (next += word.replace(/\s/g, '').length));
    return [own[0][1], own[own.length - 1][2]];
  });
}

/** Pieces of sound on a timeline that grows as they are placed. */
class Timeline {
  private pieces: { from: number; samples: Float32Array }[] = [];
  end = 0;

  rest(seconds: number) {
    this.end += at(seconds);
  }

  addPart({ file, lines: spoken }: Part) {
    const audio = decode(`${file}.mp3`);
    const raw = JSON.parse(readFileSync(`${file}.json`, 'utf8')) as Raw;
    if (raw.voice_segments.length !== spoken.length)
      throw new Error(`${file}: ${raw.voice_segments.length} lines, expected ${spoken.length}`);
    const cuts = [
      0,
      ...raw.voice_segments.slice(1).map((s) => quietCut(audio, s.start_time_seconds)),
      audio.length,
    ];
    spoken.forEach((line, i) => {
      if (i > 0) this.rest(LINE_GAP);
      const samples = audio.slice(cuts[i], cuts[i + 1]);
      const loudness = level(samples);
      const volume = gain((VOICE_DB - loudness) * EVENING);
      const fade = at(0.008);
      for (let s = 0; s < samples.length; s++) {
        samples[s] *= volume * Math.min(1, s / fade, (samples.length - 1 - s) / fade);
      }
      const shift = (this.end - cuts[i]) / RATE;
      const [first, last] = [this.end / RATE, (this.end + samples.length) / RATE];
      const inside = (seconds: number) => Math.min(last, Math.max(first, seconds + shift));
      let clock = 0;
      line.times = wordTimes(line, raw, i).map(([a, b]) => {
        // Words squeezed at the edge of the cut still run forward.
        const start = Math.max(round(inside(a)), clock);
        clock = Math.max(round(inside(b)), round(start + 0.02));
        return [start, clock];
      });
      this.pieces.push({ from: this.end, samples });
      this.end += samples.length;
    });
  }

  mix(ambience?: Float32Array): Float32Array {
    const out = new Float32Array(this.end);
    if (ambience) {
      const base = -level(ambience);
      const first = this.pieces[0].from;
      const last = this.pieces[this.pieces.length - 1];
      const voiceEnd = last.from + last.samples.length;
      const ramp = at(0.6);
      for (let s = 0; s < out.length; s++) {
        // 1 before and after the conversation, 0 while someone is talking.
        const alone = Math.min(1, Math.max(0, (first - s) / ramp, (s - voiceEnd) / ramp));
        const db = AMBIENCE_DB.underVoice + (AMBIENCE_DB.alone - AMBIENCE_DB.underVoice) * alone;
        const edge = Math.min(1, s / at(0.4), (out.length - s) / at(0.8));
        out[s] = ambience[s % ambience.length] * gain(base + db) * edge;
      }
    }
    for (const { from, samples } of this.pieces) {
      for (let s = 0; s < samples.length; s++) out[from + s] += samples[s];
    }
    return out;
  }

  save(file: string, ambience?: Float32Array): number {
    const pcm = Buffer.from(this.mix(ambience).buffer);
    mkdirSync(dirname(file), { recursive: true });
    ffmpeg(
      // prettier-ignore
      ['-y', '-f', 'f32le', '-ar', String(RATE), '-ac', '1', '-i', '-',
        '-af', 'alimiter=limit=0.89:level=false', '-b:a', '96k', file],
      pcm,
    );
    return round(this.end / RATE);
  }
}

async function main() {
  const missing = [opening, conversation, ...finale].filter((p) => !existsSync(`${p.file}.json`));
  const credits = missing.flatMap((p) => p.lines).reduce((sum, l) => sum + said(l).length, 0);
  console.log(`${missing.length} parts to record, at most ${credits} credits`);
  if (!process.argv.includes('--write')) return;
  for (const part of missing) await record(part);

  const folder = '/audio/podcasts';
  const loop = join(rawFolder, 'ambiente.mp3');
  const ambience = existsSync(loop) ? decode(loop) : undefined;

  const talk = new Timeline();
  talk.rest(LEAD_IN);
  talk.addPart(opening);
  talk.rest(AFTER_OPENING);
  talk.addPart(conversation);
  talk.rest(LEAD_OUT);
  episode.audioSrc = `${folder}/${name}.mp3`;
  episode.duration = talk.save(join('public', episode.audioSrc), ambience);

  const scene = new Timeline();
  scene.rest(0.3);
  for (const part of finale) {
    scene.addPart(part);
    scene.rest(STRETCH_GAP);
  }
  choice.audioSrc = `${folder}/${name}-final.mp3`;
  scene.save(join('public', choice.audioSrc));

  // One [start, end] pair per row: the file stays readable.
  const json = JSON.stringify(episode, null, 2).replace(
    /\[\s+([\d.]+),\s+([\d.]+)\s+\]/g,
    '[$1, $2]',
  );
  writeFileSync(episodePath, `${json}\n`);
  console.log(
    `${episode.duration} s. Now run scripts/podcast-catalog.ts and scripts/upload-media.ts --write.`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
