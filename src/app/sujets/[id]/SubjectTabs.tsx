"use client";

import { useState } from "react";
import { FileText, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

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
  const current = tab === "statement" ? statement : correction;

  return (
    <div className="card p-0 overflow-hidden">
      {hasBoth && (
        <div className="flex border-b border-gray-100">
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
        <div className="prose prose-sm sm:prose max-w-none text-gray-800 leading-relaxed">
          {current?.split("\n").map((line, i) => {
            // Mise en forme légère sans dépendance markdown
            if (/^\*\*(.+?)\*\*$/.test(line.trim())) {
              return (
                <p key={i} className="font-bold text-gray-900 mt-4 mb-2">
                  {line.trim().replace(/^\*\*|\*\*$/g, "")}
                </p>
              );
            }
            const formatted = line.split(/(\*\*[^*]+\*\*)/g).map((part, j) => {
              if (/^\*\*.+\*\*$/.test(part)) {
                return <strong key={j}>{part.slice(2, -2)}</strong>;
              }
              return <span key={j}>{part}</span>;
            });
            return (
              <p key={i} className={cn("whitespace-pre-wrap", line.trim() === "" && "h-2")}>
                {formatted}
              </p>
            );
          })}
        </div>
      </div>
    </div>
  );
}
