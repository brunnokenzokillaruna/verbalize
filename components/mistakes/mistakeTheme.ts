export const MISTAKE_REVIEW_TOTAL = 5;
export const MISTAKE_REVIEW_MIN = 3;

export const MISTAKE_THEME = {
  label: 'Revisão de erros',
  tagline: 'Gramática em foco · 5 exercícios',
  accent: 'var(--color-error)',
  accentDark: 'color-mix(in srgb, var(--color-error) 72%, var(--color-shadow))',
  accentLight: 'var(--color-error-bg)',
  ambient:
    'radial-gradient(ellipse 120% 80% at 50% -20%, color-mix(in srgb, var(--color-error) 10%, transparent) 0%, transparent 55%)',
} as const;
