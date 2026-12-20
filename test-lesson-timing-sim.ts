/**
 * Lesson dialogue timing with a FAKE Gemini — no network, no credits.
 * global fetch is replaced before the SDK loads, so every Gemini request is
 * answered here after a simulated delay.
 *
 * Run: npx tsx test-lesson-timing-sim.ts
 * Delays (ms) are assumptions; override with LAT_FLASH=9000 LAT_LITE=2500.
 */
process.env.GEMINI_API_KEY = 'fake-key-no-network';

const LAT: Record<string, number> = {
  'gemini-3.8-flash': Number(process.env.LAT_FLASH ?? 9000),
  'gemini-3.5-flash-lite': Number(process.env.LAT_LITE ?? 2500),
};

const GOOD = [
  'Léa: "On va au marché ?"',
  'Hugo: "Ouais, j\'ai besoin de pommes."',
  'Léa: "Pour quoi faire ?"',
  'Hugo: "Pour une tarte."',
  'Léa: "Ah bon ? Ça marche, on y va."',
].join('\n');

// Opens with a "Ça va ?" ritual and closes with a bare "merci": fails the local gate.
const TEXTBOOK = [
  'Léa: "Ça va ?"',
  'Hugo: "Je vais très bien aujourd\'hui, et toi ?"',
  'Léa: "Je vais au marché pour acheter des pommes."',
  'Hugo: "Merci."',
].join('\n');

interface Scenario {
  name: string;
  dialogues: string[];
  judge: Array<{ score: number; breaks: string[] }>;
}

let calls: string[] = [];
let dialogueQueue: string[] = [];
let judgeQueue: Scenario['judge'] = [];
let t0 = 0;

globalThis.fetch = (async (url: string | URL, init?: RequestInit) => {
  const href = String(url);
  if (!href.includes('generativelanguage.googleapis.com')) {
    throw new Error(`Unexpected network call in simulation: ${href}`);
  }
  const model = href.match(/models\/([^:]+):/)?.[1] ?? '?';
  const body = JSON.parse(String(init?.body ?? '{}'));
  const prompt: string = body.contents?.[0]?.parts?.[0]?.text ?? '';
  const isJudge = prompt.startsWith('Evaluate this dialogue');
  const start = Date.now() - t0;
  await new Promise((r) => setTimeout(r, LAT[model] ?? 2500));
  calls.push(`${(start / 1000).toFixed(1)}s → ${((Date.now() - t0) / 1000).toFixed(1)}s  ${model}  ${isJudge ? 'juiz' : 'diálogo'}`);
  const text = isJudge
    ? JSON.stringify(judgeQueue.shift() ?? { score: 8, breaks: [] })
    : JSON.stringify({
        dialogue: dialogueQueue.shift() ?? GOOD,
        dialogueTranslations: ['a', 'b', 'c', 'd', 'e'],
        newVocabulary: ['marché', 'pommes'],
        grammarFocus: 'aller + infinitif',
      });
  return new Response(
    JSON.stringify({
      candidates: [{ content: { role: 'model', parts: [{ text }] }, finishReason: 'STOP' }],
      usageMetadata: { promptTokenCount: 3000, candidatesTokenCount: 400, thoughtsTokenCount: 0 },
    }),
    { status: 200, headers: { 'content-type': 'application/json' } },
  );
}) as typeof fetch;

let failures = 0;
function assert(condition: boolean, message: string) {
  if (condition) console.log(`  ✓ ${message}`);
  else {
    failures++;
    console.error(`  ✗ ${message}`);
  }
}

async function run(s: Scenario) {
  const { generateMinimalHook } = await import('./app/actions/generateHook');
  calls = [];
  dialogueQueue = [...s.dialogues];
  judgeQueue = [...s.judge];
  t0 = Date.now();
  const hook = await generateMinimalHook({
    language: 'fr',
    level: 'A1',
    tag: 'GRAM',
    interests: [],
    theme: 'mercado',
    uiTitle: 'No mercado',
    grammarFocus: 'aller + infinitif',
    knownVocabulary: [],
    lessonId: 'fr-a1-01',
  } as Parameters<typeof generateMinimalHook>[0]);
  const total = (Date.now() - t0) / 1000;
  console.log(`\n${s.name}\n${calls.map((c) => `    ${c}`).join('\n')}\n    TOTAL até o diálogo: ${total.toFixed(1)}s`);
  return { hook, calls: [...calls] };
}

(async () => {
  const quiet = console.info;
  console.info = () => {};
  console.log = ((orig) => (...a: unknown[]) => {
    if (typeof a[0] === 'string' && a[0].startsWith('[generate')) return;
    orig(...a);
  })(console.log);
  console.warn = () => {};

  const pass = await run({ name: 'Passa de primeira', dialogues: [GOOD], judge: [{ score: 8, breaks: [] }] });
  assert(pass.calls.length === 2, 'passa de primeira: 1 diálogo + 1 juiz');

  const judgeFail = await run({
    name: 'Juiz reprova, segunda tentativa passa',
    dialogues: [GOOD, GOOD],
    judge: [{ score: 5, breaks: ['topic jump'] }, { score: 8, breaks: [] }],
  });
  assert(judgeFail.calls.length === 4, 'juiz reprova: 2 diálogos + 2 juízes');

  const localFail = await run({ name: 'Checagem local reprova (sem juiz na 1ª)', dialogues: [TEXTBOOK, GOOD], judge: [{ score: 8, breaks: [] }] });
  const judges = localFail.calls.filter((c) => c.endsWith('juiz')).length;
  assert(judges === 1, 'checagem local reprova: o juiz só roda na segunda tentativa');
  assert(localFail.hook?.dialogue.includes('pommes') === true && !localFail.hook?.dialogue.includes('Ça va'), 'fica com o diálogo corrigido');

  console.info = quiet;
  if (failures > 0) {
    console.error(`\n${failures} falha(s)`);
    process.exit(1);
  }
  console.log('\nTodos os cenários passaram (nenhuma chamada real ao Gemini).');
})();
