/**
 * Shared helpers for the lesson evaluation battery and the lesson-spec generator.
 * Scripts only — never imported by the app.
 */
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function loadEnv(): void {
  const envPath = join(process.cwd(), '.env.local');
  if (existsSync(envPath)) process.loadEnvFile(envPath);
  process.env.ALLOW_GEMINI_INTEGRATION = '1';
}

/** Strongest model the key serves (gemini-pro-latest resolved to this on 2026-12-16). */
export const STRONG_MODEL = process.env.STRONG_GEMINI_MODEL ?? 'gemini-3.1-pro-preview';

export type UsageEntry = { model: string; calls: number; promptTokens: number; outputTokens: number; thoughtTokens: number };
export type UsageMap = Record<string, UsageEntry>;

export function addUsage(map: UsageMap, model: string, meta: Record<string, number> | undefined): void {
  const e = (map[model] ??= { model, calls: 0, promptTokens: 0, outputTokens: 0, thoughtTokens: 0 });
  e.calls += 1;
  e.promptTokens += meta?.promptTokenCount ?? 0;
  e.outputTokens += meta?.candidatesTokenCount ?? 0;
  e.thoughtTokens += meta?.thoughtsTokenCount ?? 0;
}

export function mergeUsage(into: UsageMap, from: UsageMap | undefined): void {
  for (const e of Object.values(from ?? {})) {
    const t = (into[e.model] ??= { model: e.model, calls: 0, promptTokens: 0, outputTokens: 0, thoughtTokens: 0 });
    t.calls += e.calls;
    t.promptTokens += e.promptTokens;
    t.outputTokens += e.outputTokens;
    t.thoughtTokens += e.thoughtTokens;
  }
}

/** The last "usageMetadata" object in a (possibly streamed) response body. */
function lastUsageMetadata(body: string): Record<string, number> | undefined {
  const at = body.lastIndexOf('"usageMetadata"');
  if (at === -1) return undefined;
  const start = body.indexOf('{', at);
  let depth = 0;
  for (let i = start; i < body.length; i++) {
    if (body[i] === '{') depth++;
    else if (body[i] === '}' && --depth === 0) {
      try {
        return JSON.parse(body.slice(start, i + 1));
      } catch {
        return undefined;
      }
    }
  }
  return undefined;
}

/**
 * Wraps global fetch so every Gemini call (SDK or direct) is counted per model.
 * Optionally logs response bodies (never URLs or headers, so never the key).
 */
export function trackGeminiFetch(usage: UsageMap, rawLogPath?: string): void {
  const origFetch = globalThis.fetch;
  let n = 0;
  globalThis.fetch = (async (input: unknown, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : (input as { url?: string })?.url ?? String(input);
    const res = await origFetch(input as RequestInfo, init);
    if (/generativelanguage|generateContent/.test(url)) {
      const model = url.match(/models\/([^:/?]+)/)?.[1] ?? 'unknown';
      const idx = ++n;
      try {
        const body = await res.clone().text();
        // Streaming responses come as several JSON chunks; take the last usage block.
        const meta = lastUsageMetadata(body);
        addUsage(usage, model, meta);
        if (rawLogPath) {
          let text: unknown = body;
          try {
            const j = JSON.parse(body);
            text = j?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text).join('') ?? j;
          } catch {
            /* keep raw */
          }
          appendFileSync(rawLogPath, JSON.stringify({ n: idx, model, status: res.status, text }) + '\n', 'utf8');
        }
      } catch {
        addUsage(usage, model, undefined);
      }
    }
    return res;
  }) as typeof fetch;
}

/**
 * One tiny call per model before a run: a 429 here (quota or spending cap) means
 * every lesson would fail, so the run stops instead of burning the remaining budget.
 */
export async function preflightGemini(models: string[]): Promise<void> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY missing');
  for (const model of models) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: 'ok' }] }], generationConfig: { maxOutputTokens: 5 } }),
    });
    if (res.status === 429) {
      const j = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
      throw new Error(`Gemini is rate-limited for ${model} (${j.error?.message ?? '429'}). Not starting the run.`);
    }
  }
}

/** Rough spend in US$ from token counts (input, output incl. thinking, per 1M). Conservative for unknown models. */
export function estimateUsd(usage: UsageMap): number {
  const doubled = new Date() >= new Date('2027-01-01T00:00:00Z');
  const table: Record<string, [number, number]> = {
    'gemini-3.8-flash': doubled ? [1.5, 7.5] : [0.75, 3.75],
    'gemini-3.5-flash-lite': [0.3, 2.5],
    'gemini-2.5-flash-lite': [0.1, 0.4],
    [STRONG_MODEL]: [2.5, 15],
  };
  let usd = 0;
  for (const u of Object.values(usage)) {
    const [pin, pout] = table[u.model] ?? [2.5, 15];
    usd += (u.promptTokens * pin + (u.outputTokens + u.thoughtTokens) * pout) / 1e6;
  }
  return usd;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Calls the strong model and parses a JSON answer. Retries on overload / bad JSON. */
export async function callStrongJSON<T>(
  prompt: string,
  systemPrompt: string,
  opts: { maxOutputTokens?: number; temperature?: number; model?: string } = {},
): Promise<T> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY missing');
  const model = opts.model ?? STRONG_MODEL;
  let lastErr: unknown;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: opts.temperature ?? 0.2,
              maxOutputTokens: opts.maxOutputTokens ?? 32768,
              responseMimeType: 'application/json',
            },
          }),
        },
      );
      const j = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> } }>;
        error?: { message?: string };
      };
      if (!res.ok) throw new Error(`${res.status} ${j.error?.message ?? ''}`);
      const text = (j.candidates?.[0]?.content?.parts ?? [])
        .filter((p) => !p.thought)
        .map((p) => p.text ?? '')
        .join('')
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/```\s*$/, '');
      return JSON.parse(text) as T;
    } catch (err) {
      lastErr = err;
      await wait(2000 * (attempt + 1) ** 2);
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

export function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

export function writeJson(path: string, data: unknown): void {
  writeFileSync(path, JSON.stringify(data, null, 2), 'utf8');
}

/** Runs async jobs with a fixed concurrency. */
export async function pool<T, R>(items: T[], size: number, fn: (item: T, i: number) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}

/** Deterministic PRNG (mulberry32). */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
