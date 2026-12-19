import type { ReactNode } from 'react';

type SectionHeadingProps = {
  title: string;
  description?: ReactNode;
  /** Optional control on the right (a chip, a count…). */
  aside?: ReactNode;
  id?: string;
};

/**
 * Section title for passport pages: serif heading (level 2) with an optional
 * one-line description. Small uppercase labels stay for field labels only.
 */
export function SectionHeading({ title, description, aside, id }: SectionHeadingProps) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div className="min-w-0">
        <h2 id={id} className="font-display text-[19px] sm:text-xl font-bold leading-tight tracking-tight text-text-primary">
          {title}
        </h2>
        {description && <p className="mt-1 text-[13px] leading-snug text-text-secondary">{description}</p>}
      </div>
      {aside && <div className="shrink-0">{aside}</div>}
    </div>
  );
}
