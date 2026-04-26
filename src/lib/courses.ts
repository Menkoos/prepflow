import { adminDb } from "./firebase-admin";
import type { MiniCourse } from "@/types";

export async function getAllCourses(): Promise<MiniCourse[]> {
  try {
    const snap = await adminDb.collection("miniCourses").get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as MiniCourse));
  } catch {
    return [];
  }
}

export async function getCourse(id: string): Promise<MiniCourse | null> {
  try {
    const doc = await adminDb.collection("miniCourses").doc(id).get();
    if (!doc.exists) return null;
    return { id: doc.id, ...doc.data() } as MiniCourse;
  } catch {
    return null;
  }
}
