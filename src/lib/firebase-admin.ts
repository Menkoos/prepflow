import { initializeApp, getApps, cert, App } from "firebase-admin/app";
import { getFirestore, Firestore } from "firebase-admin/firestore";
import { getAuth, Auth } from "firebase-admin/auth";

let cached: { app: App; db: Firestore; auth: Auth } | null = null;

function init() {
  if (cached) return cached;
  const existing = getApps()[0];
  const app =
    existing ||
    initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
        clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      }),
    });
  cached = { app, db: getFirestore(app), auth: getAuth(app) };
  return cached;
}

// Lazy proxies — l'initialisation n'a lieu qu'au premier accès, pas au build/import.
export const adminDb = new Proxy({} as Firestore, {
  get(_t, prop) {
    const value = (init().db as unknown as Record<string | symbol, unknown>)[prop];
    return typeof value === "function" ? (value as (...a: unknown[]) => unknown).bind(init().db) : value;
  },
});

export const adminAuth = new Proxy({} as Auth, {
  get(_t, prop) {
    const value = (init().auth as unknown as Record<string | symbol, unknown>)[prop];
    return typeof value === "function" ? (value as (...a: unknown[]) => unknown).bind(init().auth) : value;
  },
});

export async function verifyToken(token: string) {
  try {
    return await adminAuth.verifyIdToken(token);
  } catch {
    return null;
  }
}
