import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/require-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth.error) return auth.error;

  const snap = await adminDb.collection("users").get();
  const users = snap.docs.map((d) => {
    const data = d.data();
    return {
      uid: d.id,
      email: data.email,
      displayName: data.displayName,
      plan: data.plan,
      subscriptionStatus: data.subscriptionStatus,
      examType: data.examType,
      createdAt: data.createdAt,
    };
  });

  // Tri par createdAt décroissant (les plus récents d'abord)
  users.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));

  return NextResponse.json({ users });
}
