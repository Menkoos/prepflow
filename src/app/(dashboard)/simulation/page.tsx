"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { addDoc, collection, doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useRequireAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { EXAM_TYPES } from "@/types";
import type { Exercise, UserAnswer } from "@/types";
import { Clock, Sparkles, RefreshCw, Trophy, AlertTriangle, Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

type Phase = "config" | "loading" | "playing" | "result";

export default function SimulationPage() {
  const { user, profile } = useRequireAuth();
  const { plan, planData } = useSubscription();
  const [phase, setPhase] = useState<Phase>("config");
  const [examType, setExamType] = useState<string>("");
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("");
  const [count, setCount] = useState(10);
  const [minutes, setMinutes] = useState(60);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [score, setScore] = useState<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (profile?.examType) setExamType(profile.examType);
  }, [profile]);

  useEffect(() => {
    if (phase !== "playing") return;
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          finish();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const blocked = planData?.limits.simulationsPerMonth === 0;

  async function start() {
    if (!user || !examType || !topic || !subject) return toast.error("Remplis tous les champs");
    if (blocked) return toast.error("Les simulations sont réservées aux abonnés Pro et Elite.");
    setPhase("loading");
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/ai/exercises", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ examType, topic, subject, count, difficulty: "moyen" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur");
      setExercises(data.exercises);
      setAnswers({});
      setSecondsLeft(minutes * 60);
      setPhase("playing");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
      setPhase("config");
    }
  }

  async function finish() {
    if (timerRef.current) clearInterval(timerRef.current);
    const userAnswers: UserAnswer[] = exercises.map((ex) => {
      const a = answers[ex.id] || "";
      return {
        exerciseId: ex.id,
        answer: a,
        isCorrect: a.trim().toLowerCase() === ex.correctAnswer.trim().toLowerCase(),
        timeSpent: 0,
      };
    });
    const correct = userAnswers.filter((a) => a.isCorrect).length;
    const finalScore = Math.round((correct / userAnswers.length) * 100);
    setScore(finalScore);

    if (user) {
      try {
        await addDoc(collection(db, "simulations"), {
          userId: user.uid,
          examType,
          exercises,
          answers: userAnswers,
          score: finalScore,
          totalQuestions: exercises.length,
          timeLimitMinutes: minutes,
          startedAt: new Date(Date.now() - minutes * 60 * 1000).toISOString(),
          completedAt: new Date().toISOString(),
          status: "termine",
        });
        const ref = doc(db, "userProgress", user.uid);
        const snap = await getDoc(ref);
        const prev = snap.exists() ? snap.data() : {};
        const prevSims = prev.simulationsCompleted || 0;
        const prevAvg = prev.averageScore || 0;
        const newAvg = Math.round((prevAvg * prevSims + finalScore) / (prevSims + 1));
        await setDoc(
          ref,
          {
            ...prev,
            simulationsCompleted: prevSims + 1,
            averageScore: newAvg,
            lastStudied: new Date().toISOString(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch {
        // best effort
      }
    }
    setPhase("result");
  }

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  if (phase === "config") {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Simulation d'examen</h1>
          <p className="text-gray-500 text-sm mt-1">Reproduis les conditions réelles avec timer.</p>
        </div>

        {blocked && (
          <div className="card border-2 border-indigo-200 bg-indigo-50">
            <div className="flex items-start gap-3">
              <Crown className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-gray-900 mb-1">Réservé aux abonnés Pro</p>
                <p className="text-sm text-gray-600 mb-3">
                  Les simulations sont disponibles à partir du plan Pro (5/mois) ou Elite (illimité).
                </p>
                <Link href="/pricing" className="inline-block px-4 py-2 rounded-xl gradient-bg text-white text-sm font-semibold">
                  Voir les plans
                </Link>
              </div>
            </div>
          </div>
        )}

        <div className="card space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Examen</label>
            <select value={examType} onChange={(e) => setExamType(e.target.value)} className="input-field" disabled={blocked}>
              <option value="">-- Sélectionne --</option>
              {EXAM_TYPES.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <input value={subject} onChange={(e) => setSubject(e.target.value)} className="input-field" placeholder="Matière" disabled={blocked} />
            <input value={topic} onChange={(e) => setTopic(e.target.value)} className="input-field" placeholder="Thème" disabled={blocked} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nombre de questions</label>
              <select value={count} onChange={(e) => setCount(Number(e.target.value))} className="input-field" disabled={blocked}>
                {[5, 10, 15, 20].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Durée (min)</label>
              <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} className="input-field" disabled={blocked}>
                {[15, 30, 60, 90, 120].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
          </div>
          <button
            disabled={blocked}
            onClick={start}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl gradient-bg text-white font-semibold disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" /> Démarrer la simulation
          </button>
        </div>
      </div>
    );
  }

  if (phase === "loading") {
    return (
      <div className="max-w-2xl mx-auto card text-center py-16">
        <RefreshCw className="w-10 h-10 text-indigo-500 mx-auto animate-spin mb-3" />
        <p className="font-semibold text-gray-900">Préparation de ta simulation...</p>
      </div>
    );
  }

  if (phase === "playing") {
    const lowTime = secondsLeft < 60;
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
        <div className={cn("sticky top-0 z-10 -mx-4 sm:-mx-8 px-4 sm:px-8 py-3 backdrop-blur-md flex items-center justify-between border-b transition-colors",
          lowTime ? "bg-red-50/90 border-red-200" : "bg-white/90 border-gray-100"
        )}>
          <div className="flex items-center gap-2 font-mono font-bold text-lg">
            {lowTime ? <AlertTriangle className="w-5 h-5 text-red-500 animate-pulse" /> : <Clock className="w-5 h-5 text-gray-700" />}
            <span className={lowTime ? "text-red-600" : "text-gray-900"}>{formatTime(secondsLeft)}</span>
          </div>
          <div className="text-sm text-gray-500">
            {Object.keys(answers).length} / {exercises.length} répondues
          </div>
          <button onClick={finish} className="text-sm font-semibold px-3 py-1.5 rounded-lg bg-gray-900 text-white hover:bg-gray-800">
            Terminer
          </button>
        </div>

        <div className="space-y-6">
          {exercises.map((ex, i) => (
            <div key={ex.id} className="card">
              <div className="text-xs text-gray-400 mb-2">Question {i + 1}</div>
              <p className="text-gray-900 font-medium leading-relaxed mb-4 whitespace-pre-wrap">{ex.question}</p>
              {ex.type === "qcm" && ex.options && (
                <div className="space-y-2">
                  {ex.options.map((opt) => (
                    <label key={opt} className={cn(
                      "flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition",
                      answers[ex.id] === opt ? "border-indigo-500 bg-indigo-50" : "border-gray-100 hover:border-gray-200"
                    )}>
                      <input
                        type="radio"
                        name={ex.id}
                        value={opt}
                        checked={answers[ex.id] === opt}
                        onChange={(e) => setAnswers({ ...answers, [ex.id]: e.target.value })}
                        className="accent-indigo-600"
                      />
                      <span className="text-sm">{opt}</span>
                    </label>
                  ))}
                </div>
              )}
              {ex.type === "vrai_faux" && (
                <div className="grid grid-cols-2 gap-3">
                  {["vrai", "faux"].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setAnswers({ ...answers, [ex.id]: opt })}
                      className={cn(
                        "py-3 rounded-xl border-2 font-semibold capitalize",
                        answers[ex.id] === opt ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-gray-100"
                      )}
                    >{opt}</button>
                  ))}
                </div>
              )}
              {(ex.type === "ouverte" || ex.type === "calcul") && (
                <textarea
                  value={answers[ex.id] || ""}
                  onChange={(e) => setAnswers({ ...answers, [ex.id]: e.target.value })}
                  className="input-field min-h-[100px]"
                  placeholder="Ta réponse..."
                />
              )}
            </div>
          ))}
        </div>

        <button onClick={finish} className="w-full py-3 rounded-xl gradient-bg text-white font-semibold">
          Terminer la simulation
        </button>
      </div>
    );
  }

  // result
  return (
    <div className="max-w-2xl mx-auto card text-center py-12 animate-fade-in">
      <Trophy className={cn("w-16 h-16 mx-auto mb-4", (score ?? 0) >= 70 ? "text-yellow-500" : "text-gray-300")} />
      <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Simulation terminée</h2>
      <div className="text-5xl font-extrabold gradient-text mb-2">{score}%</div>
      <p className="text-gray-500 mb-8">Sauvegardée dans ton historique</p>
      <button onClick={() => setPhase("config")} className="px-6 py-3 rounded-xl gradient-bg text-white font-semibold">
        Nouvelle simulation
      </button>
    </div>
  );
}
