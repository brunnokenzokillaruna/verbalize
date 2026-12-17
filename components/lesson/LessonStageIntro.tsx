import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

type LessonStageIntroProps = {
  Icon: LucideIcon;
  /** Small label above the title (what this step is). */
  eyebrow: string;
  title: string;
  /** One sentence telling the learner what to do on this screen. */
  instruction?: ReactNode;
  /** Optional control on the right (e.g. a counter or a button). */
  aside?: ReactNode;
};

/**
 * Opening of every lesson step: an emblem, what the step is, its title and
 * one plain sentence on what to do. Same shape on every step so learners
 * always find the instruction in the same place.
 */
export function LessonStageIntro({
  Icon,
  eyebrow,
  title,
  instruction,
  aside,
}: LessonStageIntroProps) {
  return (
    <div className="animate-slide-up flex items-start gap-3.5">
      <span
        className="text-on-accent mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-full"
        style={{
          background:
            'linear-gradient(160deg, var(--color-primary) 0%, var(--color-primary-dark) 100%)',
          boxShadow:
            '0 0 0 3px var(--color-bg), 0 0 0 4px color-mix(in srgb, var(--color-gold) 60%, transparent)',
        }}
        aria-hidden
      >
        <Icon size={20} strokeWidth={2.1} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-text-muted text-[11px] font-extrabold tracking-[0.16em] uppercase">
          {eyebrow}
        </p>
        <h1 className="font-display text-text-primary mt-0.5 text-[24px] leading-[1.1] font-bold tracking-tight sm:text-[28px]">
          {title}
        </h1>
        {instruction && (
          <p className="text-text-secondary mt-1.5 text-[14px] leading-snug sm:text-[15px]">
            {instruction}
          </p>
        )}
      </div>
      {aside && <div className="shrink-0 self-center">{aside}</div>}
    </div>
  );
}
