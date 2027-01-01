import { useEffect, useSyncExternalStore } from 'react';
import { updateUser } from '@/services/firestore';
import { useAuthStore } from '@/store/authStore';

/**
 * Shows "Gramática" in the menu for people reviewing the guide before it opens to everyone.
 * The choice is saved in the account, so it follows the person to the phone and the computer.
 * This key is the older choice, kept per browser: it is copied to the account once.
 */
const KEY = 'vz-grammar-preview';

function readBrowser(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

const noSubscription = () => () => {};

async function savePreview(uid: string, on: boolean) {
  const { profile, setProfile } = useAuthStore.getState();
  if (!profile || profile.grammarPreview === on) return;
  setProfile({ ...profile, grammarPreview: on });
  try {
    await updateUser(uid, { grammarPreview: on });
    // The account has the choice now, so another account in this browser must not inherit it.
    localStorage.removeItem(KEY);
  } catch (err) {
    console.error('[Grammar] Error saving the menu choice:', err);
  }
}

export function useGrammarPreview(): boolean {
  const saved = useAuthStore((s) => s.profile?.grammarPreview);
  const browser = useSyncExternalStore(noSubscription, readBrowser, () => false);
  return saved ?? browser;
}

/** Copies the older per-browser choice to an account that has none yet. */
export function useGrammarPreviewSync() {
  const uid = useAuthStore((s) => s.user?.uid);
  const missing = useAuthStore((s) => !!s.profile && s.profile.grammarPreview === undefined);
  useEffect(() => {
    // `?menu=nao` may have been saved in this same pass, and it wins.
    const undecided = useAuthStore.getState().profile?.grammarPreview === undefined;
    if (uid && missing && undecided && readBrowser()) void savePreview(uid, true);
  }, [uid, missing]);
}

/** `/grammar?menu=sim` turns the menu item on for this account, and `?menu=nao` turns it off. */
export function useGrammarPreviewParam() {
  const uid = useAuthStore((s) => s.user?.uid);
  const hasProfile = useAuthStore((s) => !!s.profile);
  useEffect(() => {
    const menu = new URLSearchParams(window.location.search).get('menu');
    if (uid && hasProfile && (menu === 'sim' || menu === 'nao')) void savePreview(uid, menu === 'sim');
  }, [uid, hasProfile]);
}
