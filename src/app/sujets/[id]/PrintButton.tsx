"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="no-print inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition"
      title="Ouvrir la boîte d'impression — choisis 'Enregistrer en PDF' pour télécharger"
    >
      <Printer className="w-4 h-4" /> Télécharger en PDF
    </button>
  );
}
