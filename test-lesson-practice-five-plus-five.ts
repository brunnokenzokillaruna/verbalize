/**
 * A lesson practice session is 5 AI exercises followed by 5 image-match drills.
 * Uses a fixed AI set, so it makes no Gemini call.
 * Run: npx tsx test-lesson-practice-five-plus-five.ts
 */
import type { Exercise, LessonTag } from './types';
import { PRACTICE_EXERCISE_COUNT } from './lib/practiceExercises/constants';
import { composeLessonPracticeSession } from './utils/assemblePracticeExercises';
import {
  buildLessonVisualExercises,
  LESSON_VISUAL_EXERCISE_COUNT,
  mergeLessonImagesIntoPool,
  type VocabImagePoolItem,
} from './utils/imageMatchBuilder';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`FAIL: ${message}`);
    process.exit(1);
  }
  console.log(`OK: ${message}`);
}

const now = Date.UTC(2026, 11, 19, 15, 0, 0);
const earlierToday = now - 2 * 3_600_000;
const lastWeek = now - 7 * 86_400_000;

// What Gemini returns for a lesson: 5 exercises, one of them production.
const aiFive: Exercise[] = [
  { type: 'context-choice', data: { sentence: 'Je ___ français.', options: ['parle', 'parles', 'parlons'], correct: 'parle' } },
  { type: 'sentence-builder', data: { words: ['Je', 'suis', 'content'], correct: 'Je suis content' } },
  { type: 'error-correction', data: { sentence: 'Je es content.', correct: 'Je suis content.' } },
  { type: 'listen-and-select', data: { audio: 'bonjour', options: ['bonjour', 'bonsoir'], correct: 'bonjour' } },
  { type: 'reverse-translation', data: { portuguese_sentence: 'Eu sou feliz.', target_translation: 'Je suis heureux.', acceptable_variants: ['Je suis heureux.'] } },
] as unknown as Exercise[];

const bankWords: Array<[string, string]> = [
  ['chat', 'gato'], ['chien', 'cão'], ['oiseau', 'pássaro'], ['maison', 'casa'],
  ['livre', 'livro'], ['pain', 'pão'], ['pomme', 'maçã'], ['voiture', 'carro'],
];
const lessonWords: Array<[string, string]> = [
  ['fromage', 'queijo'], ['lait', 'leite'], ['eau', 'água'], ['café', 'café'], ['vin', 'vinho'],
];

function pool(words: Array<[string, string]>, lastReviewMs?: number): VocabImagePoolItem[] {
  return words.map(([word, translation], i) => ({
    word, translation, imageUrl: `https://img/${word}.jpg`, srsLevel: i % 3, lastReviewMs,
  }));
}

function lessonImages(words: Array<[string, string]>) {
  return {
    images: Object.fromEntries(words.map(([w]) => [w, { imageUrl: `https://img/new-${w}.jpg`, imageAlt: w }])),
    translations: Object.fromEntries(words),
  };
}

/** Same steps as useLessonFlow.advanceFromGrammar, with the AI set fixed. */
function session(opts: {
  bank: VocabImagePoolItem[];
  lesson: Array<[string, string]>;
  tag?: LessonTag;
  ai?: Exercise[];
}): Exercise[] {
  const { images, translations } = lessonImages(opts.lesson);
  const merged = mergeLessonImagesIntoPool(opts.bank, opts.lesson.map(([w]) => w), images, translations);
  const visual = buildLessonVisualExercises({
    imagePool: merged,
    excludeTargetWords: opts.lesson.map(([w]) => w),
    count: LESSON_VISUAL_EXERCISE_COUNT,
    nowMs: now,
  });
  return composeLessonPracticeSession({
    aiExercises: opts.ai ?? aiFive,
    visualExercises: visual,
    tag: opts.tag ?? 'VOC',
    bridgeQuizPassed: false,
    level: 'A1',
    masteredVocabulary: [],
  });
}

function split(exs: Exercise[]) {
  const visual = exs.filter((e) => e.type === 'image-match');
  const ai = exs.filter((e) => e.type !== 'image-match');
  const firstVisual = exs.findIndex((e) => e.type === 'image-match');
  return { ai: ai.length, visual: visual.length, firstVisual, targets: visual.map((e) => (e as { data: { targetWord: string } }).data.targetWord) };
}

assert(PRACTICE_EXERCISE_COUNT === 5, 'AI block target is 5');
assert(LESSON_VISUAL_EXERCISE_COUNT === 5, 'visual block target is 5');

const tags: LessonTag[] = ['GRAM', 'VOC', 'PRON', 'DIAL', 'MISS', 'VERB', 'EXPR', 'CULT'];
for (const tag of tags) {
  const s = split(session({ bank: pool(bankWords, lastWeek), lesson: lessonWords, tag }));
  assert(s.ai === 5 && s.visual === 5, `${tag}: 5 AI + 5 visual (got ${s.ai} + ${s.visual})`);
  assert(s.firstVisual === 5, `${tag}: the visual block comes after the AI block`);
  assert(new Set(s.targets).size === 5, `${tag}: 5 different words in the visual block`);
}

// AI returned an image-match or a retired type (old cache): they are dropped, and visual stays 5.
const aiWithImage = [...aiFive.slice(0, 4), { type: 'image-match', data: { targetWord: 'x' } }] as unknown as Exercise[];
const withImage = split(session({ bank: pool(bankWords, lastWeek), lesson: lessonWords, ai: aiWithImage }));
assert(withImage.visual === 5, `stray AI image-match does not change the visual block (got ${withImage.visual})`);

// New learner: empty bank, only this lesson's 5 imaged words.
const newcomer = split(session({ bank: [], lesson: lessonWords }));
assert(newcomer.ai === 5 && newcomer.visual === 5, `new learner with 5 lesson images: 5 + 5 (got ${newcomer.ai} + ${newcomer.visual})`);

// Second lesson of the day: every bank word was already reviewed this morning.
const secondToday = split(session({ bank: pool(bankWords, earlierToday), lesson: [] }));
assert(secondToday.visual === 5, `second lesson of the day still gets 5 visual (got ${secondToday.visual})`);

// Partly reviewed today: unreviewed words come first.
const mixedBank = [...pool(bankWords.slice(0, 3), lastWeek), ...pool(bankWords.slice(3), earlierToday)];
const mixed = split(session({ bank: mixedBank, lesson: [] }));
assert(mixed.visual === 5, `mixed bank: 5 visual (got ${mixed.visual})`);
assert(
  ['chat', 'chien', 'oiseau'].every((w) => mixed.targets.slice(0, 3).includes(w)),
  'words not yet reviewed today are used first',
);

// Too few images for distractors: no visual block (needs 4 imaged words).
const tiny = split(session({ bank: [], lesson: lessonWords.slice(0, 3) }));
assert(tiny.visual === 0, `fewer than 4 imaged words: no visual block (got ${tiny.visual})`);

console.log('\nAll 5 + 5 lesson practice tests passed.');
