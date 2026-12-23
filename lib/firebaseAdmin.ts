import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

/**
 * Server-only access to Firebase with a service account, for data no learner
 * may write (prepared lessons). Reads FIREBASE_SERVICE_ACCOUNT: the JSON key
 * from Firebase console → Project settings → Service accounts, as one line.
 * Never import this file from a client component.
 */
const APP_NAME = 'verbalize-admin';

function getAdminApp(): App | null {
  const existing = getApps().find((app) => app.name === APP_NAME);
  if (existing) return existing;

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) return null;
  try {
    return initializeApp({ credential: cert(JSON.parse(raw)) }, APP_NAME);
  } catch {
    // Never log the error itself: it can quote the key.
    console.error('[firebaseAdmin] FIREBASE_SERVICE_ACCOUNT is not a valid service account key');
    return null;
  }
}

/** Null when the service account is not configured. */
export function getAdminDb(): Firestore | null {
  const app = getAdminApp();
  return app ? getFirestore(app) : null;
}

/** True when the token belongs to a signed-in learner of this app. */
export async function isSignedIn(idToken: string): Promise<boolean> {
  const app = getAdminApp();
  if (!app || !idToken) return false;
  try {
    await getAuth(app).verifyIdToken(idToken);
    return true;
  } catch {
    return false;
  }
}
