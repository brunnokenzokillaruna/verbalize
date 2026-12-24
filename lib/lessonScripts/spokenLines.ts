import { fillGap } from './fillGap';
import type { LessonScript, ScriptStage } from './schema';
import { withoutMarks } from './marks';

export interface SpokenLine {
  /** Name of the character who says it. */
  speaker: string;
  text: string;
}

/** Every line a prepared lesson can play, so each one is recorded once and never again. */
export function listSpokenLines(script: LessonScript): SpokenLine[] {
  const nameOf = (id: string) => script.cast.find((c) => c.id === id)?.name ?? id;
  const main = script.cast[0]?.name ?? 'Camille';
  const lines: SpokenLine[] = script.dialogue.map((l) => ({
    speaker: nameOf(l.who),
    text: l.text,
  }));
  for (const stage of script.stages) lines.push(...stageLines(stage, script, main, nameOf));
  const seen = new Set<string>();
  return lines.filter((l) => {
    const key = `${l.speaker}|${l.text}`;
    return l.text && !seen.has(key) && seen.add(key);
  });
}

function stageLines(
  stage: ScriptStage,
  script: LessonScript,
  main: string,
  nameOf: (id: string) => string,
): SpokenLine[] {
  const by = (speaker: string, texts: string[]) => texts.map((text) => ({ speaker, text }));
  const objects = script.scene?.objects ?? [];
  switch (stage.type) {
    case 'act':
      return stage.turns.map((t) => ({ speaker: nameOf(t.speaker ?? stage.speaker), text: t.cue }));
    case 'explore':
      return by(
        main,
        objects.flatMap((o) => [o.word, o.sentence]),
      );
    case 'memory':
      return by(main, [
        ...objects.map((o) => o.word),
        ...(stage.articles?.items ?? []).map((i) => joinArticle(i.answer, i.noun)),
      ]);
    case 'listen-tap':
      return by(
        main,
        stage.items.map((i) => i.audio),
      );
    case 'describe':
      return by(
        main,
        stage.steps.flatMap((s) =>
          s.kind === 'complete'
            ? [fillGap(s.sentence, s.answer)]
            : s.kind === 'order'
              ? [s.answer]
              : [],
        ),
      );
    case 'observe':
      return by(
        main,
        stage.sentences.map((s) => `${s.before} ${joinArticle(s.mark, s.after)}`),
      );
    case 'discover':
      return by(
        main,
        stage.items.map((i) => fillGap(i.sentence, i.answer)),
      );
    case 'rule':
      return by(
        main,
        stage.rows.map((r) => r.example),
      );
    case 'trap':
      return by(
        main,
        stage.items.map((i) => i.options[i.answer]),
      );
    case 'action':
      return by(
        main,
        stage.scenes.map((s) => s.sentence),
      );
    case 'build':
      return by(
        main,
        stage.rows.map((r) => r.audio),
      );
    case 'use':
      return by(
        main,
        stage.steps.map((s) => fillGap(s.sentence, s.answer)),
      );
    case 'hunch':
      return by(main, [stage.expression]);
    case 'origin':
      return by(
        main,
        stage.cards.map((c) => c.phrase),
      );
    case 'register':
      return by(
        'Camille',
        stage.items.map((i) => i.says),
      );
    case 'chat':
      return by(
        stage.contact,
        [...stage.turns, stage.last].map((m) => m.incoming),
      );
    case 'contrast':
      return by(
        main,
        stage.items.flatMap((i) => i.options.map((o) => o.word)),
      );
    case 'mouth':
      return by(main, [
        ...stage.sounds.map((s) => s.word),
        ...stage.spellings.flatMap((s) => s.words),
      ]);
    case 'record':
      return by(
        main,
        stage.items.map((i) => withoutMarks(i.text)),
      );
    case 'twister':
      return by(main, [withoutMarks(stage.text)]);
    case 'briefing':
      return by(
        main,
        stage.backpack.map((b) => b.word.replace('…', '')),
      );
    case 'mission':
      return by(
        nameOf(stage.speaker),
        stage.turns.map((t) => t.cue),
      );
    case 'story':
      return by(
        nameOf(stage.narrator),
        stage.pages.map((p) => p.text),
      );
    case 'truefalse':
      return by(
        main,
        stage.items.map((i) => i.statement),
      );
    case 'compare':
      return by(
        main,
        stage.rows.map((r) => r.phrase),
      );
    case 'opinion':
      return by(main, [
        ...stage.choices.map((c) => c.label),
        ...stage.reasons.map((r) => r.phrase),
      ]);
    default:
      return [];
  }
}

const joinArticle = (article: string, noun: string) =>
  article.endsWith("'") ? article + noun : `${article} ${noun}`;
