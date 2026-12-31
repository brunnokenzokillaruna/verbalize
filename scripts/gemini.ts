/** Gemini calls shared by the content checks (needs GEMINI_API_KEY). */
import { readMedia } from './mediaFiles';

const MODEL = 'gemini-3.8-flash';
/** Google's strongest reasoning model, for the one reading that looks for wrong rules. */
export const REVIEW_MODEL = 'gemini-4-carbon';
/** Answers when the strongest one takes too long. */
export const REVIEW_FALLBACK = 'gemini-4-hydrogen';
const PARALLEL = 8;

type Part = { text: string } | { inlineData: { mimeType: string; data: string } };

export async function askGemini<T>(parts: Part[], model = MODEL, attempt = 1): Promise<T> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      signal: AbortSignal.timeout(120_000),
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
    return askGemini(parts, model, attempt + 1);
  }
  const data = await res.json();
  return JSON.parse(data.candidates[0].content.parts.at(-1).text) as T;
}

/** Transcribes recordings and lists the ones that do not say their line. */
export async function checkRecordings(lines: { text: string; path: string }[]) {
  const queue = [...new Map(lines.map((l) => [l.path, l])).values()];
  const total = queue.length;
  let wrong = 0;
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      for (let line = queue.shift(); line; line = queue.shift()) {
        const file = await readMedia(line.path);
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
