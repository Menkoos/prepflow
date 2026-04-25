"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, FileText, CheckCircle2, ArrowRight } from "lucide-react";
import type { ExamSubject } from "@/types";
import { cn, getDifficultyColor } from "@/lib/utils";

export function SubjectsBrowser({ subjects }: { subjects: ExamSubject[] }) {
  const [search, setSearch] = useState("");
  const [examFilter, setExamFilter] = useState<string>("");
  const [yearFilter, setYearFilter] = useState<string>("");
  const [withCorrectionOnly, setWithCorrectionOnly] = useState(false);

  const examTypes = useMemo(
    () => Array.from(new Set(subjects.map((s) => s.examType))).sort(),
    [subjects]
  );
  const years = useMemo(
    () => Array.from(new Set(subjects.map((s) => s.year))).sort((a, b) => b - a),
    [subjects]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subjects
      .filter((s) => !examFilter || s.examType === examFilter)
      .filter((s) => !yearFilter || s.year === Number(yearFilter))
      .filter((s) => !withCorrectionOnly || (s.statement && s.correction))
      .filter((s) =>
        !q ||
        s.subject.toLowerCase().includes(q) ||
        s.examType.toLowerCase().includes(q) ||
        s.topics.some((t) => t.toLowerCase().includes(q))
      )
      .sort((a, b) => b.year - a.year);
  }, [subjects, search, examFilter, yearFilter, withCorrectionOnly]);

  const reset = () => {
    setSearch(""); setExamFilter(""); setYearFilter(""); setWithCorrectionOnly(false);
  };

  return (
    <>
      {/* Filtres */}
      <div className="card space-y-4">
        <div className="grid sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Recherche par thème, matière..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9 py-2"
            />
          </div>
          <select value={examFilter} onChange={(e) => setExamFilter(e.target.value)} className="input-field py-2">
            <option value="">Tous les examens</option>
            {examTypes.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
          <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className="input-field py-2">
            <option value="">Toutes les années</option>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={withCorrectionOnly}
              onChange={(e) => setWithCorrectionOnly(e.target.checked)}
              className="accent-indigo-600 w-4 h-4"
            />
            Seulement les sujets avec corrigé
          </label>
          <div className="text-sm text-gray-500">
            {filtered.length} sujet{filtered.length > 1 ? "s" : ""} trouvé{filtered.length > 1 ? "s" : ""}
            {(search || examFilter || yearFilter || withCorrectionOnly) && (
              <button onClick={reset} className="ml-3 text-indigo-600 hover:underline">Réinitialiser</button>
            )}
          </div>
        </div>
      </div>

      {/* Liste */}
      {filtered.length === 0 ? (
        <div className="card text-center py-16">
          <FileText className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500">Aucun sujet ne correspond à ces critères.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((s) => {
            const hasCorrection = !!(s.statement && s.correction);
            return (
              <Link
                key={s.id}
                href={`/sujets/${s.id}`}
                className="card hover:shadow-md hover:border-indigo-200 transition-all group flex flex-col"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-indigo-600">{s.year}</span>
                  {hasCorrection && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-50 text-green-700 font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Corrigé
                    </span>
                  )}
                </div>
                <div className="text-xs text-gray-400 mb-1 line-clamp-1">{s.examType}</div>
                <h3 className="font-bold text-gray-900 mb-2 line-clamp-2">{s.subject}</h3>
                <div className="flex flex-wrap gap-1 mb-3 flex-1">
                  {s.topics.slice(0, 3).map((t) => (
                    <span key={t} className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className={cn("px-2 py-0.5 rounded-full font-medium", getDifficultyColor(s.difficulty))}>
                    {s.difficulty}
                  </span>
                  <span className="text-indigo-600 font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
                    Voir <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
