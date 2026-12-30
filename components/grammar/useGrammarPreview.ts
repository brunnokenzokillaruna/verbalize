import { useSyncExternalStore } from 'react';

/** Shows "Gramática" in the menu of this browser, for people reviewing the guide before it opens to everyone. */
const KEY = 'vz-grammar-preview';
const CHANGED = 'vz-grammar-preview-changed';

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener('storage', onChange);
  };
}

export function useGrammarPreview(): boolean {
  return useSyncExternalStore(subscribe, read, () => false);
}

/** `/grammar?menu=sim` turns the menu item on in this browser, and `?menu=nao` turns it off. */
export function applyGrammarPreviewParam(search: string) {
  const menu = new URLSearchParams(search).get('menu');
  if (menu !== 'sim' && menu !== 'nao') return;
  try {
    if (menu === 'sim') localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    return;
  }
  window.dispatchEvent(new Event(CHANGED));
}
