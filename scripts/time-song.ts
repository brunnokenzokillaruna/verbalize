/**
 * Writes the sung time of every word of a song lesson, from a word-level
 * transcription of its recording (ElevenLabs Scribe JSON: `words[].text/start/end`).
 * Echoes and other extra words in the recording are skipped. Words written another
 * way in the transcription share the time of what was heard in their place, and
 * words not heard at all fill the silence there: both are listed to be checked.
 *
 * Run: npx tsx scripts/time-song.ts <song.json> <transcription.json> <audioSrc> <duration>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { bareWord, songLessonSchema, songWords } from '../lib/songs/schema';

const [songPath, sttPath, audioSrc, duration] = process.argv.slice(2);
if (!duration) throw new Error('Usage: time-song.ts <song> <transcription> <audioSrc> <duration>');

/** A sung word lasts about this long per letter, when nothing better is known. */
const SECONDS_PER_LETTER = 0.1;
/** Cost of an extra word inside a verse, so a verse is not spread over its own echo. */
const SPLIT_COST = 0.05;
/** The transcription sometimes stretches the last word over the music that follows. */
const LONGEST_WORD = 3;

type HeardWord = { text: string; type: string; start: number; end: number };
const song = songLessonSchema.parse(JSON.parse(readFileSync(songPath, 'utf8')));
const heard = (JSON.parse(readFileSync(sttPath, 'utf8')).words as HeardWord[]).filter(
  (w) => w.type === 'word' && /[\p{L}\p{N}]/u.test(w.text),
);
const words = song.lines.flatMap((line, l) =>
  songWords(line.text).map((text, i) => ({ text, line: l, first: i === 0 })),
);

const plain = (word: string) => bareWord(word).toLowerCase().replace(/’/g, "'");
const round = (seconds: number) => Math.round(seconds * 100) / 100;

// Best alignment of the written words (rows) with the heard ones (columns), in order.
const best = Array.from({ length: words.length + 1 }, () => new Float64Array(heard.length + 1));
const skipCost = (i: number) => (i < words.length && !words[i].first ? SPLIT_COST : 0);
const same = (i: number, j: number) => plain(words[i].text) === plain(heard[j].text);
for (let i = words.length - 1; i >= 0; i--) {
  for (let j = heard.length - 1; j >= 0; j--) {
    best[i][j] = Math.max(
      best[i + 1][j],
      best[i][j + 1] - skipCost(i),
      same(i, j) ? best[i + 1][j + 1] + 1 : -Infinity,
    );
  }
}
const match: (number | null)[] = [];
for (let i = 0, j = 0; i < words.length; ) {
  if (j < heard.length && same(i, j) && best[i][j] === best[i + 1][j + 1] + 1) {
    match[i++] = j++;
  } else if (j < heard.length && best[i][j] === best[i][j + 1] - skipCost(i)) {
    j++;
  } else {
    match[i++] = null;
  }
}

const times = match.map((j): [number, number] =>
  j === null ? [0, 0] : [heard[j].start, Math.min(heard[j].end, heard[j].start + LONGEST_WORD)],
);
for (let i = 0; i < words.length; i++) {
  if (match[i] !== null) continue;
  let next = i;
  while (next < words.length && match[next] === null) next++;
  const before = i === 0 ? -1 : match[i - 1]!;
  const after = next === words.length ? heard.length : match[next]!;
  const run = words.slice(i, next);
  const letters = run.reduce((sum, w) => sum + bareWord(w.text).length, 0);
  const instead = heard.slice(before + 1, after);
  const end = instead.at(-1)?.end ?? heard[after]?.start ?? song.duration;
  let from = instead[0]?.start ?? heard[before]?.end ?? 0;
  if (instead.length === 0) from = Math.max(from, end - letters * SECONDS_PER_LETTER);
  console.log(
    `${song.lines[run[0].line].id}: "${run.map((w) => w.text).join(' ')}" heard as ` +
      `"${instead.map((w) => w.text).join(' ')}" at ${round(from)}-${round(end)}`,
  );
  for (let at = from, k = i; k < next; k++) {
    const to = at + ((end - from) * bareWord(words[k].text).length) / letters;
    times[k] = [at, to];
    at = to;
  }
  i = next - 1;
}

let clock = 0;
let index = 0;
for (const line of song.lines) {
  line.times = songWords(line.text).map(() => {
    const [start, end] = times[index++];
    const from = Math.max(clock, round(start));
    clock = Math.max(round(from + 0.02), round(end));
    return [from, clock];
  });
}
song.audioSrc = audioSrc;
song.duration = Number(duration);
writeFileSync(songPath, `${JSON.stringify(song, null, 2)}\n`);
console.log(`${song.id}: ${song.lines.length} lines timed`);
