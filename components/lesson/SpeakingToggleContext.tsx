'use client';

import { createContext, useContext } from 'react';

/**
 * Lets speaking exercises offer the "não posso falar agora" button without
 * threading a prop through every exercise. No provider → no button.
 */
export const SpeakingToggleContext = createContext<(() => void) | null>(null);

export function useDisableSpeaking(): (() => void) | null {
  return useContext(SpeakingToggleContext);
}
