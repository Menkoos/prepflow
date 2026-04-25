import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { stripe, PRICING_PLANS } from "@/lib/stripe";
import { adminDb, verifyToken } from "@/lib/firebase-admin";
import type { UserProfile } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BodySchema = z.object({
  planId: z.enum(["pro", "elite"]),
});

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const decoded = await verifyToken(token);
  if (!decoded) return NextResponse.json({ error: "Token invalide" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Plan invalide" }, { status: 400 });

  const plan = PRICING_PLANS.find((p) => p.id === parsed.data.planId);
  if (!plan?.stripePriceId) {
    return NextResponse.json({ error: "Plan non configuré" }, { status: 400 });
  }

  const userRef = adminDb.collection("users").doc(decoded.uid);
  const userSnap = await userRef.get();
  if (!userSnap.exists) return NextResponse.json({ error: "Profil introuvable" }, { status: 404 });
  const profile = userSnap.data() as UserProfile;

  let customerId = profile.stripeCustomerId;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: profile.email,
      name: profile.displayName,
      metadata: { firebaseUid: decoded.uid },
    });
    customerId = customer.id;
    await userRef.update({ stripeCustomerId: customerId });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: plan.stripePriceId, quantity: 1 }],
    success_url: `${appUrl}/dashboard?upgraded=true`,
    cancel_url: `${appUrl}/pricing`,
    allow_promotion_codes: true,
    metadata: { firebaseUid: decoded.uid, planId: plan.id },
    subscription_data: {
      metadata: { firebaseUid: decoded.uid, planId: plan.id },
    },
  });

  return NextResponse.json({ url: session.url });
}
