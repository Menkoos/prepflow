import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Brain, ArrowLeft, GraduationCap, BookOpen, Sigma, ListChecks, AlertTriangle, Sparkles, Lightbulb,
} from "lucide-react";
import { getCourse } from "@/lib/courses";
import { cn, getDifficultyColor } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { id: string } }) {
  const c = await getCourse(params.id);
  if (!c) return { title: "Mini-cours introuvable — PrepGenius" };
  return {
    title: `${c.topic} — Mini-cours ${c.subject} | PrepGenius`,
    description: c.intro || `Fiche de révision sur ${c.topic} (${c.examType}).`,
  };
}

export default async function CoursePage({ params }: { params: { id: string } }) {
  const course = await getCourse(params.id);
  if (!course) notFound();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-4 py-3 no-print">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-gray-900">PrepGenius</span>
          </Link>
          <Link href="/cours" className="text-sm text-gray-500 flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" /> Tous les cours
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <nav className="text-sm text-gray-500 flex items-center gap-2 no-print">
          <Link href="/cours" className="hover:text-indigo-600 flex items-center gap-1">
            <GraduationCap className="w-3.5 h-3.5" /> Mini-cours
          </Link>
          <span>/</span>
          <span className="text-gray-900 truncate">{course.topic}</span>
        </nav>

        <div className="card">
          <div className="text-xs text-gray-500 mb-2 flex items-center gap-2">
            <span className="font-semibold">{course.examType}</span>
            <span>·</span>
            <span>{course.subject}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-3">{course.topic}</h1>
          <p className="text-gray-600 leading-relaxed">{course.intro}</p>
          <div className="mt-4 flex items-center gap-2">
            <span className={cn("text-xs px-2 py-0.5 rounded-full font-medium", getDifficultyColor(course.level))}>
              Niveau {course.level}
            </span>
          </div>
        </div>

        {/* À retenir */}
        {course.aRetenir.length > 0 && (
          <Section icon={Lightbulb} title="À retenir" color="bg-yellow-50 text-yellow-700">
            <ul className="space-y-2">
              {course.aRetenir.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-gray-800">
                  <span className="text-yellow-500 font-bold mt-0.5">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* Formules */}
        {course.formules.length > 0 && (
          <Section icon={Sigma} title="Formules clés" color="bg-indigo-50 text-indigo-700">
            <ul className="space-y-2">
              {course.formules.map((f, i) => (
                <li key={i} className="bg-gray-50 rounded-lg px-3 py-2 font-mono text-sm text-gray-800">
                  {f}
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* Méthode */}
        {course.methode && (
          <Section icon={ListChecks} title="Méthode" color="bg-purple-50 text-purple-700">
            <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">{course.methode}</p>
          </Section>
        )}

        {/* Pièges */}
        {course.piegesClassiques.length > 0 && (
          <Section icon={AlertTriangle} title="Pièges à éviter" color="bg-red-50 text-red-700">
            <ul className="space-y-2">
              {course.piegesClassiques.map((p, i) => (
                <li key={i} className="flex items-start gap-2 text-gray-800">
                  <span className="text-red-500 font-bold mt-0.5">⚠</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* Exemple-type */}
        {course.exempleType && (
          <Section icon={BookOpen} title="Exemple résolu" color="bg-green-50 text-green-700">
            <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">{course.exempleType}</p>
          </Section>
        )}

        {/* CTA */}
        <div className="card bg-gradient-to-br from-indigo-600 to-purple-600 text-white no-print">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 flex-shrink-0 mt-0.5 opacity-80" />
            <div>
              <div className="font-bold mb-1">Maintenant, entraîne-toi !</div>
              <p className="text-sm text-indigo-100 mb-3">
                Génère des exercices ciblés sur "{course.topic}" pour tester ce que tu viens d'apprendre.
              </p>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-indigo-700 text-sm font-semibold hover:bg-gray-50"
              >
                Démarrer gratuitement
              </Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-100 py-8 px-4 text-center text-xs text-gray-400 bg-white no-print">
        Fiche générée par IA — vérifie toujours avec ton cours officiel.
      </footer>
    </div>
  );
}

function Section({
  icon: Icon, title, color, children,
}: {
  icon: typeof Lightbulb; title: string; color: string; children: React.ReactNode;
}) {
  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-4">
        <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", color)}>
          <Icon className="w-4 h-4" />
        </div>
        <h2 className="font-bold text-gray-900">{title}</h2>
      </div>
      {children}
    </div>
  );
}
