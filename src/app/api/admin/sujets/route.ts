import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/require-admin";
import { EXAM_TYPES } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SubjectSchema = z.object({
  examType: z.enum(EXAM_TYPES),
  year: z.number().int().min(1990).max(new Date().getFullYear() + 1),
  subject: z.string().min(2).max(150),
  topics: z.array(z.string().min(1).max(100)).min(1).max(15),
  difficulty: z.enum(["facile", "moyen", "difficile"]),
  source: z.string().min(2).max(200),
  statement: z.string().max(20000).optional(),
  correction: z.string().max(20000).optional(),
  pdfUrl: z.string().url().max(500).optional(),
});

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth.error) return auth.error;

  const snap = await adminDb.collection("examSubjects").get();
  const subjects = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  subjects.sort((a, b) => {
    const yearDiff = (b as { year?: number }).year! - (a as { year?: number }).year!;
    if (yearDiff !== 0) return yearDiff;
    return String((a as { examType?: string }).examType).localeCompare(String((b as { examType?: string }).examType));
  });

  return NextResponse.json({ subjects });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth.error) return auth.error;

  const parsed = SubjectSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Données invalides", details: parsed.error.format() }, { status: 400 });
  }

  const ref = adminDb.collection("examSubjects").doc();
  const data = {
    ...parsed.data,
    addedByAI: false,
    createdAt: new Date().toISOString(),
  };
  await ref.set(data);

  return NextResponse.json({ id: ref.id, ...data }, { status: 201 });
}
