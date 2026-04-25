"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  collection, query, where, orderBy, limit, getDocs,
  doc, updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useRequireAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { EXAM_TYPES } from "@/types";
import type { RevisionPlan } from "@/types";
import { Calendar, Sparkles, RefreshCw, Crown, CheckCircle2, Circle, Clock } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import toast from "react-hot-toast";

export default function PlanningPage() {
  const { user, profile } = useRequireAuth();
  const { isPro } = useSubscription();
  const [examType, setExamType] = useState("");
  const [duration, setDuration] = useState<7 | 30>(7);
  const [examDate, setExamDate] = useState("");
  const [plan, setPlan] = useState<RevisionPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (profile?.examType) setExamType(profile.examType);
    loadLatestPlan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function loadLatestPlan() {
    if (!user) return;
    setLoading(true);
    try {
      const q = query(
        collection(db, "revisionPlans"),
        where("userId", "==", user.uid),
        orderBy("createdAt", "desc"),
        limit(1)
      );
      const snap = await getDocs(q);
      if (!snap.empty) setPlan(snap.docs[0].data() as RevisionPlan);
    } catch {
      // empty
    } finally {
      setLoading(false);
    }
  }

  async function generate() {
    if (!user || !examType) return toast.error("Sélectionne un examen.");
    if (!isPro) return toast.error("Le plan IA est réservé aux abonnés Pro et Elite.");
    setGenerating(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/ai/planning", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ examType, duration, examDate: examDate || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur");
      setPlan(data.plan);
      toast.success("Plan généré !");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setGenerating(false);
    }
  }

  async function toggleTask(taskId: string) {
    if (!plan) return;
    const newTasks = plan.tasks.map((t) =>
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    setPlan({ ...plan, tasks: newTasks });
    try {
      await updateDoc(doc(db, "revisionPlans", plan.id), { tasks: newTasks });
    } catch {
      toast.error("Sauvegarde échouée");
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Plan de révision</h1>
        <p className="text-gray-500 text-sm mt-1">
          Un planning personnalisé, généré par l'IA selon ton examen.
        </p>
      </div>

      {!isPro && (
        <div className="card border-2 border-indigo-200 bg-indigo-50">
          <div className="flex items-start gap-3">
            <Crown className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-gray-900 mb-1">Réservé aux abonnés Pro</p>
              <p className="text-sm text-gray-600 mb-3">Génère des plans 7 ou 30 jours sur mesure.</p>
              <Link href="/pricing" className="inline-block px-4 py-2 rounded-xl gradient-bg text-white text-sm font-semibold">
                Passer Pro
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="card space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Examen</label>
            <select value={examType} onChange={(e) => setExamType(e.target.value)} className="input-field" disabled={!isPro}>
              <option value="">-- Sélectionne --</option>
              {EXAM_TYPES.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Durée</label>
            <select value={duration} onChange={(e) => setDuration(Number(e.target.value) as 7 | 30)} className="input-field" disabled={!isPro}>
              <option value={7}>7 jours</option>
              <option value={30}>30 jours</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Date de l'examen (optionnel)</label>
          <input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} className="input-field" disabled={!isPro} />
        </div>
        <button
          onClick={generate}
          disabled={!isPro || generating}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl gradient-bg text-white font-semibold disabled:opacity-50"
        >
          {generating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {generating ? "Génération..." : plan ? "Générer un nouveau plan" : "Générer mon plan"}
        </button>
      </div>

      {loading ? (
        <div className="card text-center py-10 text-sm text-gray-400">Chargement...</div>
      ) : plan ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-900">
              Plan {plan.duration} jours · {plan.examType}
            </h2>
            <span className="text-xs text-gray-400">
              Démarré le {formatDate(plan.startDate)}
            </span>
          </div>
          {plan.tasks.map((task) => (
            <div key={task.id} className={cn("card flex items-start gap-3 transition", task.completed && "opacity-60")}>
              <button onClick={() => toggleTask(task.id)} className="flex-shrink-0 mt-0.5">
                {task.completed ? (
                  <CheckCircle2 className="w-6 h-6 text-green-500" />
                ) : (
                  <Circle className="w-6 h-6 text-gray-300 hover:text-indigo-500 transition" />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="font-semibold text-gray-900">{task.topic}</div>
                  <span className={cn(
                    "text-xs px-2 py-0.5 rounded-full font-medium",
                    task.priority === "haute" ? "bg-red-50 text-red-700" :
                    task.priority === "basse" ? "bg-gray-100 text-gray-500" :
                    "bg-indigo-50 text-indigo-700"
                  )}>
                    {task.priority}
                  </span>
                </div>
                <div className="text-xs text-gray-400 mb-2 flex items-center gap-2">
                  <span>{formatDate(task.date)}</span>
                  <span>·</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {task.durationMinutes} min</span>
                </div>
                <ul className="space-y-1">
                  {task.tasks.map((t, i) => (
                    <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                      <span className="text-indigo-400 mt-1">•</span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12">
          <Calendar className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500">Aucun plan généré pour l'instant.</p>
        </div>
      )}
    </div>
  );
}
