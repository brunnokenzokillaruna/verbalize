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
      className={`lesson-bar border-border fixed inset-x-0 bottom-0 z-30 border-t backdrop-blur-xl ${className}`}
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

/** Paint of the main button when it can be pressed: the ochre of the dashboard. */
export const LESSON_CTA_PAINT =
  'cursor-pointer bg-ocre-400 text-tinta-900 shadow-[0_4px_0_var(--color-ocre-700)] hover:bg-[color-mix(in_srgb,var(--color-ocre-400),var(--color-light)_18%)] active:translate-y-[4px] active:shadow-none';

/** Primary 3D button used in the bottom bar. */
export const LESSON_PRIMARY_BUTTON =
  'flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-4 text-[17px] font-bold transition-[translate,transform,box-shadow,background-color] duration-150 ease-out focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-offset-2 focus-visible:ring-primary sm:mx-auto sm:max-w-md';
