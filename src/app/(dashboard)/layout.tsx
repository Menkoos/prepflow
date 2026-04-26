"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Dumbbell,
  Clock,
  Calendar,
  Settings,
  Brain,
  LogOut,
  Crown,
  Library,
  Shield,
  Camera,
  GraduationCap,
} from "lucide-react";
import { useRequireAuth } from "@/hooks/useAuth";
import { isAdminEmail } from "@/lib/admin";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/exams", label: "Sujets & Analyses", icon: BookOpen },
  { href: "/exercises", label: "Exercices", icon: Dumbbell },
  { href: "/simulation", label: "Simulation", icon: Clock },
  { href: "/aide-photo", label: "Aide par photo", icon: Camera },
  { href: "/cours", label: "Mini-cours", icon: GraduationCap },
  { href: "/planning", label: "Plan de révision", icon: Calendar },
  { href: "/sujets", label: "Bibliothèque sujets", icon: Library },
  { href: "/settings", label: "Paramètres", icon: Settings },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, profile, loading, logout } = useRequireAuth();
  const pathname = usePathname();
  const router = useRouter();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center animate-pulse">
            <Brain className="w-7 h-7 text-white" />
          </div>
          <p className="text-gray-500 text-sm">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-white border-r border-gray-100 fixed left-0 top-0 bottom-0">
        <div className="p-6 border-b border-gray-100">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-gray-900">PrepGenius</span>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition",
                pathname === item.href
                  ? "gradient-bg text-white shadow-sm"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100 space-y-2">
          {isAdminEmail(user?.email) && (
            <Link
              href="/admin"
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 transition"
            >
              <Shield className="w-4 h-4" />
              Espace admin
            </Link>
          )}
          {profile?.plan === "free" && (
            <Link
              href="/pricing"
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-indigo-50 text-indigo-700 text-sm font-semibold hover:bg-indigo-100 transition"
            >
              <Crown className="w-4 h-4" />
              Passer Pro
            </Link>
          )}
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-white text-xs font-bold">
              {(profile?.displayName || user.email || "?")[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-gray-900 truncate">
                {profile?.displayName || "Étudiant"}
              </div>
              <div className="text-xs text-gray-400 capitalize">{profile?.plan || "free"}</div>
            </div>
            <button
              onClick={async () => { await logout(); router.push("/"); }}
              className="text-gray-400 hover:text-gray-600 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b border-gray-100 px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg gradient-bg flex items-center justify-center">
            <Brain className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-gray-900">PrepGenius</span>
        </Link>
        <div className="flex items-center gap-2">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "p-2 rounded-lg",
                pathname === item.href ? "text-indigo-600 bg-indigo-50" : "text-gray-400"
              )}
            >
              <item.icon className="w-4 h-4" />
            </Link>
          ))}
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 md:ml-64 pt-14 md:pt-0">
        <div className="p-4 sm:p-8">{children}</div>
      </main>
    </div>
  );
}
