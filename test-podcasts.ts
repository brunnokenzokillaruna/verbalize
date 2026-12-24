/**
 * Podcast episodes (lib/podcasts): every word has its time, in order, the files exist, and the
 * questions and endings are answerable. Run: npx tsx test-podcasts.ts
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { missingMedia } from './scripts/mediaFiles';
import { getCharacterVoice } from './lib/characterVoices';
import { getLessonById, getLessonsForLanguage } from './lib/curriculum';
import { buildPassportThemes } from './lib/curriculum/passportThemes';
import { listPodcasts } from './lib/podcasts';
import catalog from './lib/podcasts/catalog.json';
import { getPodcastForTheme } from './lib/podcasts/catalog';
import { toPages } from './lib/podcasts/pages';
import type { PodcastLine } from './lib/podcasts/schema';
import { summarizePodcasts } from './lib/podcasts/summarize';
import { songWords } from './lib/songs/schema';

assert.deepEqual(catalog, summarizePodcasts(listPodcasts()), 'run scripts/podcast-catalog.ts');

const ids = new Set<string>();
const recordings: string[] = [];
for (const podcast of listPodcasts()) {
  const { id, language, lines, choice } = podcast;
  assert.ok(!ids.has(id), `${id} is unique`);
  ids.add(id);
  assert.equal(getLessonById(podcast.themeLessonId)?.language, language, `${id} theme`);

  const checkLines = (part: PodcastLine[], recorded: boolean): number => {
    let clock = 0;
    for (const line of part) {
      const where = `${id}/${line.id}`;
      assert.ok(getCharacterVoice(language, line.speaker), `${where}: voice of ${line.speaker}`);
      assert.doesNotMatch(line.text, /\[/, `${where}: emotion tags belong in "say"`);
      assert.doesNotMatch(line.text, / [!?:;»]/, `${where}: needs a no-break space`);
      if (!recorded) continue;
      assert.equal(line.times.length, songWords(line.text).length, `${where} words`);
      for (const [start, end] of line.times) {
        assert.ok(start >= clock - 0.02 && end > start, `${where} runs forward at ${start}`);
        clock = end;
      }
    }
    return clock;
  };
  const end = checkLines(lines, !!podcast.audioSrc);
  if (podcast.audioSrc) assert.ok(end <= podcast.duration, `${id} ends inside the audio`);
  checkLines([...choice.lines, ...choice.endings.flatMap((e) => e.lines)], !!choice.audioSrc);
  assert.equal(!!podcast.audioSrc, !!choice.audioSrc, `${id}: both files or none`);
  assert.deepEqual(toPages(lines).flat(), lines, `${id}: pages keep every line`);

  for (const src of [podcast.audioSrc, choice.audioSrc]) if (src) recordings.push(src);
  const files = [podcast.image.src, ...choice.endings.map((e) => e.image?.src)];
  for (const src of files) assert.ok(!src || existsSync(`public${src}`), `${id}: no file ${src}`);

  for (const q of [podcast.question, ...podcast.checks]) {
    assert.equal(new Set(q.options).size, 3, `${id}: three options in "${q.text}"`);
    assert.ok(q.options.includes(q.answer), `${id}: answer of "${q.text}"`);
  }
  for (const { lineId } of podcast.checks)
    assert.ok(
      lines.some((l) => l.id === lineId),
      lineId,
    );
  assert.equal(choice.endings.filter((e) => e.right).length, 1, `${id}: one right ending`);

  const theme = buildPassportThemes(getLessonsForLanguage(language)).find((t) =>
    t.lessons.some((l) => l.id === podcast.themeLessonId),
  )!;
  assert.equal(getPodcastForTheme(theme.lessons)?.id, podcast.audioSrc ? id : undefined);
}
missingMedia(recordings).then((missing) => {
  assert.deepEqual(missing, [], 'recordings that are not in R2');
  console.log(`test-podcasts: ${ids.size} episode(s) ok`);
});
