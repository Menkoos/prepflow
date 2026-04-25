import Link from "next/link";
import {
  Brain,
  BarChart3,
  BookOpen,
  Clock,
  CheckCircle,
  Star,
  Zap,
  Target,
  ArrowRight,
  Users,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import { EXAM_TYPES } from "@/types";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* NAVBAR */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-gray-900">PrepGenius</span>
          </Link>
          <div className="hidden md:flex items-center gap-6 text-sm text-gray-600">
            <Link href="#features" className="hover:text-indigo-600 transition">Fonctionnalités</Link>
            <Link href="/sujets" className="hover:text-indigo-600 transition">Sujets & corrigés</Link>
            <Link href="/demo" className="hover:text-indigo-600 transition">Démo</Link>
            <Link href="/pricing" className="hover:text-indigo-600 transition">Tarifs</Link>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-gray-700 hover:text-indigo-600 transition"
            >
              Connexion
            </Link>
            <Link
              href="/signup"
              className="text-sm font-semibold px-4 py-2 rounded-xl gradient-bg text-white hover:opacity-90 transition"
            >
              Commencer gratuitement
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="pt-32 pb-20 px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            Propulsé par Claude AI (Anthropic)
          </div>
          <h1 className="text-5xl sm:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
            L'IA qui{" "}
            <span className="gradient-text">prédit les sujets</span>
            <br />
            de tes concours
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8 leading-relaxed">
            PrepGenius analyse <strong>10 ans de sujets passés</strong>, identifie les thèmes les plus
            probables et génère des exercices personnalisés — pour que tu révises{" "}
            <strong>intelligemment, pas plus longtemps.</strong>
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
            <Link
              href="/signup"
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl gradient-bg text-white font-semibold text-lg hover:opacity-90 transition shadow-lg shadow-indigo-200"
            >
              Commencer gratuitement
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/demo"
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl border-2 border-gray-200 text-gray-700 font-semibold text-lg hover:border-indigo-300 transition"
            >
              Voir une démo
            </Link>
          </div>
          <p className="text-sm text-gray-400">Gratuit pour commencer · Sans carte bancaire</p>
        </div>

        {/* Stats bar */}
        <div className="max-w-3xl mx-auto mt-16 grid grid-cols-3 gap-8">
          {[
            { value: "10 ans", label: "de sujets analysés" },
            { value: "+87%", label: "de réussite en moyenne" },
            { value: "2 400+", label: "étudiants inscrits" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl font-extrabold gradient-text">{stat.value}</div>
              <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CONCOURS SUPPORTÉS */}
      <section className="py-10 bg-gray-50 border-y border-gray-100">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-center text-sm font-medium text-gray-500 mb-6">
            CONCOURS ET EXAMENS SUPPORTÉS
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {EXAM_TYPES.slice(0, 12).map((exam) => (
              <span
                key={exam}
                className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs font-medium text-gray-700"
              >
                {exam.split(" - ")[0].trim()}
              </span>
            ))}
            <span className="px-3 py-1.5 bg-indigo-50 border border-indigo-200 rounded-full text-xs font-medium text-indigo-700">
              + {EXAM_TYPES.length - 12} autres
            </span>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-4xl font-extrabold text-center text-gray-900 mb-4">
            Comment ça marche ?
          </h2>
          <p className="text-center text-gray-500 mb-16 text-lg">
            3 étapes pour réviser intelligemment
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                icon: Target,
                title: "Choisis ton concours",
                desc: "Sélectionne l'examen que tu prépares. PrepGenius charge automatiquement l'historique des sujets passés via l'IA.",
                color: "bg-indigo-50 text-indigo-600",
              },
              {
                step: "02",
                icon: Brain,
                title: "L'IA analyse les tendances",
                desc: "Notre algorithme calcule la probabilité d'apparition de chaque thème en croisant fréquence, récence et tendances.",
                color: "bg-purple-50 text-purple-600",
              },
              {
                step: "03",
                icon: BookOpen,
                title: "Tu t'entraînes sur le bon",
                desc: "Exerce-toi sur les thèmes les plus probables avec des exercices générés par l'IA adaptés à ton niveau.",
                color: "bg-pink-50 text-pink-600",
              },
            ].map((item) => (
              <div key={item.step} className="relative">
                <div className="text-6xl font-black text-gray-50 absolute -top-4 left-0 select-none">
                  {item.step}
                </div>
                <div className="relative card">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${item.color}`}>
                    <item.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-lg text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-24 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-4xl font-extrabold text-center text-gray-900 mb-4">
            Tout ce qu'il te faut pour réussir
          </h2>
          <p className="text-center text-gray-500 mb-16 text-lg">
            Une plateforme complète, pensée pour les étudiants
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="card hover:shadow-md transition-shadow">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-4xl font-extrabold text-center text-gray-900 mb-4">
            Ils ont réussi avec PrepGenius
          </h2>
          <p className="text-center text-gray-500 mb-16">
            <strong>Avertissement :</strong> PrepGenius estime les probabilités — il ne prédit pas les sujets exacts.
          </p>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="card">
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 text-sm leading-relaxed mb-4">&ldquo;{t.quote}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-white text-xs font-bold">
                    {t.name[0]}
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-gray-900">{t.name}</div>
                    <div className="text-xs text-gray-400">{t.exam}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING PREVIEW */}
      <section className="py-24 px-4 bg-gray-50">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-extrabold text-gray-900 mb-4">
            Tarifs simples et transparents
          </h2>
          <p className="text-gray-500 mb-8 text-lg">
            Commence gratuitement, passe au Pro quand tu veux.
          </p>
          <div className="grid sm:grid-cols-3 gap-4 mb-8">
            {[
              { name: "Gratuit", price: "0€", highlight: false },
              { name: "Pro", price: "9.99€/mois", highlight: true },
              { name: "Elite", price: "19.99€/mois", highlight: false },
            ].map((p) => (
              <div
                key={p.name}
                className={`rounded-2xl p-6 border-2 transition ${
                  p.highlight
                    ? "border-indigo-500 bg-indigo-50"
                    : "border-gray-200 bg-white"
                }`}
              >
                <div className="font-bold text-lg text-gray-900">{p.name}</div>
                <div className={`text-2xl font-extrabold mt-1 ${p.highlight ? "gradient-text" : "text-gray-900"}`}>
                  {p.price}
                </div>
              </div>
            ))}
          </div>
          <Link
            href="/pricing"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl border-2 border-indigo-500 text-indigo-600 font-semibold hover:bg-indigo-50 transition"
          >
            Voir tous les détails
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="gradient-bg rounded-3xl p-12 text-white">
            <Zap className="w-12 h-12 mx-auto mb-4 opacity-80" />
            <h2 className="text-4xl font-extrabold mb-4">
              Commence à réviser intelligemment
            </h2>
            <p className="text-indigo-100 text-lg mb-8">
              Rejoins 2 400+ étudiants qui optimisent leurs révisions avec l'IA.
              Gratuit, sans carte bancaire.
            </p>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-white text-indigo-600 font-bold text-lg hover:bg-gray-50 transition shadow-lg"
            >
              Créer mon compte gratuit
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-gray-100 py-12 px-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg gradient-bg flex items-center justify-center">
              <Brain className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900">PrepGenius</span>
          </div>
          <p className="text-sm text-gray-400 text-center">
            PrepGenius estime des probabilités basées sur l'historique des sujets. Il ne garantit pas les sujets réels des examens.
          </p>
          <div className="flex gap-4 text-sm text-gray-500">
            <Link href="/sujets" className="hover:text-indigo-600 transition">Sujets</Link>
            <Link href="/pricing" className="hover:text-indigo-600 transition">Tarifs</Link>
            <Link href="/login" className="hover:text-indigo-600 transition">Connexion</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

const FEATURES = [
  {
    icon: Brain,
    title: "Analyse IA des tendances",
    desc: "L'IA calcule la probabilité de chaque thème basée sur 10 ans d'historique.",
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    icon: BookOpen,
    title: "Exercices générés par IA",
    desc: "Des exercices sur mesure, générés en temps réel selon tes besoins.",
    color: "bg-purple-50 text-purple-600",
  },
  {
    icon: Target,
    title: "Simulation d'examen",
    desc: "Reproduis les conditions d'examen avec timer et correction automatique.",
    color: "bg-pink-50 text-pink-600",
  },
  {
    icon: Clock,
    title: "Plan de révision",
    desc: "Un planning sur 7 ou 30 jours généré selon tes lacunes identifiées.",
    color: "bg-orange-50 text-orange-600",
  },
  {
    icon: BarChart3,
    title: "Statistiques détaillées",
    desc: "Suis ta progression, tes points forts et tes axes d'amélioration.",
    color: "bg-green-50 text-green-600",
  },
  {
    icon: Zap,
    title: "Sujets mis à jour par IA",
    desc: "L'IA ajoute automatiquement les sujets des nouvelles années dès qu'ils sont disponibles.",
    color: "bg-blue-50 text-blue-600",
  },
];

const TESTIMONIALS = [
  {
    name: "Sarah M.",
    exam: "BAC Terminale S - Mention TB",
    quote:
      "Les intégrales sont tombées en 2024 alors que PrepGenius les donnait à 82% de probabilité. Coïncidence ou pas, j'étais parfaitement préparée !",
  },
  {
    name: "Thomas K.",
    exam: "Sciences Po Paris - Admis",
    quote:
      "J'ai révisé les thèmes signalés en priorité pendant 3 semaines. 80% des sujets traités dans l'épreuve de culture générale correspondaient aux recommandations.",
  },
  {
    name: "Amélie D.",
    exam: "BTS Comptabilité - Major de promo",
    quote:
      "Le plan de révision de 30 jours est incroyable. Fini les révisions au hasard — je savais exactement quoi faire chaque jour.",
  },
];
