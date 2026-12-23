'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';

interface LessonSlots {
  tuca: HTMLElement | null;
  action: HTMLElement | null;
}

const LessonSlotsContext = createContext<LessonSlots>({ tuca: null, action: null });

/** Where Tuca speaks and where the main button goes: both always in view, below the stage. */
export const useLessonSlots = () => useContext(LessonSlotsContext);

/** Fills the height of the stage, so pictures can give up space before anything has to scroll. */
export const STAGE = 'flex h-full flex-col gap-3.5 short:gap-2.5';

const COLUMN = 'mx-auto w-full max-w-lg px-4 sm:px-6 md:max-w-2xl lg:max-w-4xl';

/**
 * One screen, no page scroll: header, stage, Tuca and the button share the
 * height of the window. The stage only scrolls when the window is very short
 * or the learner uses large text.
 */
export function LessonFrame({
  header,
  extra,
  bleed = false,
  children,
}: {
  header?: ReactNode;
  /** Small button beside the main one. */
  extra?: ReactNode;
  /** The stage goes edge to edge (opening screen). */
  bleed?: boolean;
  children: ReactNode;
}) {
  const [tuca, setTuca] = useState<HTMLElement | null>(null);
  const [action, setAction] = useState<HTMLElement | null>(null);
  return (
    <LessonSlotsContext.Provider value={{ tuca, action }}>
      <div className="flex h-dvh flex-col">
        {header}
        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {bleed ? (
            children
          ) : (
            <div className={`vz-tactile short:pt-2.5 short:pb-2 h-full pt-4 pb-3 ${COLUMN}`}>
              {children}
            </div>
          )}
        </main>
        {/* The last message wins: feedback covers the instruction, which comes back when it goes. */}
        <div
          ref={setTuca}
          className={`short:pb-1.5 pb-2.5 empty:hidden [&>*:not(:last-child)]:hidden ${COLUMN}`}
        />
        <div
          className="border-border border-t backdrop-blur-xl"
          style={{ backgroundColor: 'color-mix(in srgb, var(--color-bg) 92%, transparent)' }}
        >
          <div
            className={`flex items-center gap-2.5 pt-2.5 ${COLUMN}`}
            style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
          >
            {extra}
            <div ref={setAction} className="min-w-0 flex-1" />
          </div>
        </div>
      </div>
    </LessonSlotsContext.Provider>
  );
}
