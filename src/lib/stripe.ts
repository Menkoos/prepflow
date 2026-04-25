import Stripe from "stripe";
import type { PricingPlan } from "@/types";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-04-10",
});

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "free",
    name: "Gratuit",
    price: 0,
    stripePriceId: "",
    features: [
      "3 analyses de sujets / mois",
      "10 exercices / mois",
      "Accès aux statistiques de base",
      "1 concours suivi",
    ],
    limits: {
      analysesPerMonth: 3,
      exercisesPerMonth: 10,
      simulationsPerMonth: 0,
    },
  },
  {
    id: "pro",
    name: "Pro",
    price: 9.99,
    stripePriceId: process.env.STRIPE_PRICE_PRO_MONTHLY || "",
    popular: true,
    features: [
      "Analyses illimitées",
      "Exercices illimités",
      "5 simulations d'examen / mois",
      "Plan de révision 7 et 30 jours",
      "3 concours suivis simultanément",
      "Statistiques avancées",
    ],
    limits: {
      analysesPerMonth: -1,
      exercisesPerMonth: -1,
      simulationsPerMonth: 5,
    },
  },
  {
    id: "elite",
    name: "Elite",
    price: 19.99,
    stripePriceId: process.env.STRIPE_PRICE_ELITE_MONTHLY || "",
    features: [
      "Tout Pro inclus",
      "Simulations illimitées",
      "Coach IA personnalisé",
      "Concours illimités",
      "Accès prioritaire aux nouvelles fonctionnalités",
      "Support prioritaire",
    ],
    limits: {
      analysesPerMonth: -1,
      exercisesPerMonth: -1,
      simulationsPerMonth: -1,
    },
  },
];

export function getPlanByPriceId(priceId: string): PricingPlan | undefined {
  return PRICING_PLANS.find((p) => p.stripePriceId === priceId);
}

export function canUseFeature(
  plan: string,
  feature: keyof PricingPlan["limits"],
  currentUsage: number
): boolean {
  const planData = PRICING_PLANS.find((p) => p.id === plan);
  if (!planData) return false;
  const limit = planData.limits[feature];
  if (limit === -1) return true;
  return currentUsage < limit;
}
