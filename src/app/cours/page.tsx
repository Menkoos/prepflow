import Link from "next/link";
import { Brain, ArrowLeft, GraduationCap, Sparkles, Plus } from "lucide-react";
import { getAllCourses } from "@/lib/courses";
import { CoursesBrowser } from "./CoursesBrowser";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: "Mini-cours et fiches de révision — PrepGenius",
  description:
    "Mini-cours synthétiques générés par l'IA : à retenir, formules, méthode, pièges et exemple type. BAC, BTS, Sciences Po, PASS, CPGE.",
};

export default async function CoursesPage() {
  const courses = await getAllCourses();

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
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold mb-3">
              <GraduationCap className="w-3.5 h-3.5" /> Fiches de révision
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-2">
              Mini-cours et fiches synthétiques
            </h1>
            <p className="text-gray-500 text-lg max-w-2xl">
              {courses.length > 0 ? `${courses.length} fiches disponibles` : "Bibliothèque en construction"} —
              à retenir, formules, méthode et pièges classiques sur chaque thème.
            </p>
          </div>
          <Link
            href="/cours/creer"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl gradient-bg text-white text-sm font-semibold whitespace-nowrap"
          >
            <Plus className="w-4 h-4" /> Créer un mini-cours
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="card text-center py-16">
            <GraduationCap className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="font-semibold text-gray-900 mb-1">Aucun mini-cours pour le moment.</p>
            <p className="text-sm text-gray-500 mb-4">Les abonnés Pro peuvent en générer depuis leur espace.</p>
            <Link href="/signup" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl gradient-bg text-white text-sm font-semibold">
              <Sparkles className="w-4 h-4" /> Commencer
            </Link>
          </div>
        ) : (
          <CoursesBrowser courses={courses} />
        )}
      </main>

      <footer className="border-t border-gray-100 py-8 px-4 text-center text-xs text-gray-400 bg-white">
        Fiches générées à partir des programmes officiels — l'IA peut faire des erreurs, vérifie toujours avec ton cours.
      </footer>
    </div>
  );
}
