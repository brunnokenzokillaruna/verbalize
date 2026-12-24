/**
 * Checks prepared lessons with Gemini (needs GEMINI_API_KEY). Ids are the last part
 * of a file name in lib/lessonScripts/content, in the order they are taught.
 *
 *   npx tsx scripts/lessons/check.ts verify fr-a1-v5-007 fr-a1-v5-008    the check used in production
 *   npx tsx scripts/lessons/check.ts sequence fr-a1-v5-001 … -008        reads them as a course, in order
 *   npx tsx scripts/lessons/check.ts audio fr-a1-v5-007                  transcribes the recordings
 *
 * `verify` counts against the small daily quota of critical calls. The other two do not.
 * Findings are opinions: read each one before changing the lesson. The model cannot
 * judge an accent or how pleasant a voice is.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getCharacterVoice, recordedLinePath, spokenText } from '../../lib/characterVoices';
import { getSeedLessonScript } from '../../lib/lessonScripts';
import { listSpokenLines } from '../../lib/lessonScripts/spokenLines';
import { verifyLessonScript } from '../../lib/lessonScripts/verify';
import type { LessonScript } from '../../lib/lessonScripts/schema';

const MODEL = 'gemini-3.8-flash';
const PARALLEL = 8;
/** Fields the learner never reads. */
const NOT_TEXT = new Set(['image', 'background', 'x', 'y', 'top', 'width', 'height', 'id', 'tone']);

type Part = { text: string } | { inlineData: { mimeType: string; data: string } };

async function askGemini<T>(parts: Part[], attempt = 1): Promise<T> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: 'POST',
      headers: {
        'x-goog-api-key': process.env.GEMINI_API_KEY ?? '',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0 },
      }),
    },
  );
  if (!res.ok) {
    if (attempt === 3) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 200)}`);
    await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
    return askGemini(parts, attempt + 1);
  }
  const data = await res.json();
  return JSON.parse(data.candidates[0].content.parts.at(-1).text) as T;
}

async function verify(scripts: LessonScript[]) {
  await Promise.all(
    scripts.map(async (script) => {
      const result = await verifyLessonScript(script, {
        items: {},
        refusedAnswers: [],
        reports: [],
      });
      console.log(script.lessonId, result.outcome);
      if (result.outcome === 'corrected') console.log(JSON.stringify(result.corrections, null, 2));
    }),
  );
}

interface Problem {
  lesson: string;
  severity: string;
  where: string;
  why: string;
  fix: string;
}

async function sequence(scripts: LessonScript[]) {
  const course = JSON.stringify(scripts, (key, value) => (NOT_TEXT.has(key) ? undefined : value));
  const { problems } = await askGemini<{ problems: Problem[] }>([
    {
      text:
        'Você é professor nativo do idioma, especialista em alunos brasileiros, muito exigente. ' +
        'Abaixo estão lições de um curso, na ordem em que são feitas. ' +
        'Aponte só problemas concretos: (1) idioma errado ou pouco natural; ' +
        '(2) exercício que o aluno não resolve com o que viu até ali; ' +
        '(3) gabarito ambíguo ou com duas respostas certas; ' +
        '(4) afirmação cultural ou gramatical falsa; (5) português do Brasil estranho; ' +
        '(6) dica que entrega a resposta ou confunde. ' +
        'JSON: {"problems":[{"lesson":"id","severity":"alta|media|baixa","where":"trecho exato","why":"","fix":""}]}\n' +
        course,
    },
  ]);
  for (const p of problems)
    console.log(`- ${p.lesson} [${p.severity}] ${p.where}\n    ${p.why}\n    => ${p.fix}`);
  console.log(`${problems.length} problems`);
}

async function audio(scripts: LessonScript[]) {
  const lines = scripts.flatMap((script) =>
    listSpokenLines(script).map((line) => {
      const voice = getCharacterVoice(script.language, line.speaker);
      if (!voice) throw new Error(`${script.lessonId}: no voice for ${line.speaker}`);
      return { text: spokenText(line.text), path: recordedLinePath(voice, line.text) };
    }),
  );
  const queue = [...new Map(lines.map((l) => [l.path, l])).values()];
  const total = queue.length;
  let wrong = 0;
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      for (let line = queue.shift(); line; line = queue.shift()) {
        const file = readFileSync(join(__dirname, '..', '..', 'public', line.path));
        const { heard, ok, problem } = await askGemini<{
          heard: string;
          ok: boolean;
          problem: string;
        }>([
          {
            text: `The recording should say exactly: "${line.text}" (homophones are fine). JSON: {"heard": literal transcription, "ok": boolean (every word is there, nothing extra, no noise, no cut start or end), "problem": short string or ""}`,
          },
          { inlineData: { mimeType: 'audio/mp3', data: file.toString('base64') } },
        ]);
        if (ok) continue;
        wrong++;
        console.log(`${line.path}  "${line.text}" -> "${heard}" | ${problem}`);
      }
    }),
  );
  console.log(`${total - wrong} of ${total} recordings are right`);
}

const CHECKS = { verify, sequence, audio };

async function main() {
  const [name, ...ids] = process.argv.slice(2);
  const check = CHECKS[name as keyof typeof CHECKS];
  if (!check || ids.length === 0)
    throw new Error('Usage: check.ts verify|sequence|audio <lesson id>…');
  const scripts = ids.map((id) => {
    const script = getSeedLessonScript(id);
    if (!script) throw new Error(`No valid script for ${id}`);
    return script;
  });
  await check(scripts);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
