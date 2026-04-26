"use client";

import { useState } from "react";
import { FileText, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

function renderText(text: string, prefix: string) {
  return text.split("\n").map((line, i) => {
    const formatted = line.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
      /^\*\*.+\*\*$/.test(part)
        ? <strong key={j}>{part.slice(2, -2)}</strong>
        : <span key={j}>{part}</span>
    );
    return (
      <p key={`${prefix}-${i}`} className={cn("whitespace-pre-wrap", line.trim() === "" && "h-2")}>
        {formatted}
      </p>
    );
  });
}

export function SubjectTabs({
  statement,
  correction,
}: {
  statement?: string;
  correction?: string;
}) {
  const [tab, setTab] = useState<"statement" | "correction">(
    statement ? "statement" : "correction"
  );
  const hasBoth = !!statement && !!correction;

  return (
    <div className="card p-0 overflow-hidden print-block">
      {hasBoth && (
        <div className="flex border-b border-gray-100 no-print">
          <button
            onClick={() => setTab("statement")}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition",
              tab === "statement"
                ? "text-indigo-600 border-b-2 border-indigo-600 -mb-px"
                : "text-gray-500 hover:text-gray-900"
            )}
          >
            <FileText className="w-4 h-4" /> Énoncé
          </button>
          <button
            onClick={() => setTab("correction")}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition",
              tab === "correction"
                ? "text-green-600 border-b-2 border-green-600 -mb-px"
                : "text-gray-500 hover:text-gray-900"
            )}
          >
            <CheckCircle2 className="w-4 h-4" /> Corrigé
          </button>
        </div>
      )}

      <div className="p-6 sm:p-8">
        <div className="prose prose-sm sm:prose max-w-none text-gray-800 leading-relaxed print-section">
          {/* Énoncé : visible quand l'onglet est actif OU à l'impression */}
          {statement && (
            <div className={cn(tab === "statement" ? "" : "hidden", "print:block")}>
              <h2 className="hidden print:block font-bold mb-4 text-gray-900">Énoncé</h2>
              {renderText(statement, "s")}
            </div>
          )}

          {/* Saut de page entre énoncé et corrigé à l'impression */}
          {hasBoth && <div className="hidden print:block print-page-break" />}

          {/* Corrigé */}
          {correction && (
            <div className={cn(tab === "correction" ? "" : "hidden", "print:block")}>
              <h2 className="hidden print:block font-bold mt-6 mb-4 text-gray-900">Corrigé</h2>
              {renderText(correction, "c")}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
