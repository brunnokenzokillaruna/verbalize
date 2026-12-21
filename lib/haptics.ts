/**
 * Short vibrations that pair with the app's sound effects on phones.
 * Android browsers support the Vibration API; iOS Safari ignores it, so this is
 * a silent no-op there. Vibration is not motion, so it is kept when the system
 * asks for reduced motion — but it is skipped when the page is hidden.
 */
export type HapticKind = 'tap' | 'select' | 'success' | 'error' | 'combo' | 'celebrate';

const PATTERNS: Record<HapticKind, number | number[]> = {
  tap: 8,
  select: 12,
  success: [14, 40, 22],
  error: [40, 60, 40],
  combo: [12, 30, 12, 30, 28],
  celebrate: [20, 50, 20, 50, 60],
};

export function haptic(kind: HapticKind): void {
  if (typeof navigator === 'undefined' || typeof document === 'undefined') return;
  if (document.visibilityState !== 'visible') return;
  if (typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(PATTERNS[kind]);
  } catch {
    // Some browsers throw when vibration is blocked by permissions policy.
  }
}
