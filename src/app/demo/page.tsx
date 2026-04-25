"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Brain, Sparkles, Search, Trophy, ArrowRight, ArrowLeft, CheckCircle, XCircle,
  TrendingUp, AlertCircle, Target, Eye,
} from "lucide-react";
import { calculateProbability, getProbabilityColor, getProbabilityLabel, cn } from "@/lib/utils";
import type { TopicAnalysis } from "@/types";

const DEMO_EXAM = "BAC Terminale - Mathématiques";

const DEMO_SUBJECTS = [
  { year: 2024, subject: "Analyse", topics: ["Suites numériques", "Limites de suites", "Récurrence"] },
  { year: 2024, subject: "Probabilités", topics: ["Loi binomiale", "Variables aléatoires"] },
  { year: 2023, subject: "Calcul intégral", topics: ["Intégrales", "Primitives", "Aire sous courbe"] },
  { year: 2023, subject: "Géométrie", topics: ["Vecteurs 3D", "Plans et droites"] },
  { year: 2022, subject: "Analyse", topics: ["Fonctions dérivées", "Étude de fonction"] },
  { year: 2022, subject: "Probabilités", topics: ["Loi normale", "Conditionnelle"] },
  { year: 2021, subject: "Algèbre", topics: ["Nombres complexes", "Trigonométrie"] },
  { year: 2021, subject: "Analyse", topics: ["Suites géométriques", "Convergence"] },
  { year: 2020, subject: "Logarithme", topics: ["Logarithme népérien", "Fonctions exponentielles"] },
  { year: 2020, subject: "Probabilités", topics: ["Loi binomiale", "Espérance"] },
  { year: 2019, subject: "Analyse", topics: ["Limites de suites", "Récurrence"] },
  { year: 2018, subject: "Calcul intégral", topics: ["Intégrales", "Primitives"] },
];

const DEMO_EXERCISE = {
  question: "Soit la suite (uₙ) définie par u₀ = 2 et uₙ₊₁ = 0.5 × uₙ + 3. Quelle est la limite de cette suite ?",
  options: ["L = 2", "L = 6", "L = 3", "Elle diverge"],
  correct: "L = 6",
  explanation:
    "La suite est arithmético-géométrique. Sa limite L vérifie L = 0.5L + 3, donc L = 6. " +
    "On peut aussi montrer que (uₙ - 6) est géométrique de raison 0.5, donc uₙ → 6.",
};

function buildAnalysis(): TopicAnalysis[] {
  const map = new Map<string, { occurrences: number; years: number[]; subject: string }>();
  for (const s of DEMO_SUBJECTS) {
    for (const topic of s.topics) {
      const key = `${topic}::${s.subject}`;
      const entry = map.get(key) || { occurrences: 0, years: [], subject: s.subject };
      entry.occurrences++;
      entry.years.push(s.year);
      map.set(key, entry);
    }
  }
  const totalYears =
    Math.max(...DEMO_SUBJECTS.map((s) => s.year)) - Math.min(...DEMO_SUBJECTS.map((s) => s.year)) + 1;
  const currentYear = new Date().getFullYear();

  const out: TopicAnalysis[] = Array.from(map.entries()).map(([key, v]) => {
    const [topic] = key.split("::");
    const lastSeen = Math.max(...v.years);
    const probability = calculateProbability(v.occurrences, totalYears, lastSeen, currentYear);
    const recent = v.years.filter((y) => y >= currentYear - 2).length;
    const old = v.years.filter((y) => y <= currentYear - 3).length;
    const trend: TopicAnalysis["trend"] = recent > old ? "hausse" : recent < old ? "baisse" : "stable";
    return {
      topic,
      subject: v.subject,
      occurrences: v.occurrences,
      lastSeen,
      probability,
      trend,
      years: v.years.sort(),
    };
  });
  return out.sort((a, b) => b.probability - a.probability);
}

