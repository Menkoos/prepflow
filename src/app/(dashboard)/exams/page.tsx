"use client";

import { useState, useEffect } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useRequireAuth } from "@/hooks/useAuth";
import { EXAM_TYPES } from "@/types";
import type { ExamSubject, TopicAnalysis } from "@/types";
import { Brain, TrendingUp, RefreshCw, Search, Sparkles, AlertCircle } from "lucide-react";
import { calculateProbability, getProbabilityColor, getProbabilityLabel } from "@/lib/utils";
import toast from "react-hot-toast";

export default function ExamsPage() {
  const { user } = useRequireAuth();
  const [selectedExam, setSelectedExam] = useState<string>("");
  const [subjects, setSubjects] = useState<ExamSubject[]>([]);
  const [analysis, setAnalysis] = useState<TopicAnalysis[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  async function loadSubjects(examType: string) {
    setLoading(true);
    try {
      const q = query(collection(db, "examSubjects"), where("examType", "==", examType));
      const snap = await getDocs(q);
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as ExamSubject));
      setSubjects(data);
      computeAnalysis(data);
    } catch {
      toast.error("Erreur lors du chargement des sujets");
    } finally {
      setLoading(false);
    }
  }

  async function syncWithAI() {
    if (!selectedExam) return;
    setSyncing(true);
    try {
      const token = await user?.getIdToken();
      const res = await fetch("/api/ai/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ examType: selectedExam }),
      });
      if (!res.ok) throw new Error("Erreur API");
      const { added } = await res.json();
      toast.success(`${added} nouveaux sujets ajoutés par l'IA !`);
      await loadSubjects(selectedExam);
    } catch {
      toast.error("Erreur lors de la synchronisation IA");
    } finally {
      setSyncing(false);
    }
  }

  function computeAnalysis(data: ExamSubject[]) {
    const topicMap = new Map<string, { occurrences: number; years: number[]; subject: string }>();
    const currentYear = new Date().getFullYear();

    for (const subject of data) {
      for (const topic of subject.topics) {
        const key = `${topic}::${subject.subject}`;
        const existing = topicMap.get(key) || { occurrences: 0, years: [], subject: subject.subject };
        existing.occurrences++;
        existing.years.push(subject.year);
        topicMap.set(key, existing);
      }
    }

    const totalYears = data.length > 0
      ? Math.max(...data.map((s) => s.year)) - Math.min(...data.map((s) => s.year)) + 1
      : 1;

    const results: TopicAnalysis[] = Array.from(topicMap.entries()).map(([key, val]) => {
      const [topic] = key.split("::");
      const lastSeen = Math.max(...val.years);
      const probability = calculateProbability(val.occurrences, totalYears, lastSeen, currentYear);
      const recentYears = val.years.filter((y) => y >= currentYear - 2).length;
      const oldYears = val.years.filter((y) => y <= currentYear - 3).length;
      const trend = recentYears > oldYears ? "hausse" : recentYears < oldYears ? "baisse" : "stable";

      return {
        topic,
        subject: val.subject,
        occurrences: val.occurrences,
        lastSeen,
        probability,
        trend,
        years: val.years.sort(),
      };
    });

    results.sort((a, b) => b.probability - a.probability);
    setAnalysis(results);
  }

  useEffect(() => {
    if (selectedExam) loadSubjects(selectedExam);
  }, [selectedExam]);

  const filtered = analysis.filter(
    (a) =>
      a.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Sujets & Analyses</h1>
          <p className="text-gray-500 text-sm mt-1">
            Probabilités basées sur l'historique — pas une prédiction exacte
          </p>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
        <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
        <p>
          PrepGenius <strong>estime des probabilités</strong> basées sur l'analyse des années passées.
          Il ne peut pas prédire les sujets exacts. Utilise ces données pour <strong>optimiser tes révisions</strong>, pas pour ne réviser que ces thèmes.
        </p>
      </div>

      {/* Exam selector */}
      <div className="card">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Choisir un concours / examen
        </label>
        <div className="flex gap-3">
          <select
            value={selectedExam}
            onChange={(e) => setSelectedExam(e.target.value)}
            className="input-field flex-1"
          >
            <option value="">-- Sélectionne un examen --</option>
            {EXAM_TYPES.map((e) => (
              <option key={e} value={e}>{e}</option>
            ))}
          </select>
          <button
            onClick={syncWithAI}
            disabled={!selectedExam || syncing}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl gradient-bg text-white text-sm font-semibold disabled:opacity-50 hover:opacity-90 transition"
          >
            {syncing ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            {syncing ? "Synchronisation..." : "Sync IA"}
          </button>
        </div>
      </div>

      {/* Results */}
      {selectedExam && (
        <>
          {loading ? (
            <div className="card text-center py-12">
              <Brain className="w-8 h-8 text-indigo-400 mx-auto animate-pulse mb-2" />
              <p className="text-gray-500">Analyse en cours...</p>
            </div>
          ) : analysis.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-gray-500 mb-2">Aucun sujet trouvé pour cet examen.</p>
              <p className="text-sm text-gray-400 mb-4">
                Clique sur <strong>Sync IA</strong> pour que l'IA récupère les sujets passés.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3">
                <div className="relative flex-1 max-w-xs">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Filtrer les thèmes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-field pl-9 py-2"
                  />
                </div>
                <span className="text-sm text-gray-500">
                  {filtered.length} thèmes · {subjects.length} sujets analysés
                </span>
              </div>

              <div className="space-y-3">
                {filtered.map((item, i) => (
                  <div key={`${item.topic}-${item.subject}`} className="card hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3 flex-1">
                        <div className="text-xl font-black text-gray-100 w-8 text-center flex-shrink-0">
                          {i + 1}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-bold text-gray-900">{item.topic}</h3>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                              {item.subject}
                            </span>
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                item.trend === "hausse"
                                  ? "bg-green-50 text-green-700"
                                  : item.trend === "baisse"
                                  ? "bg-red-50 text-red-700"
                                  : "bg-gray-50 text-gray-600"
                              }`}
                            >
                              {item.trend === "hausse" ? "↑ en hausse" : item.trend === "baisse" ? "↓ en baisse" : "→ stable"}
                            </span>
                          </div>
                          <div className="text-xs text-gray-400 mt-1">
                            Présent {item.occurrences}x · Dernière fois en {item.lastSeen} ·
                            Années : {item.years.join(", ")}
                          </div>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div
                          className={`text-2xl font-extrabold ${
                            item.probability >= 75
                              ? "text-green-600"
                              : item.probability >= 50
                              ? "text-yellow-600"
                              : item.probability >= 25
                              ? "text-orange-500"
                              : "text-red-500"
                          }`}
                        >
                          {item.probability}%
                        </div>
                        <div className={`text-xs px-2 py-0.5 rounded-full font-medium mt-1 ${getProbabilityColor(item.probability)}`}>
                          {getProbabilityLabel(item.probability)}
                        </div>
                      </div>
                    </div>
                    {/* Probability bar */}
                    <div className="mt-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          item.probability >= 75
                            ? "bg-green-400"
                            : item.probability >= 50
                            ? "bg-yellow-400"
                            : item.probability >= 25
                            ? "bg-orange-400"
                            : "bg-red-400"
                        }`}
                        style={{ width: `${item.probability}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}

      {!selectedExam && (
        <div className="card text-center py-16">
          <TrendingUp className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">Sélectionne un examen pour commencer l'analyse</p>
        </div>
      )}
    </div>
  );
}
