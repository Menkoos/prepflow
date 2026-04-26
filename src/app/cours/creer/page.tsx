"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GraduationCap, Sparkles, RefreshCw, Crown, ArrowLeft, ArrowRight, Brain,
} from "lucide-react";
import { useRequireAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { EXAM_TYPES } from "@/types";
import type { MiniCourse } from "@/types";
import toast from "react-hot-toast";

export default function CreerCoursPage() {
  const { user, profile } = useRequireAuth();
  const { isPro } = useSubscription();
  const router = useRouter();
  const [examType, setExamType] = useState("");
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState<"facile" | "moyen" | "difficile">("moyen");
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState<MiniCourse | null>(null);

  useEffect(() => {
    if (profile?.examType) setExamType(profile.examType);
  }, [profile]);

  async function generate() {
    if (!user || !examType || !subject || !topic) return toast.error("Remplis tous les champs.");
    if (!isPro) return toast.error("Réservé aux abonnés Pro/Elite.");
    setGenerating(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/ai/mini-course", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ examType, subject, topic, level }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur");
      setGenerated(data.course);
      if (!data.cached) toast.success("Mini-cours généré !");
      // Redirection immédiate vers la page de lecture
      setTimeout(() => router.push(`/cours/${data.course.id}`), 800);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-gray-900">PrepGenius</span>
          </Link>
          <Link href="/cours" className="text-sm text-gray-500 flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" /> Tous les cours
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Créer un mini-cours</h1>
          <p className="text-gray-500 text-sm mt-1">
            L'IA construit une fiche structurée : à retenir, formules, méthode, pièges.
          </p>
        </div>

        {!isPro && (
          <div className="card border-2 border-indigo-200 bg-indigo-50">
            <div className="flex items-start gap-3">
              <Crown className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-gray-900 mb-1">Génération réservée aux Pro</p>
                <p className="text-sm text-gray-600 mb-3">
                  La consultation de tous les cours déjà créés reste libre sur la <Link href="/cours" className="underline font-semibold">page publique</Link>.
                </p>
                <Link href="/pricing" className="inline-block px-4 py-2 rounded-xl gradient-bg text-white text-sm font-semibold">
                  Passer Pro
                </Link>
              </div>
            </div>
          </div>
        )}

        <div className="card space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Examen</label>
            <select value={examType} onChange={(e) => setExamType(e.target.value)} className="input-field" disabled={!isPro}>
              <option value="">-- Sélectionne --</option>
              {EXAM_TYPES.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <input value={subject} onChange={(e) => setSubject(e.target.value)} className="input-field" placeholder="Matière (ex: Analyse)" disabled={!isPro} />
            <input value={topic} onChange={(e) => setTopic(e.target.value)} className="input-field" placeholder="Thème (ex: Suites numériques)" disabled={!isPro} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Niveau</label>
            <select value={level} onChange={(e) => setLevel(e.target.value as typeof level)} className="input-field" disabled={!isPro}>
              <option value="facile">Facile</option>
              <option value="moyen">Moyen</option>
              <option value="difficile">Difficile</option>
            </select>
          </div>
          <button
            onClick={generate}
            disabled={!isPro || generating}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl gradient-bg text-white font-semibold disabled:opacity-50"
          >
            {generating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {generating ? "Génération…" : "Générer mon mini-cours"}
          </button>
        </div>

        {generated && (
          <div className="card border-2 border-green-200 bg-green-50">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <GraduationCap className="w-5 h-5 text-green-600" />
                  <span className="font-semibold text-green-700">Cours créé — redirection…</span>
                </div>
                <h3 className="font-bold text-gray-900 mb-1">{generated.topic}</h3>
              </div>
              <Link
                href={`/cours/${generated.id}`}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-600 text-white text-sm font-semibold whitespace-nowrap"
              >
                Lire <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
