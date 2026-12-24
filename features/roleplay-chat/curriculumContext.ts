import type { LessonDefinition, LessonTag, ProficiencyLevel } from '@/types';
import { boundOneLine, CUSTOM_SCENARIO_LIMITS } from './buildCustomScenario';
import type { RoleplayScenario } from './types';

/**
 * Ties the free roleplay page to curriculum v5: which theme the learner is in,
 * which structures they have already studied, and which ones come next.
 * Pure functions over a lesson list, so the client page, the token route and
 * the server actions all derive the same context from one lesson id.
 */

/** Lessons whose grammarFocus names a structure or word field the learner studied. */
const CONTENT_TAGS = new Set<LessonTag>(['DIAL', 'GRAM', 'VOC', 'VERB', 'EXPR']);
/** Lessons that drill a structure, used for the theme scene's goals. */
const GOAL_TAGS = new Set<LessonTag>(['GRAM', 'VOC', 'VERB', 'EXPR']);

export const CURRICULUM_CONTEXT_LIMITS = {
  /** Studied structures sent to the Live character (about four themes). */
  studiedForLive: 24,
  /** Studied structures sent to the per-line grammar coach (keeps every call small). */
  studiedForCoach: 12,
  /** Upcoming structures the character and coach should avoid. */
  upcoming: 6,
  /** Studied lessons the debrief may point back to. */
  reviewCandidates: 18,
  focus: 110,
} as const;

export interface CurriculumLessonRef {
  id: string;
  tag: LessonTag;
  titlePt: string;
  focus: string;
}

export interface RoleplayCurriculumContext {
  /** The frontier lesson this context was built from (next lesson to study). */
  frontierLessonId: string;
  level: ProficiencyLevel;
  themeNumber: number;
  themeTitlePt: string;
  arcLearner?: string;
  arcLocal?: string;
  arcSummary?: string;
  /** The theme's MISS task, when the theme has one. */
  missionPt?: string;
  /** Studied lessons before the frontier, oldest first (content tags only). */
  studied: CurriculumLessonRef[];
  /** Studied lessons inside the scene's theme, oldest first. */
  studiedInTheme: CurriculumLessonRef[];
  /** The next lessons the learner has not studied yet. */
  upcoming: CurriculumLessonRef[];
}

/** "Tema 3: Do aeroporto ao centro" → { number: 3, title: "Do aeroporto ao centro" }. */
export function parseTheme(theme: string): { number: number; title: string } | null {
  const match = /^\s*Tema\s+(\d+)\s*:\s*(.+?)\s*$/i.exec(theme ?? '');
  if (!match) return null;
  return { number: Number(match[1]), title: match[2]! };
}

export function themeNumberOf(lesson: LessonDefinition | undefined): number | null {
  return lesson ? (parseTheme(lesson.theme)?.number ?? null) : null;
}

function toRef(lesson: LessonDefinition): CurriculumLessonRef {
  return {
    id: lesson.id,
    tag: lesson.tag,
    titlePt: boundOneLine(lesson.uiTitle, 80, lesson.grammarFocus),
    focus: boundOneLine(lesson.grammarFocus, CURRICULUM_CONTEXT_LIMITS.focus, ''),
  };
}

/**
 * Builds the context from the learner's frontier lesson id (the next lesson to
 * study; every lesson before it is done). Returns null for an unknown id.
 *
 * The scene uses the frontier's theme. When the frontier opens a new theme, the
 * scene stays on the theme just finished (same level only), because the learner
 * has studied all of it and none of the new one.
 */
export function buildRoleplayCurriculumContext(
  lessons: LessonDefinition[],
  frontierLessonId: string | undefined,
): RoleplayCurriculumContext | null {
  if (!frontierLessonId) return null;
  const frontierIndex = lessons.findIndex((l) => l.id === frontierLessonId);
  if (frontierIndex < 0) return null;
  const frontier = lessons[frontierIndex]!;

  let sceneLesson = frontier;
  const previous = frontierIndex > 0 ? lessons[frontierIndex - 1] : undefined;
  if (
    previous &&
    previous.theme !== frontier.theme &&
    previous.level === frontier.level &&
    parseTheme(previous.theme)
  ) {
    sceneLesson = previous;
  }

  const theme = parseTheme(sceneLesson.theme);
  if (!theme) return null;

  const done = lessons.slice(0, frontierIndex);
  const studied = done.filter((l) => CONTENT_TAGS.has(l.tag)).map(toRef);
  const themeLessons = lessons.filter((l) => l.theme === sceneLesson.theme);
  const studiedInTheme = done
    .filter((l) => l.theme === sceneLesson.theme && CONTENT_TAGS.has(l.tag))
    .map(toRef);
  const upcoming = lessons
    .slice(frontierIndex)
    .filter((l) => GOAL_TAGS.has(l.tag))
    .slice(0, CURRICULUM_CONTEXT_LIMITS.upcoming)
    .map(toRef);
  const mission = themeLessons.find((l) => l.tag === 'MISS');

  return {
    frontierLessonId: frontier.id,
    level: sceneLesson.level,
    themeNumber: theme.number,
    themeTitlePt: theme.title,
    arcLearner: sceneLesson.arcCharacters?.learner,
    arcLocal: sceneLesson.arcCharacters?.local,
    arcSummary: sceneLesson.arcSummary,
    missionPt: mission ? boundOneLine(mission.grammarFocus, 160, '') || undefined : undefined,
    studied,
    studiedInTheme,
    upcoming,
  };
}

