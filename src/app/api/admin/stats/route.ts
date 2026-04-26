import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdmin } from "@/lib/require-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (auth.error) return auth.error;

  const [usersSnap, subjectsSnap, simsSnap, plansSnap] = await Promise.all([
    adminDb.collection("users").get(),
    adminDb.collection("examSubjects").get(),
    adminDb.collection("simulations").get(),
    adminDb.collection("revisionPlans").get(),
  ]);

  const planCount = { free: 0, pro: 0, elite: 0 };
  let withExam = 0;
  for (const doc of usersSnap.docs) {
    const d = doc.data();
    const plan = (d.plan || "free") as keyof typeof planCount;
    if (plan in planCount) planCount[plan]++;
    if (d.examType) withExam++;
  }

  let withCorrection = 0;
  let aiAdded = 0;
  for (const doc of subjectsSnap.docs) {
    const d = doc.data();
    if (d.statement && d.correction) withCorrection++;
    if (d.addedByAI) aiAdded++;
  }

  const mrr = planCount.pro * 9.99 + planCount.elite * 19.99;

  return NextResponse.json({
    users: {
      total: usersSnap.size,
      withExamType: withExam,
      byPlan: planCount,
    },
    subjects: {
      total: subjectsSnap.size,
      withCorrection,
      aiAdded,
    },
    activity: {
      simulations: simsSnap.size,
      revisionPlans: plansSnap.size,
    },
    revenue: {
      mrr: Math.round(mrr * 100) / 100,
      arr: Math.round(mrr * 12 * 100) / 100,
    },
  });
}
