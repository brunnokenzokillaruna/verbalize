/**
 * Brand colours as plain values, for the few places that cannot read CSS variables (the
 * Open Graph image is rendered by Satori, outside the page's CSS). Keep these in step with
 * the raw palette in app/globals.css; everything else in the app uses the CSS tokens.
 */
export const BRAND_PALETTE = {
  tinta900: '#20243c',
} as const;
