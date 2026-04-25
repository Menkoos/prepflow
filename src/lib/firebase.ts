import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let cached: { app: FirebaseApp; auth: Auth; db: Firestore } | null = null;

function init() {
  if (cached) return cached;
  // Pendant le prerender Next, les vars NEXT_PUBLIC_* peuvent être absentes —
  // on évite d'initialiser Firebase tant qu'aucun usage réel ne le demande.
  if (!firebaseConfig.apiKey) {
    throw new Error("Firebase non configuré (vérifie .env.local)");
  }
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  cached = { app, auth: getAuth(app), db: getFirestore(app) };
  return cached;
}

export const auth = new Proxy({} as Auth, {
  get(_t, prop) {
    const value = (init().auth as unknown as Record<string | symbol, unknown>)[prop];
    return typeof value === "function" ? (value as (...a: unknown[]) => unknown).bind(init().auth) : value;
  },
});

export const db = new Proxy({} as Firestore, {
  get(_t, prop) {
    const value = (init().db as unknown as Record<string | symbol, unknown>)[prop];
    return typeof value === "function" ? (value as (...a: unknown[]) => unknown).bind(init().db) : value;
  },
});