export default function DemoPage() {
  const analysis = buildAnalysis();
  const [search, setSearch] = useState("");
  const [exAnswer, setExAnswer] = useState("");
  const [exShown, setExShown] = useState(false);

  const filtered = analysis.filter((a) =>
    a.topic.toLowerCase().includes(search.toLowerCase()) ||
    a.subject.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Banner mode démo */}
      <div className="gradient-bg text-white text-center text-sm py-2 px-4 sticky top-0 z-50">
        <Eye className="w-4 h-4 inline mr-2" />
        <strong>Mode démo</strong> — données fictives basées sur le BAC Maths.{" "}
        <Link href="/signup" className="underline font-semibold">Crée un compte gratuit</Link>{" "}
        pour analyser ton vrai concours.
      </div>

      {/* Nav */}
      <header className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-gray-900">PrepGenius</span>
          </Link>
          <Link href="/" className="text-sm text-gray-500 flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" /> Accueil
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        <div>
          <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Aperçu de l'analyse IA
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-2">
            {DEMO_EXAM}
          </h1>
          <p className="text-gray-500">
            Voilà ce que tu verrais après une analyse réelle — {DEMO_SUBJECTS.length} sujets passés analysés.
          </p>
        </div>

        {/* Disclaimer */}
        <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <p>
            PrepGenius <strong>estime des probabilités</strong> basées sur l'historique. Ce n'est pas une prédiction du sujet exact.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="card text-center">
            <div className="text-3xl font-extrabold gradient-text">{DEMO_SUBJECTS.length}</div>
            <div className="text-xs text-gray-500 mt-1">sujets analysés</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-extrabold gradient-text">{analysis.length}</div>
            <div className="text-xs text-gray-500 mt-1">thèmes identifiés</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-extrabold gradient-text">{analysis.filter((a) => a.probability >= 50).length}</div>
            <div className="text-xs text-gray-500 mt-1">thèmes probables</div>
          </div>
        </div>

        {/* Recherche */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filtrer les thèmes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9 py-2"
            />
          </div>
          <span className="text-sm text-gray-500">
            <TrendingUp className="w-4 h-4 inline mr-1" />
            Triés par probabilité
          </span>
        </div>

        {/* Liste */}
        <div className="space-y-3">
          {filtered.map((item, i) => (
            <div key={`${item.topic}-${item.subject}`} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1">
                  <div className="text-xl font-black text-gray-100 w-8 text-center flex-shrink-0">{i + 1}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-gray-900">{item.topic}</h3>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{item.subject}</span>
                      <span className={cn(
                        "text-xs px-2 py-0.5 rounded-full font-medium",
                        item.trend === "hausse" ? "bg-green-50 text-green-700" :
                        item.trend === "baisse" ? "bg-red-50 text-red-700" :
                        "bg-gray-50 text-gray-600"
                      )}>
                        {item.trend === "hausse" ? "↑ en hausse" : item.trend === "baisse" ? "↓ en baisse" : "→ stable"}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      Présent {item.occurrences}x · Dernière fois en {item.lastSeen} · Années : {item.years.join(", ")}
                    </div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className={cn(
                    "text-2xl font-extrabold",
                    item.probability >= 75 ? "text-green-600" :
                    item.probability >= 50 ? "text-yellow-600" :
                    item.probability >= 25 ? "text-orange-500" : "text-red-500"
                  )}>{item.probability}%</div>
                  <div className={cn("text-xs px-2 py-0.5 rounded-full font-medium mt-1", getProbabilityColor(item.probability))}>
                    {getProbabilityLabel(item.probability)}
                  </div>
                </div>
              </div>
              <div className="mt-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full transition-all",
                    item.probability >= 75 ? "bg-green-400" :
                    item.probability >= 50 ? "bg-yellow-400" :
                    item.probability >= 25 ? "bg-orange-400" : "bg-red-400"
                  )}
                  style={{ width: `${item.probability}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Mini-exercice IA */}
        <div className="card border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 to-white">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <Target className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="text-xs text-gray-500">Exemple d'exercice généré par l'IA</div>
              <div className="font-bold text-gray-900">Suites numériques · Difficulté moyenne</div>
            </div>
          </div>

          <p className="text-gray-900 font-medium leading-relaxed mb-4">{DEMO_EXERCISE.question}</p>

          <div className="space-y-2 mb-4">
            {DEMO_EXERCISE.options.map((opt) => (
              <label
                key={opt}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition bg-white",
                  exAnswer === opt ? "border-indigo-500 bg-indigo-50" : "border-gray-100 hover:border-gray-200",
                  exShown && opt === DEMO_EXERCISE.correct && "border-green-500 bg-green-50",
                  exShown && exAnswer === opt && opt !== DEMO_EXERCISE.correct && "border-red-500 bg-red-50"
                )}
              >
                <input
                  type="radio"
                  name="demo-q"
                  value={opt}
                  checked={exAnswer === opt}
                  onChange={(e) => !exShown && setExAnswer(e.target.value)}
                  disabled={exShown}
                  className="accent-indigo-600"
                />
                <span className="text-sm">{opt}</span>
              </label>
            ))}
          </div>

          {!exShown ? (
            <button
              onClick={() => exAnswer && setExShown(true)}
              disabled={!exAnswer}
              className="w-full py-3 rounded-xl gradient-bg text-white font-semibold disabled:opacity-50"
            >
              Valider
            </button>
          ) : (
            <div className={cn(
              "p-4 rounded-xl border",
              exAnswer === DEMO_EXERCISE.correct ? "bg-green-50 border-green-200" : "bg-amber-50 border-amber-200"
            )}>
              <div className="flex items-center gap-2 mb-2 font-semibold text-sm">
                {exAnswer === DEMO_EXERCISE.correct ? (
                  <><CheckCircle className="w-4 h-4 text-green-600" /> <span className="text-green-700">Bonne réponse !</span></>
                ) : (
                  <><XCircle className="w-4 h-4 text-amber-600" /> <span className="text-amber-700">Réponse attendue : <strong>{DEMO_EXERCISE.correct}</strong></span></>
                )}
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">{DEMO_EXERCISE.explanation}</p>
            </div>
          )}
        </div>

        {/* CTA final */}
        <div className="card bg-gray-900 text-center text-white">
          <Trophy className="w-10 h-10 mx-auto text-yellow-400 mb-3" />
          <h2 className="text-2xl font-extrabold mb-2">Prêt à analyser ton concours ?</h2>
          <p className="text-gray-300 text-sm mb-6">
            Crée un compte gratuit et lance la même analyse sur ton examen — ça prend 30 secondes.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-indigo-700 font-bold hover:bg-gray-100 transition"
            >
              Commencer gratuitement <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border-2 border-gray-700 text-white font-semibold hover:bg-gray-800 transition"
            >
              Voir les tarifs
            </Link>
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-100 py-8 px-4 text-center text-xs text-gray-400 bg-white">
        Données affichées à titre d'exemple · Probabilités calculées avec le même algorithme que la version réelle
      </footer>
    </div>
  );
}
