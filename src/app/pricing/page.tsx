"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Brain, Check, Crown, Sparkles, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import { useAuthContext } from "@/providers/AuthProvider";
import { PRICING_PLANS } from "@/lib/stripe";
import { formatPrice, cn } from "@/lib/utils";
import type { PricingPlan } from "@/types";

export default function PricingPage() {
  const { user, profile, loading } = useAuthContext();
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  async function handleSubscribe(plan: PricingPlan) {
    if (!user) {
      router.push("/signup?next=/pricing");
      return;
    }
    if (plan.id === "free") {
      router.push("/dashboard");
      return;
    }
    setBusy(plan.id);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ planId: plan.id }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "Erreur");
      window.location.href = data.url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur de paiement");
      setBusy(null);
    }
  }

  async function handlePortal() {
    if (!user) return;
    setBusy("portal");
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/stripe/portal", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "Erreur");
      window.location.href = data.url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
      setBusy(null);
    }
  }

  const currentPlan = profile?.plan || "free";

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <header className="px-6 py-4 flex items-center justify-between max-w-6xl mx-auto">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg text-gray-900">PrepGenius</span>
        </Link>
        <Link href={user ? "/dashboard" : "/"} className="text-sm text-gray-600 flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> {user ? "Tableau de bord" : "Accueil"}
        </Link>
      </header>

      <section className="max-w-5xl mx-auto px-4 pt-12 pb-20">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-full text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" /> Tarifs simples et transparents
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-4">
            Choisis le plan qui te correspond
          </h1>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">
            Commence gratuitement, passe au Pro quand tu veux. Annulable à tout moment.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {PRICING_PLANS.map((plan) => {
            const isCurrent = currentPlan === plan.id;
            const isBusy = busy === plan.id;
            return (
              <div
                key={plan.id}
                className={cn(
                  "rounded-3xl bg-white p-8 border-2 transition-all relative",
                  plan.popular
                    ? "border-indigo-500 shadow-xl shadow-indigo-100 scale-[1.02]"
                    : "border-gray-100 hover:border-gray-200"
                )}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                    LE PLUS POPULAIRE
                  </div>
                )}

                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    {plan.id === "elite" && <Crown className="w-4 h-4 text-yellow-500" />}
                    <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className={cn("text-4xl font-extrabold", plan.popular ? "gradient-text" : "text-gray-900")}>
                      {formatPrice(plan.price)}
                    </span>
                    {plan.price > 0 && <span className="text-sm text-gray-400">/mois</span>}
                  </div>
                </div>

                <button
                  disabled={loading || isBusy || isCurrent}
                  onClick={() => handleSubscribe(plan)}
                  className={cn(
                    "w-full py-3 rounded-xl font-semibold transition mb-6 text-sm",
                    isCurrent
                      ? "bg-gray-100 text-gray-500 cursor-default"
                      : plan.popular
                      ? "gradient-bg text-white hover:opacity-90"
                      : "bg-gray-900 text-white hover:bg-gray-800",
                    isBusy && "opacity-60"
                  )}
                >
                  {isCurrent
                    ? "Ton plan actuel"
                    : isBusy
                    ? "Redirection..."
                    : plan.id === "free"
                    ? "Commencer gratuitement"
                    : `Passer ${plan.name}`}
                </button>

                <ul className="space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
                      <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {user && currentPlan !== "free" && (
          <div className="text-center mt-10">
            <button
              onClick={handlePortal}
              disabled={busy === "portal"}
              className="text-indigo-600 font-semibold text-sm hover:underline"
            >
              {busy === "portal" ? "Chargement..." : "Gérer mon abonnement →"}
            </button>
          </div>
        )}

        <div className="text-center mt-12 text-sm text-gray-400 max-w-xl mx-auto">
          Paiement sécurisé via Stripe · Annulation à tout moment depuis ton espace · Pas de frais cachés
        </div>
      </section>
    </div>
  );
}
