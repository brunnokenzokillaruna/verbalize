/**
 * The shared colour tokens in the paints of the mascot: cream paper, ink text,
 * ochre highlights. `selector` is the element whose content gets them.
 */
export function paintedThemeCss(selector: string): string {
  return `
${selector} {
  --color-text-primary: var(--color-tinta-900);
  --color-text-secondary: color-mix(in srgb, var(--color-tinta-900) 80%, var(--color-creme-100));
  --color-text-muted: color-mix(in srgb, var(--color-tinta-900) 70%, var(--color-creme-100));
  --color-bg: var(--color-creme-100);
  --color-surface: color-mix(in srgb, var(--color-creme-50) 45%, var(--color-branco));
  --color-surface-raised: color-mix(in srgb, var(--color-creme-200) 55%, var(--color-creme-100));
  --color-primary-light: color-mix(in srgb, var(--color-ocre-200) 55%, var(--color-creme-50));
  --color-border: var(--color-creme-300);
  --color-border-strong: color-mix(in srgb, var(--color-tinta-900) 16%, var(--color-creme-300));
  --color-highlight: var(--color-ocre-400);
  --color-highlight-bg: var(--color-ocre-200);
  --color-vocab: color-mix(in srgb, var(--color-ocre-700) 80%, var(--color-tinta-900));
  --color-vocab-bg: color-mix(in srgb, var(--color-ocre-200) 55%, var(--color-creme-50));
  --color-warning: var(--color-vocab);
  --color-warning-bg: var(--color-vocab-bg);
  --color-warning-border: var(--color-ocre-400);
  --color-verb: var(--color-jeans-700);
  --color-verb-bg: color-mix(in srgb, var(--color-jeans-300) 32%, var(--color-creme-50));
  --color-info: var(--color-verb);
  --color-success: color-mix(in srgb, var(--color-oliva-500) 62%, var(--color-verde-700));
  --color-success-bg: color-mix(in srgb, var(--color-oliva-300) 34%, var(--color-creme-50));
  --color-success-light: var(--color-success-bg);
  --color-error: color-mix(in srgb, var(--paint-red) 55%, var(--color-vermelho-700));
  --color-error-bg: color-mix(in srgb, var(--paint-red) 15%, var(--color-creme-50));
  --color-info-bg: var(--color-verb-bg);

  /* Gouache grounds, deep enough for white text */
  --type-cover-blue: color-mix(in srgb, var(--paint-blue) 84%, var(--color-tinta-900));
  --type-cover-red: color-mix(in srgb, var(--paint-red) 84%, var(--color-tinta-900));
  --type-cover-green: var(--paint-green);
  --type-cover-teal: var(--paint-teal);
  --type-cover-orange: color-mix(in srgb, var(--paint-orange) 76%, var(--color-tinta-900));
  --type-cover-violet: var(--paint-violet);
  --type-cover-magenta: var(--paint-magenta);
  --type-cover-indigo: var(--color-jeans-700);
  --type-cover-sienna: color-mix(in srgb, var(--paint-sienna) 70%, var(--color-tinta-900));

  /* The same paints as ink on paper */
  --stamp-ink-blue: var(--type-cover-blue);
  --stamp-ink-red: var(--type-cover-red);
  --stamp-ink-green: var(--type-cover-green);
  --stamp-ink-teal: var(--type-cover-teal);
  --stamp-ink-orange: var(--type-cover-orange);
  --stamp-ink-violet: var(--type-cover-violet);
  --stamp-ink-magenta: var(--type-cover-magenta);
  --stamp-ink-sienna: var(--type-cover-sienna);
  --stamp-ink-indigo: var(--type-cover-indigo);
}
.dark ${selector} {
  --stamp-ink-blue: var(--color-jeans-300);
  --stamp-ink-indigo: var(--color-jeans-300);
  --stamp-ink-red: color-mix(in srgb, var(--paint-red) 62%, var(--color-creme-50));
  --stamp-ink-green: var(--color-oliva-300);
  --stamp-ink-teal: color-mix(in srgb, var(--paint-teal) 46%, var(--color-creme-50));
  --stamp-ink-orange: color-mix(in srgb, var(--paint-orange) 68%, var(--color-creme-50));
  --stamp-ink-violet: color-mix(in srgb, var(--paint-violet) 50%, var(--color-creme-50));
  --stamp-ink-magenta: color-mix(in srgb, var(--paint-magenta) 46%, var(--color-creme-50));
  --stamp-ink-sienna: color-mix(in srgb, var(--paint-sienna) 68%, var(--color-creme-50));

  --color-text-primary: var(--color-creme-50);
  --color-text-secondary: color-mix(in srgb, var(--color-creme-100) 82%, var(--color-tinta-900));
  --color-text-muted: color-mix(in srgb, var(--color-creme-100) 68%, var(--color-tinta-900));
  --color-bg: var(--color-tinta-900);
  --color-surface: color-mix(in srgb, var(--color-jeans-700) 46%, var(--color-tinta-900));
  --color-surface-raised: color-mix(in srgb, var(--color-jeans-700) 72%, var(--color-tinta-900));
  --color-primary: var(--color-oliva-300);
  --color-primary-dark: color-mix(in srgb, var(--color-oliva-300) 70%, var(--color-creme-50));
  --color-primary-light: color-mix(in srgb, var(--color-ocre-400) 20%, var(--color-tinta-900));
  --color-on-accent: var(--color-tinta-950);
  --color-border: color-mix(in srgb, var(--color-creme-100) 18%, var(--color-tinta-900));
  --color-border-strong: color-mix(in srgb, var(--color-creme-100) 32%, var(--color-tinta-900));
  --color-highlight-bg: color-mix(in srgb, var(--color-ocre-400) 24%, var(--color-tinta-900));
  --color-vocab: var(--color-ocre-400);
  --color-vocab-bg: color-mix(in srgb, var(--color-ocre-400) 18%, var(--color-tinta-900));
  --color-warning-border: var(--color-ocre-700);
  --color-success: color-mix(in srgb, var(--color-oliva-300) 70%, var(--color-verde-400));
  --color-success-bg: color-mix(in srgb, var(--color-oliva-500) 34%, var(--color-tinta-900));
  --color-error: var(--color-vermelho-300);
  --color-error-bg: color-mix(in srgb, var(--paint-red) 30%, var(--color-tinta-900));
  --color-verb: var(--color-jeans-300);
  --color-verb-bg: color-mix(in srgb, var(--color-jeans-500) 45%, var(--color-tinta-900));
}
`;
}
