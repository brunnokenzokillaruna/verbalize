/**
 * Dialogue voices: ElevenLabs first, Google when ElevenLabs can't deliver.
 * Network is mocked; no key or credit is used. Firestore has no config here,
 * so its cache reads and writes just warn and are skipped.
 * Run: npx tsx test-elevenlabs-fallback.ts
 */
process.env.ELEVENLABS_API_KEY = 'test';
process.env.GOOGLE_TTS_API_KEY = 'test';
delete process.env.GEMINI_API_KEY;

let passed = 0;
let failed = 0;
function assert(name: string, ok: boolean, detail = '') {
  if (ok) passed++;
  else failed++;
  console.log(`${ok ? '✓' : '✗'} ${name}${ok || !detail ? '' : ` — ${detail}`}`);
}

let eleven = 0;
let google = 0;
let elevenReply: (call: number) => Response | Promise<Response>;
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const elevenOk = () => json({ audio_base64: 'RUxFVkVO', alignment: null });

const realFetch = globalThis.fetch;
globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = String(input instanceof Request ? input.url : input);
  if (url.includes('api.elevenlabs.io')) return elevenReply(++eleven);
  if (url.includes('texttospeech.googleapis.com')) {
    google++;
    return json({ audioContent: 'R09PR0xF' });
  }
  return realFetch(input, init);
}) as typeof fetch;

async function main() {
  const { fetchDialogueAudioChunks } = await import('./lib/dialogueAudio');
  const { isElevenLabsBlockedError, isElevenLabsInCooldown, resetElevenLabsCooldown } = await import(
    './lib/elevenLabsCooldown'
  );

  // New text per scenario, so the in-memory cache never answers for the API.
  const run = async (tag: string, reply: typeof elevenReply) => {
    eleven = 0;
    google = 0;
    elevenReply = reply;
    return fetchDialogueAudioChunks(
      [`Sophie: Bonjour ${tag} !`, `Marc: Salut ${tag} !`, `Sophie: Ça va ${tag} ?`],
      'fr',
    );
  };
  const allGoogle = (chunks: string[]) => chunks.length === 3 && chunks.every((c) => c === 'R09PR0xF');

  let chunks = await run('un', elevenOk);
  assert('ElevenLabs is the default', chunks.length === 3 && chunks.every((c) => c === 'RUxFVkVO'));
  assert('Google is not called when ElevenLabs works', google === 0, String(google));

  chunks = await run('deux', (n) =>
    n === 1 ? elevenOk() : json({ detail: { status: 'quota_exceeded' } }, 401),
  );
  assert('Credits end mid-dialogue → whole dialogue in Google voices', allGoogle(chunks));
  assert('No retry once credits are gone', eleven === 2, String(eleven));

  chunks = await run('trois', elevenOk);
  assert('Next dialogue skips ElevenLabs during cooldown', eleven === 0 && allGoogle(chunks));

  resetElevenLabsCooldown();
  chunks = await run('quatre', (n) => (n === 2 ? json({}, 500) : elevenOk()));
  assert('One-off server error is retried on ElevenLabs', google === 0 && chunks.length === 3);

  chunks = await run('cinq', () => json({}, 500));
  assert('Repeated server error → Google', allGoogle(chunks) && eleven === 2, String(eleven));
  assert('Server error does not start a cooldown', !isElevenLabsInCooldown());

  chunks = await run('six', () => Promise.reject(new DOMException('slow', 'TimeoutError')));
  assert('Timeout → Google without retry', allGoogle(chunks) && eleven === 1, String(eleven));

  resetElevenLabsCooldown();
  delete process.env.ELEVENLABS_API_KEY;
  chunks = await run('sept', elevenOk);
  assert('No ElevenLabs key → Google', eleven === 0 && allGoogle(chunks));

  assert('Retired voice (404) is blocked', isElevenLabsBlockedError(404, ''));
  assert('402 is blocked', isElevenLabsBlockedError(402, ''));
  assert('Daily cap is blocked', isElevenLabsBlockedError(429, '{"code":"daily_generation_limit_reached"}'));
  assert('Concurrency 429 is not blocked', !isElevenLabsBlockedError(429, '{"code":"concurrent_limit_exceeded"}'));

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

void main();

export {};
