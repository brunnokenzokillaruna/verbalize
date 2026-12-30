/**
 * Prepared lessons (lib/lessonScripts): the stored content is consistent, an
 * automatic correction can only change safe texts, and a lesson becomes stable
 * after three clean checks. No Gemini or database call.
 * Run: npx tsx test-lesson-scripts.ts
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { getLessonById } from './lib/curriculum';
import { getSeedLessonScript, listSeedLessonIds } from './lib/lessonScripts';
import { hasLessonScript } from './lib/lessonScripts/ids';
import { findScriptProblems } from './lib/lessonScripts/check';
import { applyCorrections, listEditableTexts } from './lib/lessonScripts/corrections';
import type { LessonScript } from './lib/lessonScripts/schema';
import { withBundledTexts } from './lib/lessonScripts/tucaLines';
import {
  healthAfterCheck,
  healthAfterReport,
  type ScriptHealth,
} from './lib/lessonScripts/lifecycle';
import { getCharacterVoice, recordedLinePath } from './lib/characterVoices';
import { missingMedia } from './scripts/mediaFiles';
import { listSpokenLines } from './lib/lessonScripts/spokenLines';
import { renderLessonStatus, STATUS_FILES } from './scripts/lessons/statusReport';
import { compareWords } from './components/lesson/scripted/useVoiceTake';
import { lessonNewItems, lessonSavedItems } from './lib/lessonScripts/savedItems';
import { canonicalVocabKey, vocabDisplayWord } from './lib/vocabCanonical';
import { isVerbItem } from './lib/vocabWordClass';
import { scriptToHook } from './lib/lessonScripts/toHook';

const ids = listSeedLessonIds();
const recordings = new Map<string, string>();
assert.equal(ids.length, 139);
for (const id of ids) {
  assert.ok(hasLessonScript(id), `${id} is listed in ids.ts`);
  const script = getSeedLessonScript(id)!;
  assert.ok(script, `${id} is valid`);
  const lesson = getLessonById(id)!;
  assert.equal(lesson.tag, script.tag, `${id} keeps the tag of the curriculum`);
  if (script.tag === 'VERB') assert.ok(script.verbs?.length, `${id} lists the verbs it teaches`);
  const saved = lessonSavedItems(script);
  assert.equal(
    new Set(saved.map((i) => canonicalVocabKey(i.word))).size,
    saved.length,
    `${id} saves each item once`,
  );
  const raw = JSON.stringify(script);
  assert.ok(!/euro|€/i.test(raw), `${id} has no euros`);
  for (const { speaker, text } of listSpokenLines(script)) {
    const voice = getCharacterVoice('fr', speaker);
    assert.ok(voice, `${id}: ${speaker} has a voice`);
    recordings.set(recordedLinePath(voice, text), `${id}: "${text}" (${speaker})`);
  }
  for (const { word } of saved) {
    const shown = vocabDisplayWord(word);
    recordings.set(
      recordedLinePath(getCharacterVoice('fr', 'Camille')!, shown),
      `${id}: "${shown}" (bank)`,
    );
  }
  for (const [path] of raw.matchAll(/\/images\/[\w-]+\/[\w-]+\.webp/g)) {
    assert.ok(existsSync(`public${path}`), `${path} exists`);
  }
}
assert.ok(!hasLessonScript('fr-a1-v5-012'));
assert.ok(!hasLessonScript(undefined));

const cafe = getSeedLessonScript('fr-a1-v5-043')!;
const hook = scriptToHook(cafe, 'x');
assert.equal(hook.dialogue.split('\n').length, cafe.dialogue.length);
assert.equal(hook.dialogueTranslations!.length, cafe.dialogue.length);

// ── What a finished lesson saves ─────────────────────────────────────────────
const savedVerbs = (id: string) =>
  lessonSavedItems(getSeedLessonScript(id)!)
    .filter(isVerbItem)
    .map((i) => i.word);
assert.deepEqual(savedVerbs('fr-a1-v5-002'), ['arriver']);
assert.deepEqual(savedVerbs('fr-a1-v5-004'), ['être'], 'a verb also listed as a word is a verb');
assert.equal(vocabDisplayWord("j'arrive\u00a0!"), "j'arrive");
assert.equal(vocabDisplayWord('canadien, canadienne'), 'canadien, canadienne');
assert.equal(vocabDisplayWord("'pain',"), 'pain');
assert.equal(canonicalVocabKey("j'arrive"), canonicalVocabKey('jarrive'), 'older items are found');

assert.deepEqual(
  lessonNewItems(getSeedLessonScript('fr-a1-v6-002')!),
  { words: ['un ami, des amis', 'une photo, des photos'], expressions: [] },
  'the last screen lists words, not pieces of sentences',
);

// ── Corrections ──────────────────────────────────────────────────────────────
const texts = listEditableTexts(cafe);
assert.ok(
  !texts.some((t) => /image|\.id$|who$|lessonId/.test(t.path)),
  'ids and pictures are locked',
);
const hint = texts.find((t) => t.path === 'stages.1.items.0.hint')!;
const fix = (path: string, current: string, replacement: string) => [
  { path, current, replacement, reason: '' },
];
const fixed = applyCorrections(cafe, fix(hint.path, hint.text, 'Nova dica.'))!;
assert.equal(listEditableTexts(fixed).find((t) => t.path === hint.path)!.text, 'Nova dica.');
assert.equal(
  listEditableTexts(cafe).find((t) => t.path === hint.path)!.text,
  hint.text,
  'original untouched',
);
assert.equal(
  applyCorrections(cafe, fix(hint.path, 'outro texto', 'x')),
  null,
  'text must match the record',
);
assert.equal(applyCorrections(cafe, fix('lessonId', cafe.lessonId, 'x')), null, 'locked key');
assert.equal(applyCorrections(cafe, fix('__proto__.x', 'a', 'x')), null, 'unknown path');
assert.equal(
  applyCorrections(cafe, fix('stages.0.answers.0', 'café', 'eau')),
  null,
  'a correction that breaks the answer key is refused',
);

const extra = applyCorrections(
  cafe,
  fix('stages.3.turns.3.alsoOk.1', '', 'Je peux payer par carte ?'),
)!;
assert.equal(
  (extra.stages[3] as { turns: Array<{ alsoOk: string[] }> }).turns[3].alsoOk.length,
  2,
  'accepted answers can grow',
);

const broken = structuredClone(cafe);
(broken.stages[1] as { items: Array<{ answer: number }> }).items[0].answer = 9;
assert.ok(findScriptProblems(broken).length > 0);

// ── Tuca's lines in lessons that are already stored ─────────────────────────
type GuessItems = { items: Array<{ hint: string; right: string; question: string }> };
const guessOf = (s: LessonScript) => s.stages[1] as unknown as GuessItems;
const bundled = structuredClone(cafe);
guessOf(bundled).items[0].hint = 'Dica nova.';
guessOf(bundled).items[1].right = 'Acerto novo.';
guessOf(bundled).items[2].hint = 'Outra dica nova.';
guessOf(bundled).items[2].question = 'Pergunta nova?';

const refreshed = guessOf(withBundledTexts(cafe, cafe, bundled));
assert.equal(refreshed.items[0].hint, 'Dica nova.', 'a line nobody corrected is refreshed');
assert.equal(
  refreshed.items[2].question,
  guessOf(cafe).items[2].question,
  'exercises stay as stored',
);
assert.equal(
  refreshed.items[2].hint,
  guessOf(cafe).items[2].hint,
  'so does a line about another exercise',
);

const corrected = structuredClone(cafe);
guessOf(corrected).items[0].hint = 'Dica corrigida.';
const kept = guessOf(withBundledTexts(corrected, cafe, bundled));
assert.equal(kept.items[0].hint, 'Dica corrigida.', 'a corrected line stays');
assert.equal(kept.items[1].right, 'Acerto novo.', 'the others are refreshed');
assert.equal(guessOf(corrected).items[1].right, guessOf(cafe).items[1].right, 'original untouched');

// ── Word lists in lessons that are already stored ───────────────────────────
type CreatePrompts = { prompts: Array<{ words?: Array<{ word: string; pt: string }> }> };
const cest = getSeedLessonScript('fr-a1-v6-002')!;
const promptsOf = (s: LessonScript) => (s.stages[4] as unknown as CreatePrompts).prompts;
const older = structuredClone(cest);
older.newItems = older.newItems.slice(0, 1);
for (const prompt of promptsOf(older)) delete prompt.words;
const updated = withBundledTexts(older, older, cest);
assert.deepEqual(updated.newItems, cest.newItems, 'an older copy gets the new items');
assert.deepEqual(promptsOf(updated), promptsOf(cest), 'and the words of each sentence');
const edited = structuredClone(older);
edited.newItems[0].pt = 'corrigido';
assert.equal(
  withBundledTexts(edited, older, cest).newItems[0].pt,
  'corrigido',
  'a corrected list stays',
);

// ── Lifecycle ────────────────────────────────────────────────────────────────
let health: ScriptHealth = { status: 'testing', cleanChecks: 0 };
health = healthAfterCheck(health, 'clean');
health = healthAfterCheck(health, 'clean');
assert.equal(health.status, 'testing');
assert.deepEqual(healthAfterCheck(health, 'corrected'), { status: 'testing', cleanChecks: 0 });
health = healthAfterCheck(health, 'clean');
assert.equal(health.status, 'stable');
assert.equal(healthAfterReport().status, 'testing');

// ── Voice takes ──────────────────────────────────────────────────────────────
const understood = (target: string, heard: string) =>
  compareWords(target, heard).every((w) => w.understood);
const spelled = "Ça s'écrit L, U, C, A, S.";
assert.ok(understood(spelled, 'Ça s’écrit Lucas.'), 'letters may be transcribed as the name');
assert.ok(understood(spelled, "Ça s'écrit L-U-C-A-S."));
assert.ok(!understood(spelled, "Ça s'écrit Luc."));

// ── Tracking list ────────────────────────────────────────────────────────────
for (const { language, file } of STATUS_FILES)
  assert.equal(
    readFileSync(file, 'utf8'),
    renderLessonStatus(language).markdown,
    `${file} is out of date: run npx tsx scripts/lessons/status.ts`,
  );

missingMedia(recordings.keys()).then((missing) => {
  const lines = missing.map((path) => recordings.get(path));
  assert.deepEqual(lines, [], 'not recorded: run scripts/generate-lesson-audio.ts --write');
  console.log('✅ lesson scripts');
});
