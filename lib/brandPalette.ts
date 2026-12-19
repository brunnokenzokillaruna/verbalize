/**
 * The Brazilian flag palette as plain values, for the few places that cannot read CSS
 * variables (the Open Graph image is rendered by Satori, outside the page's CSS).
 * Keep these in step with the raw palette in app/globals.css; everything else in the
 * app uses the CSS tokens.
 */
export const BRAND_PALETTE = {
  verde700: '#006b2a',
  verde900: '#0a3d1e',
  azul950: '#030e2b',
  amarelo400: '#ffdf00',
  amarelo500: '#f2c500',
  verde500: '#009c3b',
  azul500: '#1a47a8',
  papel50: '#fdfcf5',
  branco: '#ffffff',
} as const;

/** `rgba()` of a palette hex at the given opacity (0–1). */
export function paletteAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}
