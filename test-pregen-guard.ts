/**
 * Pregen gate — no Gemini call.
 * Run: npx tsx test-pregen-guard.ts
 */
import { DASHBOARD_PREGEN_ENABLED, isAggressivePregenEnabled, isGeminiDevMode } from './lib/geminiDevGuard';

let failures = 0;
function assert(condition: boolean, message: string) {
  if (condition) console.log(`  ✓ ${message}`);
  else {
    failures++;
    console.error(`  ✗ ${message}`);
  }
}

const env = process.env as Record<string, string | undefined>;
function withEnv(vars: Record<string, string | undefined>, fn: () => void) {
  const saved = { ...env };
  for (const [k, v] of Object.entries(vars)) {
    if (v === undefined) delete env[k];
    else env[k] = v;
  }
  try {
    fn();
  } finally {
    for (const k of Object.keys(vars)) delete env[k];
    Object.assign(env, saved);
  }
}

// Browser in production: only the NEXT_PUBLIC_ copy exists.
withEnv({ NODE_ENV: 'production', VERCEL_ENV: undefined, NEXT_PUBLIC_VERCEL_ENV: 'production', VERBALIZE_GEMINI_DEV_MODE: undefined }, () => {
  assert(isAggressivePregenEnabled(), 'navegador em produção: pré-geração ligada');
});
withEnv({ NODE_ENV: 'production', VERCEL_ENV: 'production', NEXT_PUBLIC_VERCEL_ENV: undefined, VERBALIZE_GEMINI_DEV_MODE: undefined }, () => {
  assert(isAggressivePregenEnabled(), 'servidor em produção: pré-geração ligada');
});
withEnv({ NODE_ENV: 'production', VERCEL_ENV: undefined, NEXT_PUBLIC_VERCEL_ENV: 'preview', VERBALIZE_GEMINI_DEV_MODE: undefined }, () => {
  assert(isGeminiDevMode() && !isAggressivePregenEnabled(), 'preview no navegador: modo dev, sem pré-geração');
});
withEnv({ NODE_ENV: 'development', VERCEL_ENV: undefined, NEXT_PUBLIC_VERCEL_ENV: undefined, VERBALIZE_GEMINI_DEV_MODE: undefined }, () => {
  assert(!isAggressivePregenEnabled(), 'npm run dev: sem pré-geração');
});
assert(!DASHBOARD_PREGEN_ENABLED, 'painel não pré-gera a lição ativa');

if (failures > 0) {
  console.error(`\n${failures} falha(s)`);
  process.exit(1);
}
console.log('\nTodas as checagens da pré-geração passaram.');
