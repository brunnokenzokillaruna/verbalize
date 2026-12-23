import type { LessonDefinition } from '@/types';
import { formatCheckpointRange } from './checkpointWindow';

function parseThemeMeta(theme: string): { number?: number; label: string } {
  const match = theme.match(/^Tema\s+(\d+):\s*(.+)$/i);
  if (match) {
    return { number: Number.parseInt(match[1]!, 10), label: match[2].trim() };
  }
  return { label: theme.trim() };
}

/** Popover copy for REVIEW nodes on the lesson path — avoids redundant range-only titles. */
export function getCheckpointPopoverCopy(lesson: LessonDefinition): {
  title: string;
  subtitle: string;
  startLabel: string;
} {
  const { label } = parseThemeMeta(lesson.theme);
  const range = formatCheckpointRange(lesson);

  const title = label || 'Revisão';
  const subtitle = `Mini desafios com os seus erros e pontos das ${range}`;

  return {
    title,
    subtitle,
    startLabel: 'Treinar meus erros',
  };
}
