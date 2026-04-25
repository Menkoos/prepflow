"use client";

import { useAuthContext } from "@/providers/AuthProvider";
import { PRICING_PLANS } from "@/lib/stripe";
import type { UserPlan } from "@/types";

export function useSubscription() {
  const { profile } = useAuthContext();

  const plan = (profile?.plan || "free") as UserPlan;
  const planData = PRICING_PLANS.find((p) => p.id === plan);
  const isActive = profile?.subscriptionStatus === "active" || plan === "free";

  function canUse(feature: "analysesPerMonth" | "exercisesPerMonth" | "simulationsPerMonth", usage: number) {
    if (!planData) return false;
    const limit = planData.limits[feature];
    if (limit === -1) return true;
    return usage < limit;
  }

  const isPro = plan === "pro" || plan === "elite";
  const isElite = plan === "elite";

  return { plan, planData, isActive, isPro, isElite, canUse };
}
