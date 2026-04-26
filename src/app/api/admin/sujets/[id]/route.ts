import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/require-admin";
import { EXAM_TYPES } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UpdateSchema = z.object({
  examType: z.enum(EXAM_TYPES).optional(),
  year: z.number().int().min(1990).max(new Date().getFullYear() + 1).optional(),
  subject: z.string().min(2).max(150).optional(),
  topics: z.array(z.string().min(1).max(100)).min(1).max(15).optional(),
  difficulty: z.enum(["facile", "moyen", "difficile"]).optional(),
  source: z.string().min(2).max(200).optional(),
  statement: z.string().max(20000).optional(),
  correction: z.string().max(20000).optional(),
  pdfUrl: z.string().url().max(500).optional().or(z.literal("")),
});

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(req);
  if (auth.error) return auth.error;

  const doc = await adminDb.collection("examSubjects").doc(params.id).get();
  if (!doc.exists) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  return NextResponse.json({ id: doc.id, ...doc.data() });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(req);
  if (auth.error) return auth.error;

  const parsed = UpdateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Données invalides", details: parsed.error.format() }, { status: 400 });
  }

  const ref = adminDb.collection("examSubjects").doc(params.id);
  const snap = await ref.get();
  if (!snap.exists) return NextResponse.json({ error: "Introuvable" }, { status: 404 });

  await ref.update({ ...parsed.data, updatedAt: new Date().toISOString() });
  const updated = await ref.get();
  return NextResponse.json({ id: updated.id, ...updated.data() });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(req);
  if (auth.error) return auth.error;

  await adminDb.collection("examSubjects").doc(params.id).delete();
  return NextResponse.json({ deleted: true });
}
