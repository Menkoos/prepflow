"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { doc, getDoc, collection, query, where, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useRequireAuth } from "@/hooks/useAuth";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  Flame, Trophy, BookOpen, Target, ArrowRight, Dumbbell, Clock, Calendar, TrendingUp,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { UserProgress, Simulation } from "@/types";

const DEFAULT_WEEKLY = [
  { day: "Lun", exercises: 0, score: 0 },
  { day: "Mar", exercises: 0, score: 0 },
  { day: "Mer", exercises: 0, score: 0 },
  { day: "Jeu", exercises: 0, score: 0 },
  { day: "Ven", exercises: 0, score: 0 },
  { day: "Sam", exercises: 0, score: 0 },
  { day: "Dim", exercises: 0, score: 0 },
];

export default function DashboardPage() {
  const { user, profile } = useRequireAuth();
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [recentSims, setRecentSims] = useState<Simulation[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!user) return;
    const uid = user.uid;
    async function loadData() {
      try {
        const progRef = doc(db, "userProgress", uid);
        const progSnap = await getDoc(progRef);
        if (progSnap.exists()) {
          setProgress(progSnap.data() as UserProgress);
        }

        const simsQuery = query(
          collection(db, "simulations"),
          where("userId", "==", uid),
          where("status", "==", "termine"),
          orderBy("completedAt", "desc"),
          limit(5)
        );
        const simsSnap = await getDocs(simsQuery);
        setRecentSims(simsSnap.docs.map((d) => ({ id: d.id, ...d.data() } as Simulation)));
      } catch {
        // first time user, no data yet
      } finally {
        setLoadingData(false);
      }
    }
    loadData();
  }, [user]);

  const weeklyData = progress?.weeklyData || DEFAULT_WEEKLY;
  const firstName = profile?.displayName?.split(" ")[0] || "Étudiant";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Bonjour" : hour < 18 ? "Bon après-midi" : "Bonsoir";

  const STATS = [
    {
      label: "Exercices complétés",
      value: progress?.exercisesCompleted || 0,
      icon: Dumbbell,
      color: "bg-indigo-50 text-indigo-600",
      sub: "total",
    },
    {
      label: "Score moyen",
      value: progress?.averageScore ? `${progress.averageScore}%` : "–",
      icon: Trophy,
      color: "bg-yellow-50 text-yellow-600",
      sub: "sur tes simulations",
    },
    {
      label: "Série en cours",
      value: `${progress?.streak || 0} 🔥`,
      icon: Flame,
      color: "bg-orange-50 text-orange-600",
      sub: "jours consécutifs",
    },
    {
      label: "Simulations",
      value: progress?.simulationsCompleted || 0,
      icon: Clock,
      color: "bg-green-50 text-green-600",
      sub: "examens passés",
    },
  ];

  const QUICK_ACTIONS = [
    { href: "/exams", label: "Analyser les sujets", icon: Target, desc: "Voir les thèmes probables" },
    { href: "/exercises", label: "Faire des exercices", icon: Dumbbell, desc: "Entraîne-toi maintenant" },
    { href: "/simulation", label: "Simuler un examen", icon: Clock, desc: "Condition réelle" },
    { href: "/planning", label: "Mon planning", icon: Calendar, desc: "Plan 7 ou 30 jours" },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            {greeting}, {firstName} 👋
          </h1>
          <p className="text-gray-500 mt-1">
            {profile?.examType
              ? `Tu prépares : ${profile.examType}`
              : "Configure ton concours dans les paramètres"}
          </p>
        </div>
        {profile?.plan === "free" && (
          <Link
            href="/pricing"
            className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl gradient-bg text-white text-sm font-semibold"
          >
            <TrendingUp className="w-4 h-4" />
            Passer Pro
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map((stat) => (
          <div key={stat.label} className="card">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-extrabold text-gray-900">{stat.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{stat.label}</div>
            <div className="text-xs text-gray-400">{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="card">
        <h2 className="font-bold text-gray-900 mb-4">Progression cette semaine</h2>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={weeklyData}>
            <defs>
              <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }}
            />
            <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2} fill="url(#scoreGrad)" name="Score %" />
            <Area type="monotone" dataKey="exercises" stroke="#a855f7" strokeWidth={2} fill="none" name="Exercices" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="font-bold text-gray-900 mb-4">Actions rapides</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {QUICK_ACTIONS.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="card hover:shadow-md hover:border-indigo-200 transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center mb-3 group-hover:gradient-bg transition-all">
                <action.icon className="w-5 h-5 text-indigo-600 group-hover:text-white transition-colors" />
              </div>
              <div className="font-semibold text-gray-900 text-sm">{action.label}</div>
              <div className="text-xs text-gray-400 mt-0.5">{action.desc}</div>
              <ArrowRight className="w-4 h-4 text-gray-300 mt-2 group-hover:text-indigo-500 transition-colors" />
            </Link>
          ))}
        </div>
      </div>

      {/* Recent simulations */}
      {recentSims.length > 0 && (
        <div>
          <h2 className="font-bold text-gray-900 mb-4">Dernières simulations</h2>
          <div className="card p-0 overflow-hidden">
            {recentSims.map((sim, i) => (
              <div
                key={sim.id}
                className={`flex items-center justify-between px-6 py-4 ${i < recentSims.length - 1 ? "border-b border-gray-50" : ""}`}
              >
                <div>
                  <div className="font-medium text-sm text-gray-900">{sim.examType}</div>
                  <div className="text-xs text-gray-400">
                    {sim.completedAt ? formatDate(sim.completedAt) : "–"} ·{" "}
                    {sim.totalQuestions} questions
                  </div>
                </div>
                <div
                  className={`text-lg font-extrabold ${
                    sim.score >= 70 ? "text-green-600" : sim.score >= 50 ? "text-yellow-600" : "text-red-500"
                  }`}
                >
                  {sim.score}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {recentSims.length === 0 && !loadingData && (
        <div className="card text-center py-12">
          <BookOpen className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">Aucune simulation encore</p>
          <p className="text-gray-400 text-sm mb-4">Lance ta première simulation pour voir tes résultats ici</p>
          <Link
            href="/simulation"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl gradient-bg text-white text-sm font-semibold"
          >
            Démarrer une simulation
          </Link>
        </div>
      )}
    </div>
  );
}
