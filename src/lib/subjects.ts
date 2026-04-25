import { adminDb } from "./firebase-admin";
import { SEED_SUBJECTS } from "./seed-data";
import type { ExamSubject } from "@/types";

const SEED_FALLBACK: ExamSubject[] = SEED_SUBJECTS.map((s, i) => ({
  ...s,
  id: `seed-${i}`,
  createdAt: new Date(2024, 0, 1).toISOString(),
}));

/**
 * Renvoie tous les sujets disponibles. Tente Firestore en premier, retombe sur
 * les seeds locaux si Firebase Admin n'est pas configuré (dev sans .env.local).
 */
export async function getAllSubjects(): Promise<ExamSubject[]> {
  try {
    const snap = await adminDb.collection("examSubjects").get();
    if (snap.empty) return SEED_FALLBACK;
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as ExamSubject));
  } catch {
    return SEED_FALLBACK;
  }
}

export async function getSubject(id: string): Promise<ExamSubject | null> {
  if (id.startsWith("seed-")) {
    return SEED_FALLBACK.find((s) => s.id === id) || null;
  }
  try {
    const doc = await adminDb.collection("examSubjects").doc(id).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() } as ExamSubject;
  } catch {
    return null;
  }
}
