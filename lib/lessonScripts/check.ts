import { marksAreClosed, NO_ENDING } from './marks';
import { lessonScriptSchema, type LessonScript } from './schema';

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[\u00a0\u202f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Rules the schema cannot express: every answer exists, every quoted line
 * exists, every listed word was really said. Runs before a script is stored,
 * so an automatic correction can never leave an exercise without an answer.
 */
export function findScriptProblems(script: LessonScript): string[] {
  const problems: string[] = [];
  const lines = new Map(script.dialogue.map((l) => [l.id, l.text]));
  const spoken = norm(script.dialogue.map((l) => l.text).join(' '));
  const cast = new Set(script.cast.map((c) => c.id));
  const objects = new Set((script.scene?.objects ?? []).map((o) => o.word));
  const ids = new Set<string>();
  const claim = (id: string) => {
    if (ids.has(id)) problems.push(`id repetido: ${id}`);
    ids.add(id);
  };

  for (const line of script.dialogue) {
    if (!cast.has(line.who)) problems.push(`fala ${line.id}: personagem desconhecido ${line.who}`);
  }

  const checkGap = (item: { id: string; sentence: string; options: string[]; answer: string }) => {
    claim(item.id);
    if (!item.options.includes(item.answer)) problems.push(`${item.id}: resposta fora das opções`);
    if (item.sentence.split('___').length !== 2)
      problems.push(`${item.id}: a frase precisa de uma lacuna`);
  };
  const checkChoice = (item: { id: string; options: string[]; answer: number }) => {
    claim(item.id);
    if (item.answer >= item.options.length) problems.push(`${item.id}: resposta fora das opções`);
    if (new Set(item.options.map(norm)).size !== item.options.length)
      problems.push(`${item.id}: opções repetidas`);
  };

  for (const stage of script.stages) {
    switch (stage.type) {
      case 'listen':
        for (const answer of stage.answers) {
          if (!stage.options.includes(answer))
            problems.push(`ouvir: "${answer}" não está nas opções`);
        }
        for (const option of stage.options) {
          if (spoken.includes(norm(option)) !== stage.answers.includes(option)) {
            problems.push(`ouvir: "${option}" não confere com o diálogo`);
          }
        }
        break;
      case 'guess':
      case 'trap':
        stage.items.forEach(checkChoice);
        break;
      case 'read':
        for (const note of stage.notes) {
          if (!norm(lines.get(note.line) ?? '').includes(norm(note.phrase))) {
            problems.push(`ler: "${note.phrase}" não está na fala ${note.line}`);
          }
        }
        break;
      case 'act':
        if (!cast.has(stage.speaker))
          problems.push(`atuar: personagem desconhecido ${stage.speaker}`);
        for (const turn of stage.turns) {
          claim(turn.id);
          if (turn.speaker && !cast.has(turn.speaker))
            problems.push(`${turn.id}: personagem desconhecido ${turn.speaker}`);
        }
        break;
      case 'explore':
        if (objects.size === 0) problems.push('explorar: a cena não tem objetos');
        break;
      case 'memory':
        for (const word of stage.words ?? []) {
          if (!objects.has(word)) problems.push(`memória: "${word}" não é um objeto da cena`);
        }
        for (const item of stage.articles?.items ?? []) {
          claim(item.id);
          if (!stage.articles?.options.includes(item.answer))
            problems.push(`${item.id}: artigo fora das opções`);
          const full = item.answer.endsWith("'")
            ? `${item.answer}${item.noun}`
            : `${item.answer} ${item.noun}`;
          if (!objects.has(full)) problems.push(`${item.id}: "${full}" não é um objeto da cena`);
        }
        break;
      case 'listen-tap':
        for (const item of stage.items) {
          claim(item.id);
          if (!objects.has(item.answer))
            problems.push(`${item.id}: "${item.answer}" não é um objeto da cena`);
        }
        break;
      case 'describe':
        for (const step of stage.steps) {
          if (step.kind === 'complete') checkGap(step);
          else claim(step.id);
          if (step.kind === 'order' && norm(step.words.join(' ')) !== norm(step.answer)) {
            problems.push(`${step.id}: os blocos não formam a resposta`);
          }
        }
        break;
      case 'discover':
        stage.items.forEach(checkGap);
        break;
      case 'create':
        stage.prompts.forEach((p) => claim(p.id));
        break;
      case 'build':
        for (const row of stage.rows) {
          claim(row.id);
          if (!row.options.includes(row.ending))
            problems.push(`${row.id}: terminação fora das opções`);
          const form = row.stem + (row.ending === NO_ENDING ? '' : row.ending);
          if (!norm(row.audio).split(/[ '’]/).includes(norm(form)))
            problems.push(`${row.id}: o áudio não diz "${form}"`);
        }
        break;
      case 'sprint':
        for (const item of stage.items) {
          claim(item.id);
          if (!item.options.includes(item.answer))
            problems.push(`${item.id}: resposta fora das opções`);
        }
        break;
      case 'use':
        stage.steps.forEach(checkGap);
        claim(stage.prompt.id);
        break;
      case 'hunch':
        checkChoice(stage.item);
        break;
      case 'register':
        stage.items.forEach((i) => claim(i.id));
        break;
      case 'chat':
        stage.turns.forEach(checkChoice);
        claim(stage.last.prompt.id);
        break;
      case 'contrast':
        stage.items.forEach((i) => claim(i.id));
        break;
      case 'record':
        for (const item of stage.items) {
          claim(item.id);
          if (!marksAreClosed(item.text)) problems.push(`${item.id}: chaves sem fechar`);
        }
        break;
      case 'twister':
        claim(stage.id);
        if (!marksAreClosed(stage.text)) problems.push(`${stage.id}: chaves sem fechar`);
        break;
      case 'mission': {
        if (!cast.has(stage.speaker))
          problems.push(`missão: personagem desconhecido ${stage.speaker}`);
        const briefing = script.stages.find((s) => s.type === 'briefing');
        const objectives = new Set(briefing?.objectives.map((o) => o.id));
        const covered = new Set(stage.turns.map((t) => t.objective));
        for (const turn of stage.turns) {
          claim(turn.id);
          if (!objectives.has(turn.objective))
            problems.push(`${turn.id}: objetivo desconhecido ${turn.objective}`);
        }
        for (const id of objectives)
          if (!covered.has(id)) problems.push(`missão: nenhum turno cumpre o objetivo ${id}`);
        break;
      }
      case 'outcome':
        if (!script.stages.some((s) => s.type === 'mission'))
          problems.push('resultado: a lição não tem missão');
        break;
      case 'story':
        if (!cast.has(stage.narrator))
          problems.push(`história: personagem desconhecido ${stage.narrator}`);
        for (const page of stage.pages) {
          for (const note of page.notes) {
            if (!page.text.includes(note.phrase))
              problems.push(`história: "${note.phrase}" não está em "${page.title}"`);
          }
        }
        break;
      case 'truefalse':
        stage.items.forEach((i) => claim(i.id));
        break;
      case 'opinion':
        claim(stage.id);
        break;
      case 'observe':
      case 'rule':
      case 'action':
      case 'origin':
      case 'mouth':
      case 'briefing':
      case 'compare':
        break;
    }
  }
  return problems;
}

/** The script when it is complete and consistent, otherwise null. */
export function parseLessonScript(raw: unknown): LessonScript | null {
  const parsed = lessonScriptSchema.safeParse(raw);
  if (!parsed.success) {
    console.warn('[lessonScripts] invalid script:', parsed.error.issues.slice(0, 3));
    return null;
  }
  const problems = findScriptProblems(parsed.data);
  if (problems.length > 0) {
    console.warn('[lessonScripts] inconsistent script:', problems.slice(0, 3));
    return null;
  }
  return parsed.data;
}
