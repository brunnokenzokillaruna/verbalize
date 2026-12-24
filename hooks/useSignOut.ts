import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { logOut } from '@/services/auth';
import { useAuthStore } from '@/store/authStore';

/** Signs the learner out and takes them back to the landing page. */
export function useSignOut() {
  const router = useRouter();
  const reset = useAuthStore((s) => s.reset);
  const [signingOut, setSigningOut] = useState(false);

  const signOut = useCallback(async () => {
    setSigningOut(true);
    try {
      await logOut();
      reset();
      router.replace('/');
    } catch (err) {
      console.error('[Auth] Error signing out:', err);
      setSigningOut(false);
    }
  }, [reset, router]);

  return { signOut, signingOut };
}
