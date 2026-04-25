import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, verifyToken } from "@/lib/firebase-admin";
import { askClaudeJSON } from "@/lib/anthropic";
import type { Simulation, UserProfile } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const BodySchema = z.object({
  examType: z.string().min(3).max(120),
});

interface AnalysisResult {
  strongTopics: string[];
  weakTopics: string[];
  recommendations: string[];
  estimatedReadiness: number;
  summary: string;
}

export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const decoded = await verifyToken(token);
  if (!decoded) return NextResponse.json({ error: "Token invalide" }, { status: 401 });

  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Examen invalide" }, { status: 400 });
  const { examType } = parsed.data;

  const userSnap = await adminDb.collection("users").doc(decoded.uid).get();
  const profile = userSnap.data() as UserProfile | undefined;
  if (profile?.plan === "free") {
    return NextResponse.json(
      { error: "L'analyse IA personnalisée est réservée aux abonnés Pro et Elite." },
      { status: 402 }
    );
  }

  const simsSnap = await adminDb
    .collection("simulations")
    .where("userId", "==", decoded.uid)
    .where("status", "==", "termine")
    .orderBy("completedAt", "desc")
    .limit(10)
    .get();

  const sims = simsSnap.docs.map((d) => d.data() as Simulation);
  if (sims.length === 0) {
    return NextResponse.json(
      { error: "Aucune simulation à analyser. Passe au moins une simulation d'abord." },
      { status: 400 }
    );
  }

  const summary = sims.map((s) => {
    const wrong = s.answers.filter((a) => !a.isCorrect);
    const wrongTopics = wrong
      .map((a) => s.exercises.find((e) => e.id === a.exerciseId)?.topic)
      .filter(Boolean);
    return {
      score: s.score,
      total: s.totalQuestions,
      wrongTopics,
    };
  });

  const prompt = `Analyse les performances d'un étudiant qui prépare l'examen "${examType}".
Voici ses ${sims.length} dernières simulations :
${JSON.stringify(summary, null, 2)}

Identifie :
- strongTopics : 3 à 5 thèmes maîtrisés
- weakTopics : 3 à 5 thèmes à renforcer (ordre de priorité)
- recommendations : 3 à 5 conseils concrets et actionnables
- estimatedReadiness : 0 à 100 (estimation du niveau de préparation, en %)
- summary : 2 phrases résumant son état actuel

Retourne UNIQUEMENT un objet JSON.`;

  const result = await askClaudeJSON<AnalysisResult>(prompt);
  return NextResponse.json(result);
}
