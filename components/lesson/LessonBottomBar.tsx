import type { CSSProperties, ReactNode } from 'react';

type LessonBottomBarProps = {
  children: ReactNode;
  /** Content above the button (feedback, notices). Sits inside the bar. */
  top?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

/**
 * The lesson's action area: always pinned to the bottom of the screen, the same
 * width as the lesson column, so the next step is always in the same place.
 */
export function LessonBottomBar({ children, top, className = '', style }: LessonBottomBarProps) {
  return (
    <div
      className={`border-border fixed inset-x-0 bottom-0 z-30 border-t backdrop-blur-xl ${className}`}
      style={{ backgroundColor: 'color-mix(in srgb, var(--color-bg) 92%, transparent)', ...style }}
    >
      {top}
      <div
        className="mx-auto w-full max-w-lg px-4 pt-3 sm:px-6 md:max-w-2xl lg:max-w-4xl"
        style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
      >
        {children}
      </div>
    </div>
  );
}

/** Primary 3D button used in the bottom bar. */
export const LESSON_PRIMARY_BUTTON =
  'flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-base font-bold transition-all duration-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-offset-2 focus-visible:ring-primary sm:mx-auto sm:max-w-md';
