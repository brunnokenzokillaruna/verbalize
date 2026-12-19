'use client';

import { useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { SectionHeading } from '@/components/ui/SectionHeading';

type CollapsibleSectionProps = {
  title: string;
  /** Full description, shown under the title when the section is open. */
  description?: ReactNode;
  /** One short line shown on the closed row (phones), e.g. the current values. */
  summary: ReactNode;
  children: ReactNode;
  className?: string;
  /** Gap between heading and content. */
  gapClassName?: string;
};

/**
 * A secondary section that folds into one row on phones, so the page fits the
 * screen, and is always open from the md breakpoint up, where there is room.
 */
export function CollapsibleSection({
  title,
  description,
  summary,
  children,
  className = '',
  gapClassName = 'gap-3',
}: CollapsibleSectionProps) {
  const [open, setOpen] = useState(false);
  const headingId = useId();
  const contentId = useId();

  return (
    <section className={`flex flex-col ${gapClassName} ${className}`} aria-labelledby={headingId}>
      {/* Phones: the heading is a toggle row. */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={contentId}
        className="border-border bg-surface focus-visible:ring-primary flex w-full cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none active:translate-y-px md:hidden"
      >
        <span className="min-w-0 flex-1">
          <span className="font-display text-text-primary block text-[17px] leading-tight font-bold tracking-tight">
            {title}
          </span>
          <span
            className={`text-text-secondary mt-0.5 block text-[13px] leading-snug ${open ? '' : 'truncate'}`}
          >
            {open && description ? description : summary}
          </span>
        </span>
        <ChevronDown
          size={18}
          strokeWidth={2.5}
          aria-hidden="true"
          className={`text-text-muted shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {/* md and up: a normal heading, always open. */}
      <div className="hidden md:block">
        <SectionHeading title={title} description={description} />
      </div>

      {/* The phone toggle row names the section for screen readers there. */}
      <span id={headingId} className="sr-only">
        {title}
      </span>

      <div
        id={contentId}
        className={`flex flex-col ${gapClassName} ${open ? '' : 'max-md:hidden'}`}
      >
        {children}
      </div>
    </section>
  );
}
