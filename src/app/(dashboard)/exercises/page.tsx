"use client";

import { useState, useEffect } from "react";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useRequireAuth } from "@/hooks/useAuth";
import { EXAM_TYPES } from "@/types";
import type { Exercise, UserAnswer } from "@/types";
import { Sparkles, Dumbbell, ArrowRight, RefreshCw, CheckCircle, XCircle, Trophy } from "lucide-react";
import { cn, getDifficultyColor } from "@/lib/utils";
import toast from "react-hot-toast";

type Phase = "config" | "loading" | "playing" | "result";

export default function ExercisesPage() {
  const { user, profile } = useRequireAuth();
  const [phase, setPhase] = useState<Phase>("config");
  const [examType, setExamType] = useState<string>("");
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("");
  const [count, setCount] = useState(5);
  const [difficulty, setDifficulty] = useState<"facile" | "moyen" | "difficile">("moyen");
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [answers, setAnswers] = useState<UserAnswer[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [showExplanation, setShowExplanation] = useState(false);
  const [startedAt, setStartedAt] = useState<number>(0);

  useEffect(() => {
    if (profile?.examType) setExamType(profile.examType);
  }, [profile]);

  async function generate() {
    if (!user || !examType || !topic || !subject) return toast.error("Remplis tous les champs.");
    setPhase("loading");
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/ai/exercises", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ examType, topic, subject, count, difficulty }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur");
      if (!data.exercises?.length) throw new Error("Aucun exercice généré");
      setExercises(data.exercises);
      setAnswers([]);
      setCurrentIdx(0);
      setCurrentAnswer("");
      setShowExplanation(false);
      setStartedAt(Date.now());
      setPhase("playing");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
      setPhase("config");
    }
  }

  function validate() {
    const ex = exercises[currentIdx];
    if (!currentAnswer) return toast.error("Donne une réponse !");
    const isCorrect =
      currentAnswer.trim().toLowerCase() === ex.correctAnswer.trim().toLowerCase();
    const timeSpent = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    setAnswers([...answers, { exerciseId: ex.id, answer: currentAnswer, isCorrect, timeSpent }]);
    setShowExplanation(true);
  }

  function next() {
    if (currentIdx + 1 >= exercises.length) {
      finish();
    } else {
      setCurrentIdx(currentIdx + 1);
      setCurrentAnswer("");
      setShowExplanation(false);
      setStartedAt(Date.now());
    }
  }

  async function finish() {
    if (!user) return;
    const correct = answers.filter((a) => a.isCorrect).length;
    try {
      const ref = doc(db, "userProgress", user.uid);
      const snap = await getDoc(ref);
      const prev = snap.exists() ? snap.data() : {};
      await setDoc(
        ref,
        {
          ...prev,
          exercisesCompleted: (prev.exercisesCompleted || 0) + answers.length,
          exercisesCorrect: (prev.exercisesCorrect || 0) + correct,
          lastStudied: new Date().toISOString(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch {
      // best effort
    }
    setPhase("result");
  }

  if (phase === "config") {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Exercices</h1>
          <p className="text-gray-500 text-sm mt-1">
            Entraîne-toi sur n'importe quel thème — exercices générés par l'IA.
          </p>
        </div>

        <div className="card space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Examen</label>
            <select value={examType} onChange={(e) => setExamType(e.target.value)} className="input-field">
              <option value="">-- Sélectionne --</option>
              {EXAM_TYPES.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Matière</label>
              <input value={subject} onChange={(e) => setSubject(e.target.value)} className="input-field" placeholder="ex: Analyse" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Thème</label>
              <input value={topic} onChange={(e) => setTopic(e.target.value)} className="input-field" placeholder="ex: Suites numériques" />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nombre d'exercices</label>
              <select value={count} onChange={(e) => setCount(Number(e.target.value))} className="input-field">
                {[3, 5, 7, 10].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Difficulté</label>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as typeof difficulty)} className="input-field">
                <option value="facile">Facile</option>
                <option value="moyen">Moyen</option>
                <option value="difficile">Difficile</option>
              </select>
            </div>
          </div>
          <button
            onClick={generate}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl gradient-bg text-white font-semibold hover:opacity-90 transition"
          >
            <Sparkles className="w-4 h-4" />
            Générer mes exercices
          </button>
        </div>
      </div>
    );
  }

  if (phase === "loading") {
    return (
      <div className="max-w-2xl mx-auto card text-center py-16">
        <RefreshCw className="w-10 h-10 text-indigo-500 mx-auto animate-spin mb-3" />
        <p className="font-semibold text-gray-900">L'IA crée tes exercices...</p>
        <p className="text-sm text-gray-400 mt-1">Cela prend quelques secondes</p>
      </div>
    );
  }

  if (phase === "playing") {
    const ex = exercises[currentIdx];
    const lastAnswer = answers[answers.length - 1];
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-gray-400 mb-1">Exercice {currentIdx + 1} / {exercises.length}</div>
            <h2 className="font-bold text-gray-900">{topic}</h2>
          </div>
          <span className={cn("text-xs px-2 py-1 rounded-full font-medium", getDifficultyColor(ex.difficulty))}>
            {ex.difficulty}
          </span>
        </div>

        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full gradient-bg transition-all"
            style={{ width: `${((currentIdx + 1) / exercises.length) * 100}%` }}
          />
        </div>

        <div className="card">
          <p className="text-gray-900 font-medium leading-relaxed mb-6 whitespace-pre-wrap">{ex.question}</p>

          {ex.type === "qcm" && ex.options && (
            <div className="space-y-2">
              {ex.options.map((opt) => (
                <label
                  key={opt}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition",
                    currentAnswer === opt ? "border-indigo-500 bg-indigo-50" : "border-gray-100 hover:border-gray-200",
                    showExplanation && opt === ex.correctAnswer && "border-green-500 bg-green-50",
                    showExplanation && currentAnswer === opt && opt !== ex.correctAnswer && "border-red-500 bg-red-50"
                  )}
                >
                  <input
                    type="radio"
                    name="answer"
                    value={opt}
                    checked={currentAnswer === opt}
                    onChange={(e) => !showExplanation && setCurrentAnswer(e.target.value)}
                    disabled={showExplanation}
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
                  onClick={() => !showExplanation && setCurrentAnswer(opt)}
                  disabled={showExplanation}
                  className={cn(
                    "py-3 rounded-xl border-2 font-semibold capitalize transition",
                    currentAnswer === opt ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-gray-100",
                    showExplanation && opt === ex.correctAnswer.toLowerCase() && "border-green-500 bg-green-50 text-green-700",
                    showExplanation && currentAnswer === opt && opt !== ex.correctAnswer.toLowerCase() && "border-red-500 bg-red-50 text-red-700"
                  )}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {(ex.type === "ouverte" || ex.type === "calcul") && (
            <textarea
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              disabled={showExplanation}
              className="input-field min-h-[120px]"
              placeholder="Ta réponse..."
            />
          )}

          {showExplanation && (
            <div className={cn(
              "mt-6 p-4 rounded-xl border",
              lastAnswer?.isCorrect ? "bg-green-50 border-green-200" : "bg-amber-50 border-amber-200"
            )}>
              <div className="flex items-center gap-2 mb-2 font-semibold text-sm">
                {lastAnswer?.isCorrect ? (
                  <><CheckCircle className="w-4 h-4 text-green-600" /> <span className="text-green-700">Bonne réponse !</span></>
                ) : (
                  <><XCircle className="w-4 h-4 text-amber-600" /> <span className="text-amber-700">Réponse attendue : <strong>{ex.correctAnswer}</strong></span></>
                )}
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">{ex.explanation}</p>
            </div>
          )}

          <button
            onClick={showExplanation ? next : validate}
            className="mt-6 w-full flex items-center justify-center gap-2 py-3 rounded-xl gradient-bg text-white font-semibold"
          >
            {showExplanation ? (
              currentIdx + 1 >= exercises.length ? "Voir mon score" : <>Suivant <ArrowRight className="w-4 h-4" /></>
            ) : "Valider"}
          </button>
        </div>
      </div>
    );
  }

  // result
  const correct = answers.filter((a) => a.isCorrect).length;
  const score = Math.round((correct / answers.length) * 100);
  return (
    <div className="max-w-2xl mx-auto card text-center py-12 animate-fade-in">
      <Trophy className={cn("w-16 h-16 mx-auto mb-4", score >= 70 ? "text-yellow-500" : "text-gray-300")} />
      <h2 className="text-2xl font-extrabold text-gray-900 mb-2">
        {score >= 70 ? "Bien joué !" : "Continue, tu progresses"}
      </h2>
      <div className="text-5xl font-extrabold gradient-text mb-2">{score}%</div>
      <p className="text-gray-500 mb-8">{correct} bonnes réponses sur {answers.length}</p>
      <div className="flex gap-3 justify-center">
        <button
          onClick={() => { setPhase("config"); setExercises([]); setAnswers([]); }}
          className="px-6 py-3 rounded-xl gradient-bg text-white font-semibold"
        >
          <Dumbbell className="w-4 h-4 inline mr-2" /> Nouvelle série
        </button>
      </div>
    </div>
  );
}
