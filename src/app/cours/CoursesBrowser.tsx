"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, GraduationCap, ArrowRight } from "lucide-react";
import type { MiniCourse } from "@/types";
import { cn, getDifficultyColor } from "@/lib/utils";

export function CoursesBrowser({ courses }: { courses: MiniCourse[] }) {
  const [search, setSearch] = useState("");
  const [examFilter, setExamFilter] = useState("");

  const examTypes = useMemo(
    () => Array.from(new Set(courses.map((c) => c.examType))).sort(),
    [courses]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses
      .filter((c) => !examFilter || c.examType === examFilter)
      .filter((c) =>
        !q ||
        c.topic.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q) ||
        c.examType.toLowerCase().includes(q)
      )
      .sort((a, b) => a.topic.localeCompare(b.topic));
  }, [courses, search, examFilter]);

  return (
    <>
      <div className="card grid sm:grid-cols-3 gap-3">
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Recherche thème, matière..."
            className="input-field pl-9 py-2"
          />
        </div>
        <select value={examFilter} onChange={(e) => setExamFilter(e.target.value)} className="input-field py-2">
          <option value="">Tous les examens</option>
          {examTypes.map((e) => <option key={e} value={e}>{e}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="card text-center py-12">
          <GraduationCap className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500">Aucun mini-cours trouvé.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c) => (
            <Link
              key={c.id}
              href={`/cours/${c.id}`}
              className="card hover:shadow-md hover:border-indigo-200 transition-all group flex flex-col"
            >
              <div className="text-xs text-gray-400 mb-1 line-clamp-1">{c.examType}</div>
              <h3 className="font-bold text-gray-900 mb-1 line-clamp-2">{c.topic}</h3>
              <div className="text-sm text-gray-500 mb-3">{c.subject}</div>
              <p className="text-xs text-gray-500 line-clamp-3 flex-1">{c.intro}</p>
              <div className="flex items-center justify-between mt-3 text-xs">
                <span className={cn("px-2 py-0.5 rounded-full font-medium", getDifficultyColor(c.level))}>
                  {c.level}
                </span>
                <span className="text-indigo-600 font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
                  Lire <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
