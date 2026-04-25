import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, verifyToken } from "@/lib/firebase-admin";
import { askClaudeJSON } from "@/lib/anthropic";
import type { RevisionTask, UserProfile } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const BodySchema = z.object({
  examType: z.string().min(3).max(120),
  duration: z.union([z.literal(7), z.literal(30)]),
  examDate: z.string().optional(),
  weakTopics: z.array(z.string()).max(20).optional(),
});

interface AITask {
  dayOffset: number;
  topic: string;
  tasks: string[];
  durationMinutes: number;
  priority: "haute" | "normale" | "basse";
}

export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const decoded = await verifyToken(token);
  if (!decoded) return NextResponse.json({ error: "Token invalide" }, { status: 401 });

  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Paramètres invalides" }, { status: 400 });
  }
  const { examType, duration, examDate, weakTopics } = parsed.data;

  const userSnap = await adminDb.collection("users").doc(decoded.uid).get();
  const profile = userSnap.data() as UserProfile | undefined;
  if (profile?.plan === "free") {
    return NextResponse.json(
      { error: "Le plan de révision IA est réservé aux abonnés Pro et Elite." },
      { status: 402 }
    );
  }

  const prompt = `Génère un plan de révision sur ${duration} jours pour l'examen "${examType}".
${examDate ? `Date de l'examen : ${examDate}.` : ""}
${weakTopics?.length ? `Thèmes à renforcer en priorité : ${weakTopics.join(", ")}.` : ""}

Pour chaque jour (de 1 à ${duration}), retourne :
- dayOffset : numéro du jour (1 à ${duration})
- topic : thème principal de la journée
- tasks : 3 à 5 tâches concrètes (lecture cours, exercices, flashcards, etc.)
- durationMinutes : durée totale estimée (60 à 240)
- priority : "haute" | "normale" | "basse"

Équilibre les matières, prévois des révisions/synthèses, et inclus une simulation d'examen vers la fin. Retourne UNIQUEMENT un tableau JSON.`;

  const aiTasks = await askClaudeJSON<AITask[]>(prompt, undefined, { maxTokens: 6000 });

  const startDate = new Date();
  const tasks: RevisionTask[] = aiTasks.slice(0, duration).map((t, i) => {
    const date = new Date(startDate);
    date.setDate(date.getDate() + (typeof t.dayOffset === "number" ? t.dayOffset - 1 : i));
    return {
      id: `task_${Date.now()}_${i}`,
      date: date.toISOString().slice(0, 10),
      topic: t.topic,
      tasks: Array.isArray(t.tasks) ? t.tasks : [],
      durationMinutes: typeof t.durationMinutes === "number" ? t.durationMinutes : 90,
      completed: false,
      priority: t.priority || "normale",
    };
  });

  const planRef = adminDb.collection("revisionPlans").doc();
  const plan = {
    id: planRef.id,
    userId: decoded.uid,
    examType,
    duration,
    startDate: startDate.toISOString().slice(0, 10),
    examDate,
    tasks,
    createdAt: new Date().toISOString(),
  };
  await planRef.set(plan);

  return NextResponse.json({ plan });
}
