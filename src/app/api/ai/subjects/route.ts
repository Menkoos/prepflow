import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, verifyToken } from "@/lib/firebase-admin";
import { askClaudeJSON } from "@/lib/anthropic";
import { EXAM_TYPES } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const BodySchema = z.object({
  examType: z.enum(EXAM_TYPES),
});

interface AISubject {
  year: number;
  subject: string;
  topics: string[];
  difficulty: "facile" | "moyen" | "difficile";
  source: string;
}

export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const decoded = await verifyToken(token);
  if (!decoded) return NextResponse.json({ error: "Token invalide" }, { status: 401 });

  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Examen invalide" }, { status: 400 });
  const { examType } = parsed.data;

  const existingSnap = await adminDb
    .collection("examSubjects")
    .where("examType", "==", examType)
    .get();
  const existingKeys = new Set(
    existingSnap.docs.map((d) => {
      const data = d.data();
      return `${data.year}::${data.subject}`;
    })
  );

  const prompt = `Pour l'examen "${examType}", liste les sujets tombés lors des 10 dernières années (2015 à 2024).
Pour chaque année, donne 1 à 3 sujets représentatifs avec :
- year : année (number)
- subject : matière/épreuve concernée
- topics : 2 à 4 thèmes/notions du sujet (array de strings courts)
- difficulty : "facile" | "moyen" | "difficile"
- source : courte référence (ex: "Sujet officiel 2023")

Retourne un tableau JSON [{...}, ...]. Reste factuel, base-toi sur ta connaissance des programmes officiels français.`;

  const aiSubjects = await askClaudeJSON<AISubject[]>(prompt, undefined, { maxTokens: 4096 });

  const batch = adminDb.batch();
  let added = 0;
  for (const s of aiSubjects) {
    if (!s.year || !s.subject || !Array.isArray(s.topics)) continue;
    const key = `${s.year}::${s.subject}`;
    if (existingKeys.has(key)) continue;
    const ref = adminDb.collection("examSubjects").doc();
    batch.set(ref, {
      examType,
      year: s.year,
      subject: s.subject,
      topics: s.topics,
      difficulty: s.difficulty || "moyen",
      source: s.source || "Synthèse IA",
      addedByAI: true,
      createdAt: new Date().toISOString(),
    });
    added++;
  }
  if (added > 0) await batch.commit();

  return NextResponse.json({ added, total: existingSnap.size + added });
}
