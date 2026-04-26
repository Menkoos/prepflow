"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users, BookOpen, Trophy, Calendar, TrendingUp, Sparkles, RefreshCw,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import toast from "react-hot-toast";

interface Stats {
  users: { total: number; withExamType: number; byPlan: { free: number; pro: number; elite: number } };
  subjects: { total: number; withCorrection: number; aiAdded: number };
  activity: { simulations: number; revisionPlans: number };
  revenue: { mrr: number; arr: number };
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!user) return;
    setLoading(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/admin/stats", { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error((await res.json()).error || "Erreur");
      setStats(await res.json());
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur de chargement");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { if (user) load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [user]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Vue d'ensemble</h1>
          <p className="text-gray-500 text-sm mt-1">Statistiques en temps réel.</p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm font-medium hover:bg-gray-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Rafraîchir
        </button>
      </div>

      {loading && !stats ? (
        <div className="card text-center py-16 text-gray-400">Chargement…</div>
      ) : !stats ? (
        <div className="card text-center py-16 text-gray-400">Données indisponibles.</div>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KPI icon={Users} label="Utilisateurs" value={stats.users.total} sub={`${stats.users.withExamType} avec examen`} color="bg-indigo-50 text-indigo-600" />
            <KPI icon={Sparkles} label="MRR" value={`${stats.revenue.mrr} €`} sub={`ARR ${stats.revenue.arr} €`} color="bg-green-50 text-green-600" />
            <KPI icon={BookOpen} label="Sujets" value={stats.subjects.total} sub={`${stats.subjects.withCorrection} avec corrigé`} color="bg-purple-50 text-purple-600" />
            <KPI icon={Trophy} label="Simulations" value={stats.activity.simulations} sub={`${stats.activity.revisionPlans} plans actifs`} color="bg-yellow-50 text-yellow-600" />
          </div>

          {/* Plans */}
          <div className="card">
            <h2 className="font-bold text-gray-900 mb-4">Répartition des plans</h2>
            <div className="space-y-3">
              {(["free", "pro", "elite"] as const).map((p) => {
                const count = stats.users.byPlan[p];
                const pct = stats.users.total > 0 ? Math.round((count / stats.users.total) * 100) : 0;
                return (
                  <div key={p}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="font-medium capitalize">{p}</span>
                      <span className="text-gray-500">{count} ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${p === "elite" ? "bg-yellow-400" : p === "pro" ? "bg-indigo-500" : "bg-gray-300"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick actions */}
          <div className="grid sm:grid-cols-2 gap-4">
            <Link href="/admin/sujets" className="card hover:shadow-md hover:border-indigo-200 transition-all">
              <BookOpen className="w-6 h-6 text-indigo-500 mb-2" />
              <div className="font-bold text-gray-900">Gérer la bibliothèque</div>
              <p className="text-sm text-gray-500 mt-1">Ajouter, modifier, supprimer des sujets et corrigés.</p>
            </Link>
            <Link href="/admin/users" className="card hover:shadow-md hover:border-indigo-200 transition-all">
              <Users className="w-6 h-6 text-indigo-500 mb-2" />
              <div className="font-bold text-gray-900">Gérer les utilisateurs</div>
              <p className="text-sm text-gray-500 mt-1">Voir la liste, les plans, l'activité récente.</p>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

function KPI({
  icon: Icon, label, value, sub, color,
}: {
  icon: typeof Users; label: string; value: string | number; sub: string; color: string;
}) {
  return (
    <div className="card">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-2 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="text-2xl font-extrabold text-gray-900">{value}</div>
      <div className="text-xs text-gray-500 mt-0.5">{label}</div>
      <div className="text-xs text-gray-400">{sub}</div>
    </div>
  );
}
