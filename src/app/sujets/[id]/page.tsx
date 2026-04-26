import Link from "next/link";
import { notFound } from "next/navigation";
import { Brain, ArrowLeft, BookOpen, FileText, CheckCircle2, AlertCircle, ExternalLink } from "lucide-react";
import { getSubject } from "@/lib/subjects";
import { cn, getDifficultyColor } from "@/lib/utils";
import { SubjectTabs } from "./SubjectTabs";
import { PrintButton } from "./PrintButton";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const s = await getSubject(params.id);
  if (!s) return { title: "Sujet introuvable — PrepGenius" };
  return {
    title: `${s.subject} (${s.year}) — ${s.examType} | PrepGenius`,
    description: `Énoncé et corrigé du sujet ${s.subject} (${s.year}) — ${s.examType}.`,
  };
}

export default async function SubjectPage({ params }: { params: { id: string } }) {
  const subject = await getSubject(params.id);
  if (!subject) notFound();

  const hasContent = !!(subject.statement || subject.correction);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-gray-900">PrepGenius</span>
          </Link>
          <Link href="/sujets" className="text-sm text-gray-500 flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" /> Tous les sujets
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-500 flex items-center gap-2">
          <Link href="/sujets" className="hover:text-indigo-600 flex items-center gap-1">
            <BookOpen className="w-3.5 h-3.5" /> Sujets
          </Link>
          <span>/</span>
          <span className="text-gray-900 truncate">{subject.subject}</span>
        </nav>

        {/* Header sujet */}
        <div className="card">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                <span className="font-bold text-indigo-600">{subject.year}</span>
                <span>·</span>
                <span>{subject.examType}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-3">
                {subject.subject}
              </h1>
              <p className="text-sm text-gray-500">{subject.source}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className={cn("px-3 py-1 rounded-full text-xs font-medium", getDifficultyColor(subject.difficulty))}>
                {subject.difficulty}
              </span>
              {subject.statement && subject.correction && (
                <span className="text-xs px-3 py-1 rounded-full bg-green-50 text-green-700 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Avec corrigé
                </span>
              )}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="text-xs font-semibold text-gray-500 mb-2">THÈMES ABORDÉS</div>
            <div className="flex flex-wrap gap-2">
              {subject.topics.map((t) => (
                <span key={t} className="text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 font-medium">
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-3 items-center">
            {hasContent && <PrintButton />}
            {subject.pdfUrl && (
              <a
                href={subject.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="no-print inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-indigo-200 text-indigo-700 text-sm font-semibold hover:bg-indigo-50 transition"
              >
                <ExternalLink className="w-4 h-4" />
                PDF officiel
              </a>
            )}
          </div>
        </div>

        {/* Contenu */}
        {hasContent ? (
          <SubjectTabs statement={subject.statement} correction={subject.correction} />
        ) : (
          <div className="card text-center py-12 border-2 border-dashed border-gray-200 bg-white">
            <AlertCircle className="w-10 h-10 text-amber-400 mx-auto mb-3" />
            <p className="font-semibold text-gray-900 mb-1">Énoncé détaillé pas encore disponible</p>
            <p className="text-sm text-gray-500 max-w-md mx-auto mb-4">
              Ce sujet est référencé pour l'analyse de probabilités, mais l'énoncé complet n'a pas
              encore été ajouté à la base. La source officielle reste : <strong>{subject.source}</strong>.
            </p>
            <Link href="/sujets" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-900 text-white text-sm font-semibold">
              Voir d'autres sujets
            </Link>
          </div>
        )}

        {/* CTA */}
        <div className="card bg-gradient-to-br from-indigo-600 to-purple-600 text-white">
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 flex-shrink-0 mt-0.5 opacity-80" />
            <div>
              <div className="font-bold mb-1">Tu prépares {subject.examType.split(" - ")[0]} ?</div>
              <p className="text-sm text-indigo-100 mb-3">
                Lance une analyse IA des thèmes les plus probables et génère des exercices d'entraînement personnalisés.
              </p>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-indigo-700 text-sm font-semibold hover:bg-gray-50"
              >
                Commencer gratuitement
              </Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-100 py-8 px-4 text-center text-xs text-gray-400 bg-white">
        Référencé à des fins pédagogiques. Source officielle : {subject.source}.
      </footer>
    </div>
  );
}
