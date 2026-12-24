import type { ReactNode } from 'react';

type PaintedDeskProps = {
  children: ReactNode;
  className?: string;
};

/** The blue tabletop the passport lies on, painted like the mascot. Leaves room for the phone dock. */
export function PaintedDesk({ children, className = '' }: PaintedDeskProps) {
  return (
    <div className={`painted-desk animate-fade-in ${className}`}>
      {children}
      <style dangerouslySetInnerHTML={{ __html: DESK_CSS }} />
    </div>
  );
}

const DESK_CSS = `
.painted-desk {
  display: flex; align-items: center; min-height: 100dvh; overflow: clip; padding: 8px 8px calc(88px + env(safe-area-inset-bottom, 0px));
  background: var(--color-jeans-500) url(/dashboard/mesa.webp) center / cover;
}
.dark .painted-desk {
  background-image: linear-gradient(color-mix(in srgb, var(--color-tinta-950) 74%, transparent) 0 0), url(/dashboard/mesa.webp);
}
@media (min-width: 768px) { .painted-desk { padding: 24px; } }
@media (max-width: 767px) { .painted-desk { align-items: flex-start; } }
`;
