import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe, getPlanByPriceId } from "@/lib/stripe";
import { adminDb } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";
import type { UserPlan } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const sig = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!sig || !webhookSecret) {
    return NextResponse.json({ error: "Signature manquante" }, { status: 400 });
  }

  const rawBody = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
  } catch (err) {
    return NextResponse.json(
      { error: `Webhook invalide: ${err instanceof Error ? err.message : "?"}` },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const uid = session.metadata?.firebaseUid;
        if (!uid || !session.subscription) break;
        const sub = await stripe.subscriptions.retrieve(session.subscription as string);
        await applySubscription(uid, sub);
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        const uid = sub.metadata?.firebaseUid || (await uidFromCustomer(sub.customer as string));
        if (uid) await applySubscription(uid, sub);
        break;
      }
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const uid = sub.metadata?.firebaseUid || (await uidFromCustomer(sub.customer as string));
        if (uid) {
          await adminDb.collection("users").doc(uid).update({
            plan: "free" as UserPlan,
            subscriptionStatus: "canceled",
            stripeSubscriptionId: FieldValue.delete(),
            updatedAt: new Date().toISOString(),
          });
        }
        break;
      }
    }
  } catch (err) {
    return NextResponse.json(
      { error: `Erreur traitement: ${err instanceof Error ? err.message : "?"}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ received: true });
}

async function applySubscription(uid: string, sub: Stripe.Subscription) {
  const priceId = sub.items.data[0]?.price.id;
  const plan = priceId ? getPlanByPriceId(priceId) : undefined;
  await adminDb.collection("users").doc(uid).update({
    plan: (plan?.id || "free") as UserPlan,
    stripeSubscriptionId: sub.id,
    subscriptionStatus: sub.status,
    updatedAt: new Date().toISOString(),
  });
}

async function uidFromCustomer(customerId: string): Promise<string | null> {
  const snap = await adminDb
    .collection("users")
    .where("stripeCustomerId", "==", customerId)
    .limit(1)
    .get();
  return snap.empty ? null : snap.docs[0].id;
}
