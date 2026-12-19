export function getPathOffset(index: number, isMobile = false): number {
  const amplitude = isMobile ? 55 : 85;
  const period = 8;
  return -Math.sin((index / period) * Math.PI * 2) * amplitude;
}

type NodeStyle = {
  backgroundColor: string;
  color: string;
  boxShadow: string;
  border?: string;
};

export function getLessonNodeColors(
  isCompleted: boolean,
  isCurrent: boolean,
  isMission: boolean,
): NodeStyle {
  const inactiveBg = 'var(--color-surface-raised)';
  const inactiveShadow = 'var(--color-border-strong)';
  const inactiveIcon = 'var(--color-text-muted)';

  const nodeColors: NodeStyle = isCompleted
    ? {
        backgroundColor: 'var(--color-success)',
        color: 'var(--color-on-accent)',
        boxShadow:
          'inset 0 -4px 0 color-mix(in srgb, var(--color-shadow) 15%, transparent), inset 0 4px 0 color-mix(in srgb, var(--color-light) 20%, transparent), 0 8px 0 var(--color-success)',
        border: '2px solid color-mix(in srgb, var(--color-light) 10%, transparent)',
      }
    : isCurrent
      ? {
          backgroundColor: 'var(--color-primary)',
          color: 'var(--color-on-accent)',
          boxShadow:
            'inset 0 -4px 0 color-mix(in srgb, var(--color-shadow) 15%, transparent), inset 0 5px 0 color-mix(in srgb, var(--color-light) 25%, transparent), 0 8px 0 var(--color-primary-dark), 0 8px 24px color-mix(in srgb, var(--color-primary) 40%, transparent)',
          border: '2px solid color-mix(in srgb, var(--color-light) 15%, transparent)',
        }
      : {
          backgroundColor: inactiveBg,
          color: inactiveIcon,
          boxShadow: `inset 0 -4px 0 color-mix(in srgb, var(--color-shadow) 10%, transparent), inset 0 4px 0 color-mix(in srgb, var(--color-light) 6%, transparent), 0 8px 0 ${inactiveShadow}`,
        };

  if (!isMission) return nodeColors;

  return {
    backgroundColor: isCompleted || isCurrent ? 'var(--color-vocab)' : inactiveBg,
    color: isCompleted || isCurrent ? 'var(--color-on-accent)' : inactiveIcon,
    boxShadow:
      isCompleted || isCurrent
        ? 'inset 0 -4px 0 color-mix(in srgb, var(--color-shadow) 15%, transparent), inset 0 5px 0 color-mix(in srgb, var(--color-light) 25%, transparent), 0 8px 0 var(--color-warning), 0 8px 24px color-mix(in srgb, var(--color-vocab) 35%, transparent)'
        : `inset 0 -4px 0 color-mix(in srgb, var(--color-shadow) 10%, transparent), inset 0 4px 0 color-mix(in srgb, var(--color-light) 6%, transparent), 0 8px 0 ${inactiveShadow}`,
    border: isCompleted || isCurrent ? '2px solid color-mix(in srgb, var(--color-light) 20%, transparent)' : undefined,
  };
}
