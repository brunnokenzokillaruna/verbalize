/**
 * Moves the local dev account's lesson frontier to a percentage of each course,
 * so the earlier lessons show as completed on the dashboard.
 * Uses DEV_LOGIN_EMAIL / DEV_LOGIN_PASSWORD from .env.local (gitignored).
 * Run: npx tsx scripts/unlock-dev-progress.ts 50
 */
import fs from 'fs';
import path from 'path';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getFirestore, updateDoc } from 'firebase/firestore';
import { ENGLISH_LESSONS } from '../lib/curriculum/english';
import { FRENCH_LESSONS } from '../lib/curriculum/french';

function loadEnv(filePath: string): Record<string, string> {
  const env: Record<string, string> = {};
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 0) continue;
    let value = trimmed.slice(eq + 1).trim();
    if (/^(['"]).*\1$/.test(value)) value = value.slice(1, -1);
    env[trimmed.slice(0, eq).trim()] = value;
  }
  return env;
}

async function main() {
  const percent = Number(process.argv[2] ?? 50);
  if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
    throw new Error('Percentage must be between 0 and 100');
  }

  const env = loadEnv(path.resolve('.env.local'));
  const email = env.DEV_LOGIN_EMAIL;
  const password = env.DEV_LOGIN_PASSWORD;
  if (!email || !password) throw new Error('DEV_LOGIN_EMAIL / DEV_LOGIN_PASSWORD missing from .env.local');

  const app = initializeApp({
    apiKey: env.NEXT_PUBLIC_FIREBASE_API_KEY || env.FIREBASE_API_KEY,
    authDomain: env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || env.FIREBASE_AUTH_DOMAIN,
    projectId: env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || env.FIREBASE_PROJECT_ID,
    storageBucket: env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || env.FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || env.FIREBASE_MESSAGING_SENDER_ID,
    appId: env.NEXT_PUBLIC_FIREBASE_APP_ID || env.FIREBASE_APP_ID,
  });
  const { user } = await signInWithEmailAndPassword(getAuth(app), email, password);

  const frontier = (lessons: { id: string }[]) => {
    const idx = Math.min(lessons.length - 1, Math.floor((lessons.length * percent) / 100));
    return { idx, id: lessons[idx]!.id };
  };
  const fr = frontier(FRENCH_LESSONS);
  const en = frontier(ENGLISH_LESSONS);

  await updateDoc(doc(getFirestore(app), 'users', user.uid), {
    lessonProgress: { fr: fr.id, en: en.id },
    totalLessonsCompleted: fr.idx + en.idx,
  });

  console.log(`Francês: ${fr.idx} de ${FRENCH_LESSONS.length} lições concluídas (atual: ${fr.id})`);
  console.log(`Inglês: ${en.idx} de ${ENGLISH_LESSONS.length} lições concluídas (atual: ${en.id})`);
  process.exit(0);
}

main().catch((err) => {
  console.error((err as { code?: string }).code || (err as Error).message);
  process.exit(1);
});
