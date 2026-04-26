import Link from "next/link";
import { Brain, ArrowLeft, BookOpen } from "lucide-react";
import { getAllSubjects } from "@/lib/subjects";
import { SubjectsBrowser } from "./SubjectsBrowser";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Sujets de concours et corrigés — PrepGenius",
  description:
    "Répertoire libre de sujets passés (BAC, BTS, Sciences Po, PASS, CPGE) avec énoncés et corrigés détaillés.",
};

export default async function SujetsPage() {
  const all = await getAllSubjects();
  // Public : on ne montre que les sujets avec énoncé + corrigé.
  // Les autres restent en base pour l'analyse de probabilités sur /exams.
  const subjects = all.filter((s) => s.statement && s.correction);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-gray-900">PrepGenius</span>
          </Link>
          <Link href="/" className="text-sm text-gray-500 flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" /> Accueil
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-10 space-y-8">
        <div>
          <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold mb-3">
            <BookOpen className="w-3.5 h-3.5" /> Bibliothèque libre
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-2">
            Sujets de concours et corrigés
          </h1>
          <p className="text-gray-500 text-lg max-w-2xl">
            {subjects.length} sujets passés référencés — BAC, BTS, Sciences Po, PASS, CPGE et concours de la fonction publique.
            Filtre par examen, année ou matière.
          </p>
        </div>

        <SubjectsBrowser subjects={subjects} />
      </main>

      <footer className="border-t border-gray-100 py-8 px-4 text-center text-xs text-gray-400 bg-white">
        Sujets référencés à des fins pédagogiques. Les énoncés officiels restent la propriété de leurs ayants droit.
      </footer>
    </div>
  );
}
