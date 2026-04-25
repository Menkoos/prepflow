import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, verifyToken } from "@/lib/firebase-admin";
import { askClaudeJSON } from "@/lib/anthropic";
import { canUseFeature } from "@/lib/stripe";
import type { Exercise, UserProfile, UserProgress } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const BodySchema = z.object({
  examType: z.string().min(3).max(120),
  topic: z.string().min(2).max(120),
  subject: z.string().min(2).max(120),
  count: z.number().int().min(1).max(10).default(5),
  difficulty: z.enum(["facile", "moyen", "difficile"]).default("moyen"),
});

export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const decoded = await verifyToken(token);
  if (!decoded) return NextResponse.json({ error: "Token invalide" }, { status: 401 });

  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Paramètres invalides", details: parsed.error.format() }, { status: 400 });
  }
  const { examType, topic, subject, count, difficulty } = parsed.data;

  const userSnap = await adminDb.collection("users").doc(decoded.uid).get();
  const profile = userSnap.data() as UserProfile | undefined;
  const plan = profile?.plan || "free";

  const progSnap = await adminDb.collection("userProgress").doc(decoded.uid).get();
  const progress = progSnap.data() as UserProgress | undefined;
  const usage = progress?.exercisesCompleted || 0;
  if (!canUseFeature(plan, "exercisesPerMonth", usage)) {
    return NextResponse.json(
      { error: "Limite d'exercices atteinte pour ton plan. Passe au Pro pour continuer." },
      { status: 402 }
    );
  }

  const prompt = `Génère ${count} exercices d'entraînement pour l'examen "${examType}", matière "${subject}", thème "${topic}", difficulté "${difficulty}".

Pour chaque exercice :
- type : "qcm" | "ouverte" | "calcul" | "vrai_faux"
- question : énoncé complet
- options : tableau de 4 propositions (UNIQUEMENT pour qcm)
- correctAnswer : la bonne réponse (pour qcm = texte exact d'une option ; pour vrai_faux = "vrai" ou "faux")
- explanation : explication pédagogique de la solution
- timeEstimate : temps estimé en minutes (number, 1 à 15)

Varie les types. Reste rigoureux et fidèle au programme officiel. Retourne UNIQUEMENT un tableau JSON.`;

  type AIExercise = Omit<Exercise, "id" | "topic" | "subject" | "examType" | "difficulty">;
  const generated = await askClaudeJSON<AIExercise[]>(prompt);

  const exercises: Exercise[] = generated.slice(0, count).map((e, i) => ({
    id: `ex_${Date.now()}_${i}`,
    topic,
    subject,
    examType,
    question: e.question,
    type: e.type,
    options: e.options,
    correctAnswer: String(e.correctAnswer || ""),
    explanation: e.explanation || "",
    difficulty,
    timeEstimate: typeof e.timeEstimate === "number" ? e.timeEstimate : 3,
  }));

  return NextResponse.json({ exercises });
}
