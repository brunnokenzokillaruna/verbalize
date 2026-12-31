/**
 * The grammar guide (lib/grammarGuide): the map follows the course and the written pages are
 * consistent. No Gemini or database call. Run: npx tsx test-grammar-guide.ts
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getCharacterVoice, recordedLinePath } from './lib/characterVoices';
import { getLessonById } from './lib/curriculum';
import {
  GRAMMAR_TOPICS,
  currentLessonNumber,
  getGrammarTopic,
  isTopicOpen,
  openingLessonNumber,
} from './lib/grammarGuide/map';
import { topicsOfLesson, WRITTEN_TOPIC_IDS } from './lib/grammarGuide/pages';
import { frenchPieces, listGrammarLines, spokenFrench, textPieces } from './lib/grammarGuide/text';
import { findGenderProblems } from './scripts/grammar/genders';
import { MAP_FILE, renderGrammarMap } from './scripts/grammar/mapReport';
import { PROGRESS_FILE, renderGrammarProgress } from './scripts/grammar/progressReport';
import { listGrammarPages } from './scripts/grammar/pages';
import { missingMedia } from './scripts/mediaFiles';

// ── Map ──────────────────────────────────────────────────────────────────────
assert.equal(new Set(GRAMMAR_TOPICS.map((t) => t.id)).size, GRAMMAR_TOPICS.length, 'ids are unique');
assert.equal(new Set(GRAMMAR_TOPICS.map((t) => t.title)).size, GRAMMAR_TOPICS.length, 'titles are unique');
for (const topic of GRAMMAR_TOPICS) {
  assert.match(topic.id, /^[a-z0-9-]+$/);
  const lesson = getLessonById(topic.lessonId);
  assert.ok(lesson, `${topic.id} opens with a lesson of the course`);
  assert.notEqual(lesson.tag, 'REVIEW', `${topic.id} does not open with a review`);
}

// ── What is open ─────────────────────────────────────────────────────────────
const gender = getGrammarTopic('genero')!;
const future = getGrammarTopic('futur-simple')!;
const at = currentLessonNumber({ fr: gender.lessonId, en: 'en-a1-v5-001' });
assert.equal(at, openingLessonNumber(gender));
assert.ok(isTopicOpen(gender, at), 'a subject opens on reaching its lesson');
assert.ok(!isTopicOpen(gender, at - 1), 'and not one lesson before');
assert.ok(!isTopicOpen(future, at), 'someone learning the genders does not see the future tense');
assert.equal(currentLessonNumber(undefined), 1);
assert.deepEqual(
  topicsOfLesson(gender.lessonId).map((t) => t.id),
  ['genero'],
);
for (const topic of GRAMMAR_TOPICS.filter((t) => t.extra))
  assert.ok(!topicsOfLesson(topic.lessonId).includes(topic), `${topic.id}: its lesson does not teach it`);
assert.deepEqual(topicsOfLesson(future.lessonId), [], 'a lesson never points at an unwritten page');

// ── Marks ────────────────────────────────────────────────────────────────────
assert.deepEqual(textPieces('Diga {[un] ami} **sempre**'), [
  { text: 'Diga ', kind: 'plain' },
  { text: '[un] ami', kind: 'french' },
  { text: ' ', kind: 'plain' },
  { text: 'sempre', kind: 'strong' },
]);
assert.deepEqual(frenchPieces('[un] ami'), [
  { text: 'un', mark: true },
  { text: ' ami', mark: false },
]);
assert.equal(spokenFrench("[l']hôtel"), "l'hôtel");

// ── Written pages ────────────────────────────────────────────────────────────
const pages = listGrammarPages();
assert.deepEqual(pages.map((p) => p.id).sort(), [...WRITTEN_TOPIC_IDS].sort(), 'pages.ts lists every page');
const recordings = new Map<string, string>();
const voice = getCharacterVoice('fr', 'Camille')!;
const plainLength = (text: string) => text.replace(/[{}[\]*]/g, '').length;

for (const page of pages) {
  assert.ok(getGrammarTopic(page.id), `${page.id} is in the map`);
  const ids = page.sections.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length, `${page.id}: section ids are unique`);
  assert.ok(ids.includes('excecoes'), `${page.id}: warns about the exceptions`);
  assert.ok(!ids.includes('treino'), `${page.id}: "treino" is the practice`);

  for (const item of page.practice) {
    const where = `${page.id} ${item.id}`;
    assert.equal(item.sentence.split('___').length, 2, `${where} has one gap`);
    assert.equal(item.options.filter((o) => o === item.answer).length, 1, `${where} has its answer once`);
    assert.equal(new Set(item.options).size, item.options.length, `${where} has no repeated option`);
  }
  for (const section of page.sections) {
    for (const block of section.blocks) {
      const where = `${page.id} ${section.id}`;
      // Clear texts (docs/gramatica/guia.md): one idea per paragraph, examples in tables.
      if (block.type === 'text') {
        const french = textPieces(block.text).filter((piece) => piece.kind === 'french');
        assert.ok(plainLength(block.text) <= 170, `${where}: split this paragraph: "${block.text}"`);
        assert.ok(french.length <= 5, `${where}: too much French, use a table: "${block.text}"`);
        assert.ok((block.text.match(/\} \(/g) ?? []).length <= 2, `${where}: move the examples to a table: "${block.text}"`);
        assert.ok(!/^\*\*\d/.test(block.text), `${where}: a numbered case needs a heading: "${block.text}"`);
      }
      if (block.type !== 'table') continue;
      const translated = block.forms || block.columns.some((column) => /portugu/i.test(column));
      for (const row of block.rows) {
        assert.equal(row.cells.length, block.columns.length, `${where}: ${row.cells[0]}`);
        if (translated) continue;
        for (const cell of row.cells.filter((c) => c.startsWith('{')))
          for (const line of cell.split(/,\s+(?=\{)/))
            assert.match(line, /\} \([^)]+\)$/, `${where}: "${line}" needs its translation, as in "{le lit} (a cama)"`);
      }
    }
  }

  assert.deepEqual(findGenderProblems(page), [], `${page.id}: articles agree with the lexicon`);

  JSON.stringify(page, (key, value) => {
    if (typeof value !== 'string' || key === 'url') return value;
    assert.ok(!/[—–]/.test(value), `${page.id}: dash in "${value}"`);
    assert.ok(!/euro|€/i.test(value), `${page.id}: euros in "${value}"`);
    assert.equal(value.split('{').length, value.split('}').length, `${page.id}: open brace in "${value}"`);
    assert.equal(value.split('**').length % 2, 1, `${page.id}: open ** in "${value}"`);
    assert.ok(
      !textPieces(value).some((piece) => piece.kind === 'strong' && piece.text.includes('{')),
      `${page.id}: French inside ** in "${value}"`,
    );
    const french = ['fr', 'wrong', 'sentence', 'say'].includes(key)
      ? value
      : [...value.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]).join(' ');
    assert.ok(!/ [?!:;]/.test(french), `${page.id}: needs a non-breaking space in "${value}"`);
    return value;
  });
  for (const line of listGrammarLines(page)) recordings.set(recordedLinePath(voice, line), `${page.id}: ${line}`);
}

for (const [file, text] of [
  [MAP_FILE, renderGrammarMap()],
  [PROGRESS_FILE, renderGrammarProgress()],
] as const)
  assert.equal(readFileSync(file, 'utf8'), text, `${file} is out of date: run npx tsx scripts/grammar/map.ts`);

missingMedia(recordings.keys()).then((missing) => {
  const lines = missing.map((path) => recordings.get(path));
  assert.deepEqual(lines, [], 'not recorded: run scripts/generate-lesson-audio.ts --write');
  console.log(`✅ grammar guide: ${pages.length} pages, ${GRAMMAR_TOPICS.length} subjects`);
});
