/** Checks Tuca's lines outside the lessons. Run: npx tsx test-tuca-falas.ts */
import assert from 'node:assert/strict';
import * as falas from './lib/tucaFalas';

const { buildDashboardLines, drillResultLine, lessonResultLine, praise, reviewResultLine } = falas;

const learner = {
  firstName: 'Ana',
  daysAway: 0,
  totalLessonsCompleted: 5,
  nextLessonTitle: 'No café',
  lessonsDone: 5,
  lessonsTotal: 60,
};
/** An ordinary day, with no accessory. */
const at = (hour: number) => new Date(2026, 1, 10, hour);
const texts = (p: Partial<typeof learner> = {}, now = at(9)) =>
  buildDashboardLines({ ...learner, ...p }, now).map((l) => l.text);

// ── Greeting ─────────────────────────────────────────────────────────────────
assert.match(texts()[0], /^Bom dia, Ana! Que bom/);
assert.match(texts({}, at(15))[0], /^Boa tarde/);
assert.match(texts({}, at(23))[0], /^Boa noite/);
assert.match(texts({}, at(2))[0], /^Boa noite/);
assert.match(texts({ firstName: '' })[0], /viajante/);
assert.match(texts({ totalLessonsCompleted: 0 })[0], /Eu sou o Tuca/);
assert.match(texts({ daysAway: 2 })[0], /^Bom dia/);
assert.match(texts({ daysAway: 3 })[0], /recomeça/);
assert.ok(!texts().some((t) => /dias seguidos/.test(t)), 'no day streak');

// ── The rest of the page ─────────────────────────────────────────────────────
assert.ok(texts().includes('Próxima parada: No café. Vem comigo?'));
assert.ok(texts({ lessonsDone: 30 }).some((t) => t.includes('metade')));
assert.ok(texts({ lessonsDone: 60 }).some((t) => t.includes('completo')));
assert.ok(!texts({ lessonsDone: 0 }).some((t) => /selo/.test(t)), 'no stamps, no line about them');
assert.ok(texts({}, new Date(2026, 11, 24, 10)).some((t) => t.includes('Natal')));
assert.ok(!texts().some((t) => t.includes('Natal')));
for (let day = 1; day <= 31; day++) {
  const all = texts({}, new Date(2026, 0, day, 10));
  assert.equal(new Set(all).size, all.length, 'no line twice in a round');
}

// ── Results ──────────────────────────────────────────────────────────────────
assert.match(reviewResultLine(5, 5), /Todas/);
assert.match(reviewResultLine(4, 5), /Só uma/);
assert.match(reviewResultLine(2, 5), /outras 3/);
assert.ok(!/outras/.test(reviewResultLine(0, 5)));
assert.match(drillResultLine(0, 0), /tente de novo/);
assert.match(drillResultLine(9, 10), /9 de 10/);
for (const pct of [0, 49]) assert.ok(!/orgulho/.test(lessonResultLine(pct)));
assert.ok(!/precisa de revisão/.test(lessonResultLine(79)), 'below 80% the lesson does go to review');
assert.notEqual(praise(0), praise(1));
assert.equal(praise(0), praise(0));

// ── Every line fits the bubble and follows the guide ─────────────────────────
const fixed = Object.values(falas).flatMap((v) => (Array.isArray(v) ? v : [])) as falas.TucaLine[];
const every = [...fixed.map((l) => l.text), ...texts(), ...falas.profileLines(0).map((l) => l.text)];
assert.ok(every.length > 25);
for (const text of every) {
  assert.ok(text.length <= 80, `too long for the bubble: ${text}`);
  assert.ok(!text.includes('—'), `dash: ${text}`);
}

console.log('test-tuca-falas: ok');
