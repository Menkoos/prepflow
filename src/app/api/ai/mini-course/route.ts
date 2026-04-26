import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, verifyToken } from "@/lib/firebase-admin";
import { askClaudeJSON } from "@/lib/anthropic";
import type { MiniCourse, UserProfile } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const BodySchema = z.object({
  examType: z.string().min(3).max(120),
  subject: z.string().min(2).max(120),
  topic: z.string().min(2).max(120),
  level: z.enum(["facile", "moyen", "difficile"]).default("moyen"),
});

type GeneratedCourse = Omit<MiniCourse, "id" | "createdAt" | "createdBy" | "examType" | "subject" | "topic" | "level">;

export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const decoded = await verifyToken(token);
  if (!decoded) return NextResponse.json({ error: "Token invalide" }, { status: 401 });

  const userSnap = await adminDb.collection("users").doc(decoded.uid).get();
  const profile = userSnap.data() as UserProfile | undefined;
  if (profile?.plan !== "pro" && profile?.plan !== "elite") {
    return NextResponse.json(
      { error: "La génération de mini-cours est réservée aux abonnés Pro et Elite. La consultation reste libre sur /cours." },
      { status: 402 }
    );
  }

  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Paramètres invalides" }, { status: 400 });
  }
  const { examType, subject, topic, level } = parsed.data;

  // Cache : si un cours identique existe déjà, on le retourne sans regénérer
  const existing = await adminDb
    .collection("miniCourses")
    .where("examType", "==", examType)
    .where("subject", "==", subject)
    .where("topic", "==", topic)
    .where("level", "==", level)
    .limit(1)
    .get();
  if (!existing.empty) {
    const doc = existing.docs[0];
    return NextResponse.json({ course: { id: doc.id, ...doc.data() }, cached: true });
  }

  const prompt = `Génère un mini-cours synthétique pour l'examen "${examType}", matière "${subject}", thème "${topic}", niveau "${level}".

Structure JSON attendue (strict) :
{
  "intro": "Présentation du concept en 2-3 lignes max",
  "aRetenir": ["point clé 1", "point clé 2", ...] (4 à 7 items, courts),
  "formules": ["formule 1 avec contexte", ...] (2 à 6 items ; vide [] si la matière s'y prête mal),
  "methode": "Méthode étape par étape pour résoudre un exercice type. Numérote les étapes (1. 2. 3.).",
  "piegesClassiques": ["piège 1", ...] (3 à 5 items, courts),
  "exempleType": "Un exemple résolu complet avec la démarche."
}

Reste rigoureux, pédagogique, en français clair. Pas de blabla.`;

  const generated = await askClaudeJSON<GeneratedCourse>(prompt, undefined, { maxTokens: 3000 });

  const ref = adminDb.collection("miniCourses").doc();
  const course: MiniCourse = {
    id: ref.id,
    examType,
    subject,
    topic,
    level,
    intro: generated.intro || "",
    aRetenir: Array.isArray(generated.aRetenir) ? generated.aRetenir : [],
    formules: Array.isArray(generated.formules) ? generated.formules : [],
    methode: generated.methode || "",
    piegesClassiques: Array.isArray(generated.piegesClassiques) ? generated.piegesClassiques : [],
    exempleType: generated.exempleType || "",
    createdAt: new Date().toISOString(),
    createdBy: decoded.uid,
  };
  await ref.set(course);

  return NextResponse.json({ course, cached: false });
}
