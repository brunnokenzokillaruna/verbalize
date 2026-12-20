/**
 * Guards for Gemini usage in dev vs production (shared API key).
 *
 * Dev mode and pregen guards activate automatically:
 * - Local `npm run dev` → dev mode ON, pregen OFF
 * - Vercel preview → dev mode ON, pregen OFF
 * - Vercel production → dev mode OFF, pregen ON
 *
 * Override only if needed via VERBALIZE_GEMINI_DEV_MODE=true|false
 */

/**
 * VERCEL_ENV only exists on the server. The browser bundle gets the
 * NEXT_PUBLIC_ copy that Vercel exposes for Next.js projects; without it,
 * client code saw `undefined` and pregen never ran in production.
 * Both must be read literally so Next.js can inline the public one.
 */
function vercelEnv(): string | undefined {
  return process.env.VERCEL_ENV || process.env.NEXT_PUBLIC_VERCEL_ENV;
}

export function isGeminiDevMode(): boolean {
  const override = process.env.VERBALIZE_GEMINI_DEV_MODE;
  if (override === 'false') return false;
  if (override === 'true') return true;

  const env = vercelEnv();
  if (env === 'production') return false;
  if (env === 'preview' || env === 'development') {
    return true;
  }

  return process.env.NODE_ENV !== 'production';
}

/** Background pregen (next lesson, during practice) only on Vercel production. */
export function isAggressivePregenEnabled(): boolean {
  if (isGeminiDevMode()) return false;
  return vercelEnv() === 'production';
}

/**
 * Dashboard pregen prepares the active lesson on every dashboard visit, even
 * when the learner never opens it — credits spent for nothing. Off: the next
 * lesson is prepared while the learner practises, which signals they are studying.
 */
export const DASHBOARD_PREGEN_ENABLED = false;

export function assertGeminiIntegrationAllowed(): void {
  if (process.env.ALLOW_GEMINI_INTEGRATION === '1') return;
  if (process.env.NODE_ENV === 'production') return;
  throw new Error(
    '[Gemini] Integration test blocked. Set ALLOW_GEMINI_INTEGRATION=1 to run scripts that call the live API.',
  );
}
