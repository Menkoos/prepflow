"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Save, ArrowLeft, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { EXAM_TYPES } from "@/types";
import type { ExamSubject } from "@/types";
import toast from "react-hot-toast";

type Mode = { kind: "create" } | { kind: "edit"; id: string; initial: ExamSubject };

export function SujetForm({ mode }: { mode: Mode }) {
  const { user } = useAuth();
  const router = useRouter();
  const init = mode.kind === "edit" ? mode.initial : null;

  const [examType, setExamType] = useState(init?.examType || "");
  const [year, setYear] = useState(init?.year || new Date().getFullYear());
  const [subject, setSubject] = useState(init?.subject || "");
  const [topicsRaw, setTopicsRaw] = useState((init?.topics || []).join(", "));
  const [difficulty, setDifficulty] = useState<"facile" | "moyen" | "difficile">(init?.difficulty || "moyen");
  const [source, setSource] = useState(init?.source || "");
  const [statement, setStatement] = useState(init?.statement || "");
  const [correction, setCorrection] = useState(init?.correction || "");
  const [pdfUrl, setPdfUrl] = useState(init?.pdfUrl || "");
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (!examType || !subject || !source) return toast.error("Examen, sujet et source sont obligatoires.");

    const topics = topicsRaw.split(",").map((t) => t.trim()).filter(Boolean);
    if (topics.length === 0) return toast.error("Ajoute au moins un thème.");

    setSaving(true);
    try {
      const token = await user.getIdToken();
      const body = {
        examType, year: Number(year), subject, topics, difficulty, source,
        statement: statement || undefined,
        correction: correction || undefined,
        pdfUrl: pdfUrl || undefined,
      };
      const url = mode.kind === "edit" ? `/api/admin/sujets/${mode.id}` : "/api/admin/sujets";
      const res = await fetch(url, {
        method: mode.kind === "edit" ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur");
      toast.success(mode.kind === "edit" ? "Sujet mis à jour" : "Sujet créé");
      router.push("/admin/sujets");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link href="/admin/sujets" className="p-2 rounded-lg hover:bg-gray-100">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-extrabold text-gray-900">
          {mode.kind === "edit" ? "Modifier le sujet" : "Nouveau sujet"}
        </h1>
      </div>

      <div className="card space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Examen *</label>
            <select value={examType} onChange={(e) => setExamType(e.target.value)} className="input-field" required>
              <option value="">-- Sélectionne --</option>
              {EXAM_TYPES.map((e) => <option key={e} value={e}>{e}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Année *</label>
            <input type="number" min={1990} max={new Date().getFullYear() + 1}
              value={year} onChange={(e) => setYear(Number(e.target.value))}
              className="input-field" required />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Matière / Épreuve *</label>
          <input value={subject} onChange={(e) => setSubject(e.target.value)} className="input-field" placeholder="ex: Analyse — Suites" required />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Thèmes (séparés par des virgules) *</label>
          <input value={topicsRaw} onChange={(e) => setTopicsRaw(e.target.value)} className="input-field" placeholder="Suites, Récurrence, Limites" />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Difficulté</label>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as typeof difficulty)} className="input-field">
              <option value="facile">Facile</option>
              <option value="moyen">Moyen</option>
              <option value="difficile">Difficile</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">URL PDF officiel (optionnel)</label>
            <input type="url" value={pdfUrl} onChange={(e) => setPdfUrl(e.target.value)} className="input-field" placeholder="https://..." />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Source / référence *</label>
          <input value={source} onChange={(e) => setSource(e.target.value)} className="input-field" placeholder="Sujet officiel BAC 2024 — Métropole" required />
        </div>
      </div>

      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-gray-900">Énoncé</h2>
          <span className="text-xs text-gray-400">{statement.length} / 20000</span>
        </div>
        <textarea
          value={statement}
          onChange={(e) => setStatement(e.target.value)}
          className="input-field min-h-[200px] font-mono text-sm"
          placeholder="Texte de l'énoncé. Markdown léger supporté : **gras**, sauts de ligne respectés."
        />
      </div>

      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-gray-900">Corrigé</h2>
          <span className="text-xs text-gray-400">{correction.length} / 20000</span>
        </div>
        <textarea
          value={correction}
          onChange={(e) => setCorrection(e.target.value)}
          className="input-field min-h-[200px] font-mono text-sm"
          placeholder="Correction détaillée. **Q1.** ... **Q2.** ..."
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-bg text-white font-semibold disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? "Enregistrement…" : mode.kind === "edit" ? "Mettre à jour" : "Créer le sujet"}
        </button>
        <Link href="/admin/sujets" className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50">
          <X className="w-4 h-4" /> Annuler
        </Link>
      </div>
    </form>
  );
}
