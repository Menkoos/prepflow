"use client";

import { useEffect, useState } from "react";
import { Search, Crown, RefreshCw, Users as UsersIcon } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { cn, formatDate } from "@/lib/utils";
import toast from "react-hot-toast";

interface AdminUser {
  uid: string;
  email: string;
  displayName: string;
  plan: "free" | "pro" | "elite";
  subscriptionStatus?: string;
  examType?: string;
  createdAt?: string;
}

export default function AdminUsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState<"all" | "free" | "pro" | "elite">("all");

  async function load() {
    if (!user) return;
    setLoading(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/admin/users", { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("Erreur");
      const { users } = await res.json();
      setUsers(users);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { if (user) load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [user]);

  const filtered = users
    .filter((u) => planFilter === "all" || u.plan === planFilter)
    .filter((u) => {
      const q = search.toLowerCase();
      return !q ||
        u.email.toLowerCase().includes(q) ||
        u.displayName?.toLowerCase().includes(q) ||
        u.examType?.toLowerCase().includes(q);
    });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Utilisateurs</h1>
          <p className="text-gray-500 text-sm mt-1">{users.length} comptes au total</p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm font-medium hover:bg-gray-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </button>
      </div>

      <div className="card flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Recherche email, nom, examen…"
            className="input-field pl-9 py-2"
          />
        </div>
        <select value={planFilter} onChange={(e) => setPlanFilter(e.target.value as typeof planFilter)} className="input-field py-2 w-auto">
          <option value="all">Tous les plans</option>
          <option value="free">Free</option>
          <option value="pro">Pro</option>
          <option value="elite">Elite</option>
        </select>
      </div>

      {loading && users.length === 0 ? (
        <div className="card text-center py-12 text-gray-400">Chargement…</div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-12">
          <UsersIcon className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500">Aucun utilisateur ne correspond.</p>
        </div>
      ) : (
        <div className="card p-0 overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-left text-xs font-semibold text-gray-500 uppercase">
                <th className="px-4 py-3">Utilisateur</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Examen</th>
                <th className="px-4 py-3">Inscrit le</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.uid} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-white text-xs font-bold">
                        {(u.displayName || u.email)[0].toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">{u.displayName || "—"}</div>
                        <div className="text-xs text-gray-500">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn(
                      "inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium",
                      u.plan === "elite" ? "bg-yellow-50 text-yellow-700" :
                      u.plan === "pro" ? "bg-indigo-50 text-indigo-700" :
                      "bg-gray-100 text-gray-600"
                    )}>
                      {u.plan === "elite" && <Crown className="w-3 h-3" />}
                      {u.plan}
                    </span>
                    {u.subscriptionStatus && u.plan !== "free" && (
                      <div className="text-xs text-gray-400 mt-0.5">{u.subscriptionStatus}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-700">{u.examType || <span className="text-gray-400">—</span>}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {u.createdAt ? formatDate(u.createdAt) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
