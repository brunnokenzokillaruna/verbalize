/**
 * Writes the sung time of every word of a song lesson, from a word-level
 * transcription of its recording (ElevenLabs Scribe JSON: `words[].text/start/end`).
 * Echoes and other extra words in the recording are skipped; a missing word stops it.
 *
 * Run: npx tsx scripts/time-song.ts <song.json> <transcription.json> <audioSrc> <duration>
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { bareWord, songLessonSchema, songWords } from '../lib/songs/schema';

const [songPath, sttPath, audioSrc, duration] = process.argv.slice(2);
if (!duration) throw new Error('Usage: time-song.ts <song> <transcription> <audioSrc> <duration>');

type HeardWord = { text: string; type: string; start: number; end: number };
const song = songLessonSchema.parse(JSON.parse(readFileSync(songPath, 'utf8')));
const heard = (JSON.parse(readFileSync(sttPath, 'utf8')).words as HeardWord[]).filter(
  (w) => w.type === 'word' && bareWord(w.text),
);

const plain = (word: string) => bareWord(word).toLowerCase().replace(/’/g, "'");
const round = (seconds: number) => Math.round(seconds * 100) / 100;

let next = 0;
for (const line of song.lines) {
  line.times = songWords(line.text).map((word) => {
    const at = heard.findIndex((w, i) => i >= next && plain(w.text) === plain(word));
    if (at === -1) throw new Error(`"${word}" of ${line.id} was not heard`);
    if (at > next) {
      const extra = heard.slice(next, at).map((w) => w.text);
      console.log(`${line.id}: skipped ${extra.join(' ')}`);
    }
    next = at + 1;
    return [round(heard[at].start), round(heard[at].end)];
  });
}
song.audioSrc = audioSrc;
song.duration = Number(duration);
writeFileSync(songPath, `${JSON.stringify(song, null, 2)}\n`);
console.log(`${song.id}: ${song.lines.length} lines timed`);
