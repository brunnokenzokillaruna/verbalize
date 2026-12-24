export type ReviewThemeId = 'flashcard' | 'context' | 'visual';

export type ReviewTheme = {
  id: ReviewThemeId;
  label: string;
  /** Colour of the choices in this kind of review. */
  accent: string;
  resultsTitle: string;
};

export const REVIEW_THEMES: Record<ReviewThemeId, ReviewTheme> = {
  flashcard: {
    id: 'flashcard',
    label: 'Cartões',
    accent: 'var(--color-primary)',
    resultsTitle: 'Cartões concluídos',
  },
  context: {
    id: 'context',
    label: 'Em frases',
    accent: 'var(--color-verb)',
    resultsTitle: 'Frases concluídas',
  },
  visual: {
    id: 'visual',
    label: 'Com imagens',
    accent: 'var(--color-warning)',
    resultsTitle: 'Imagens concluídas',
  },
};

export const EXERCISE_TYPE_LABELS: Record<
  'context-choice' | 'reverse-translation' | 'word-bank-translation',
  { label: string; hint: string }
> = {
  'context-choice': {
    label: 'Escolha certa',
    hint: 'Qual palavra completa a frase?',
  },
  'reverse-translation': {
    label: 'Traduza',
    hint: 'Como se diz em português?',
  },
  'word-bank-translation': {
    label: 'Monte a frase',
    hint: 'Arraste as palavras na ordem certa',
  },
};