/** Starts with a Portuguese infinitive, and not with a French verb taught in the lesson. */
const PORTUGUESE_VERB = /^(?!lugar\b|aller\b|jouer\b|venir\b|offrir\b|\p{L}*oir\b)\p{L}+[aei]r\s/iu;

/** "Frases de cortesia: excuse me, sorry" → "Usar frases de cortesia". Verbs stay as they are: "Identificar pessoas". */
function goalFromFocus(focus: string): string {
  const head = (focus.split(':')[0] ?? focus).replace(/\s*\([^)]*\)/g, '').trim();
  if (!head) return '';
  if (PORTUGUESE_VERB.test(head)) {
    return boundOneLine(head[0]!.toUpperCase() + head.slice(1), 120, '');
  }
  const lowered = /^[A-ZÀ-Ý](?:[a-zà-ÿ]|\s)/.test(head) ? head[0]!.toLowerCase() + head.slice(1) : head;
  return boundOneLine(`Usar ${lowered}`, 120, '');
}

/**
 * The "current theme" scene: the learner's own lesson story (same character,
 * same city) with goals taken from the structures studied in that theme.
 */
export function buildThemeScenario(ctx: RoleplayCurriculumContext): RoleplayScenario {
  const studiedDrills = ctx.studiedInTheme.filter((l) => GOAL_TAGS.has(l.tag));
  const goalSource = studiedDrills.length ? studiedDrills : ctx.upcoming.slice(0, 3);
  const goalsPt = Array.from(
    new Set(goalSource.map((l) => goalFromFocus(l.focus)).filter(Boolean)),
  )
    // The latest studied structures are the ones worth practicing aloud.
    .slice(-3);

  const local = boundOneLine(ctx.arcLocal, CUSTOM_SCENARIO_LIMITS.characterName, 'Alex');

  return {
    id: 'theme',
    titlePt: boundOneLine(
      `Tema ${ctx.themeNumber}: ${ctx.themeTitlePt}`,
      CUSTOM_SCENARIO_LIMITS.titlePt,
      'Seu tema atual',
    ),
    descriptionPt: boundOneLine(
      ctx.arcSummary,
      CUSTOM_SCENARIO_LIMITS.descriptionPt,
      `Pratique o tema ${ctx.themeTitlePt} com ${local}.`,
    ),
    characterName: local,
    characterRolePt: boundOneLine(
      `${local}, que acompanha você nas lições`,
      CUSTOM_SCENARIO_LIMITS.characterRolePt,
      'personagem das suas lições',
    ),
    userRolePt: 'você mesmo(a), como na história das lições',
    objectivePt: boundOneLine(
      ctx.missionPt,
      CUSTOM_SCENARIO_LIMITS.objectivePt,
      `Conversar sobre o tema ${ctx.themeTitlePt}`,
    ),
    goalsPt,
    settingPt: boundOneLine(
      ctx.arcSummary,
      CUSTOM_SCENARIO_LIMITS.settingPt,
      ctx.themeTitlePt,
    ),
    openingHint: 'Greet the learner in character and start the situation of the theme.',
    level: ctx.level,
  };
}

/**
 * The grammar ceiling only makes sense at the learner's own level. Below it,
 * everything is already studied; above it, the learner chose to stretch.
 */
export function curriculumAppliesToLevel(
  ctx: RoleplayCurriculumContext | null,
  level: ProficiencyLevel,
): ctx is RoleplayCurriculumContext {
  return Boolean(ctx && ctx.level === level);
}

function focusList(refs: CurriculumLessonRef[]): string[] {
  return Array.from(new Set(refs.map((r) => r.focus).filter(Boolean)));
}

/** Prompt block for the Live character: speak inside what the learner knows. */
export function buildCurriculumLivePromptSection(ctx: RoleplayCurriculumContext): string {
  const studied = focusList(ctx.studied.slice(-CURRICULUM_CONTEXT_LIMITS.studiedForLive));
  const upcoming = focusList(ctx.upcoming);
  const studiedLines = studied.length
    ? studied.map((f) => `  - ${f}`).join('\n')
    : '  - (nothing yet: the learner is on the very first lesson)';
  const upcomingLines = upcoming.length
    ? upcoming.map((f) => `  - ${f}`).join('\n')
    : '  - (none)';

  return `WHAT THE LEARNER HAS STUDIED (their course, theme ${ctx.themeNumber}: ${ctx.themeTitlePt}):
- Most recent studied structures and vocabulary, oldest first (earlier lessons are known too):
${studiedLines}
- Not taught yet (coming next in the course):
${upcomingLines}
- Build your lines mainly from the studied list and give the learner natural chances to use its most recent items.
- Avoid the "not taught yet" structures and anything clearly beyond them. Fixed polite formulas are fine. If the learner can't follow, rephrase with studied structures instead of explaining.`;
}

/** Prompt block for the per-line coach: weigh mistakes against the course. */
export function buildCurriculumCoachPromptSection(ctx: RoleplayCurriculumContext): string {
  const studied = focusList(ctx.studied.slice(-CURRICULUM_CONTEXT_LIMITS.studiedForCoach));
  const upcoming = focusList(ctx.upcoming);
  return `Course context (theme ${ctx.themeNumber}: ${ctx.themeTitlePt}):
Recently studied: ${studied.length ? studied.join(' | ') : '(nothing yet)'}
Not taught yet: ${upcoming.length ? upcoming.join(' | ') : '(none)'}`;
}
