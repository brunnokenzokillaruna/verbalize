/**
 * Song lessons (lib/songs): every word has its time, in order, and the gaps and
 * the final chorus point at real lines. Run: npx tsx test-songs.ts
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { getLessonById, getLessonsForLanguage } from './lib/curriculum';
import { buildPassportThemes } from './lib/curriculum/passportThemes';
import { listSongs } from './lib/songs';
import catalog from './lib/songs/catalog.json';
import { getSongForTheme } from './lib/songs/catalog';
import { bareWord, lineEnd, songWords } from './lib/songs/schema';
import { summarizeSongs } from './lib/songs/summarize';
import { missingMedia } from './scripts/mediaFiles';

assert.deepEqual(songWords("Salut, salut, c'est moi !"), ['Salut,', 'salut,', "c'est", 'moi !']);
assert.equal(bareWord('moi !'), 'moi');
assert.equal(bareWord('bientôt,'), 'bientôt');
assert.deepEqual(songWords('dire « tu », et'), ['dire', '« tu »,', 'et']);
assert.deepEqual(songWords('Je dis : « Merci ».'), ['Je', 'dis :', '« Merci ».']);

assert.deepEqual(catalog, summarizeSongs(listSongs()), 'run scripts/song-catalog.ts');

const ids = new Set<string>();
const recordings: string[] = [];
for (const song of listSongs()) {
  assert.ok(!ids.has(song.id), `${song.id} is unique`);
  ids.add(song.id);
  assert.equal(getLessonById(song.themeLessonId)?.language, song.language, `${song.id} theme`);

  let clock = 0;
  for (const line of song.lines) {
    assert.equal(line.times.length, songWords(line.text).length, `${song.id}/${line.id} words`);
    for (const [start, end] of line.times) {
      assert.ok(start >= clock && end > start, `${song.id}/${line.id} runs forward at ${start}`);
      clock = end;
    }
  }
  assert.ok(lineEnd(song.lines.at(-1)!) <= song.duration, `${song.id} ends inside the audio`);

  const image = song.image?.src;
  assert.ok(
    !image?.startsWith('/') || existsSync(`public${image}`),
    `${song.id}: no file ${image}`,
  );
  if (song.audioSrc?.startsWith('/')) recordings.push(song.audioSrc);

  assert.ok(song.question.options.includes(song.question.answer));
  for (const gap of song.gaps) {
    const line = song.lines.find((l) => l.id === gap.lineId);
    assert.ok(line, `${song.id} gap line ${gap.lineId}`);
    const hits = songWords(line.text).filter((w) => bareWord(w) === gap.answer);
    assert.equal(hits.length, 1, `${gap.answer} appears once in ${line.id}`);
    assert.equal(new Set(gap.options).size, 3);
    assert.ok(gap.options.includes(gap.answer));
  }
  for (const id of song.singLineIds) assert.ok(song.lines.some((l) => l.id === id));

  const theme = buildPassportThemes(getLessonsForLanguage(song.language)).find((t) =>
    t.lessons.some((l) => l.id === song.themeLessonId),
  )!;
  assert.equal(getSongForTheme(theme.lessons)?.id, song.audioSrc ? song.id : undefined);
}
missingMedia(recordings).then((missing) => {
  assert.deepEqual(missing, [], 'recordings that are not in R2');
  console.log(`test-songs: ${ids.size} song(s) ok`);
});
