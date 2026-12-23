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
        for (const item of stage.items) {
          claim(item.id);
          if (item.answer >= item.options.length)
            problems.push(`${item.id}: resposta fora das opções`);
          if (new Set(item.options.map(norm)).size !== item.options.length)
            problems.push(`${item.id}: opções repetidas`);
        }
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
        stage.turns.forEach((turn) => claim(turn.id));
        break;
      case 'explore':
        if (objects.size === 0) problems.push('explorar: a cena não tem objetos');
        break;
      case 'memory':
        for (const item of stage.articles.items) {
          claim(item.id);
          if (!stage.articles.options.includes(item.answer))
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
          claim(step.id);
          if (step.kind === 'complete') {
            if (!step.options.includes(step.answer))
              problems.push(`${step.id}: resposta fora das opções`);
            if (step.sentence.split('___').length !== 2)
              problems.push(`${step.id}: a frase precisa de uma lacuna`);
          }
          if (step.kind === 'order' && norm(step.words.join(' ')) !== norm(step.answer)) {
            problems.push(`${step.id}: os blocos não formam a resposta`);
          }
        }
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
