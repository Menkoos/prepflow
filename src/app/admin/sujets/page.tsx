"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Edit, Trash2, CheckCircle2, FileText, RefreshCw, Search } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { cn, getDifficultyColor } from "@/lib/utils";
import type { ExamSubject } from "@/types";
import toast from "react-hot-toast";

export default function AdminSujetsPage() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<ExamSubject[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);

  async function load() {
    if (!user) return;
    setLoading(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/admin/sujets", { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("Erreur");
      const { subjects } = await res.json();
      setSubjects(subjects);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setLoading(false);
    }
  }

  async function remove(id: string) {
    if (!user) return;
    try {
      const token = await user.getIdToken();
      const res = await fetch(`/api/admin/sujets/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Erreur");
      toast.success("Sujet supprimé");
      setSubjects((s) => s.filter((x) => x.id !== id));
      setConfirmId(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    }
  }

  useEffect(() => { if (user) load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [user]);

  const filtered = subjects.filter((s) => {
    const q = search.toLowerCase();
    return !q ||
      s.subject.toLowerCase().includes(q) ||
      s.examType.toLowerCase().includes(q) ||
      s.topics.some((t) => t.toLowerCase().includes(q));
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Bibliothèque sujets</h1>
          <p className="text-gray-500 text-sm mt-1">{subjects.length} sujets · {subjects.filter((s) => s.statement && s.correction).length} avec corrigé</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={load}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 text-sm font-medium hover:bg-gray-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <Link href="/admin/sujets/new" className="flex items-center gap-2 px-4 py-2 rounded-lg gradient-bg text-white text-sm font-semibold">
            <Plus className="w-4 h-4" /> Nouveau sujet
          </Link>
        </div>
      </div>

      <div className="card p-3">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Recherche…"
            className="input-field pl-9 py-2"
          />
        </div>
      </div>

      {loading && subjects.length === 0 ? (
        <div className="card text-center py-12 text-gray-400">Chargement…</div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-12">
          <FileText className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 mb-3">Aucun sujet en base.</p>
          <Link href="/admin/sujets/new" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg gradient-bg text-white text-sm font-semibold">
            <Plus className="w-4 h-4" /> Créer le premier
          </Link>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr className="text-left text-xs font-semibold text-gray-500 uppercase">
                <th className="px-4 py-3">Année</th>
                <th className="px-4 py-3">Examen</th>
                <th className="px-4 py-3">Sujet</th>
                <th className="px-4 py-3">Difficulté</th>
                <th className="px-4 py-3">Corrigé</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => {
                const hasCorrection = !!(s.statement && s.correction);
                return (
                  <tr key={s.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3 font-bold text-indigo-600">{s.year}</td>
                    <td className="px-4 py-3 text-gray-700 max-w-xs truncate">{s.examType}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{s.subject}</td>
                    <td className="px-4 py-3">
                      <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", getDifficultyColor(s.difficulty))}>
                        {s.difficulty}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {hasCorrection ? (
                        <span className="text-xs text-green-700 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Oui</span>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/sujets/${s.id}/edit`}
                          className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-indigo-600"
                          title="Modifier"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => confirmId === s.id ? remove(s.id) : setConfirmId(s.id)}
                          className={cn(
                            "p-1.5 rounded-lg",
                            confirmId === s.id
                              ? "bg-red-600 text-white"
                              : "text-gray-500 hover:bg-red-50 hover:text-red-600"
                          )}
                          title={confirmId === s.id ? "Confirmer" : "Supprimer"}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
