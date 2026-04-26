"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Shield, BarChart3, BookOpen, Users, ArrowLeft, ShieldOff,
} from "lucide-react";
import { useRequireAuth } from "@/hooks/useAuth";
import { isAdminEmail } from "@/lib/admin";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Vue d'ensemble", icon: BarChart3 },
  { href: "/admin/sujets", label: "Bibliothèque sujets", icon: BookOpen },
  { href: "/admin/users", label: "Utilisateurs", icon: Users },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useRequireAuth();
  const pathname = usePathname();
  const router = useRouter();

  const allowed = !loading && user && isAdminEmail(user.email);

  useEffect(() => {
    if (!loading && user && !isAdminEmail(user.email)) {
      router.replace("/dashboard");
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex items-center gap-3 text-gray-500">
          <Shield className="w-6 h-6 animate-pulse" /> Vérification…
        </div>
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="card text-center max-w-md">
          <ShieldOff className="w-12 h-12 text-red-400 mx-auto mb-3" />
          <h1 className="text-xl font-bold text-gray-900 mb-1">Accès refusé</h1>
          <p className="text-sm text-gray-500 mb-4">
            Cette zone est réservée aux administrateurs. Si tu penses que c'est une erreur,
            vérifie que ton email est bien dans <code>ADMIN_EMAILS</code>.
          </p>
          <Link href="/dashboard" className="text-indigo-600 font-semibold text-sm hover:underline">
            ← Retour au dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="hidden md:flex w-60 flex-col bg-gray-900 text-gray-100 fixed left-0 top-0 bottom-0">
        <div className="p-5 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-indigo-400" />
            <span className="font-bold">Admin</span>
          </div>
          <div className="text-xs text-gray-500 mt-1 truncate">{user?.email}</div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition",
                pathname === n.href
                  ? "bg-indigo-600 text-white"
                  : "text-gray-300 hover:bg-gray-800"
              )}
            >
              <n.icon className="w-4 h-4" />
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="p-3 border-t border-gray-800">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" /> Retour au site
          </Link>
        </div>
      </aside>

      <div className="md:hidden bg-gray-900 text-white p-3 flex items-center gap-2 sticky top-0 z-20">
        <Shield className="w-5 h-5 text-indigo-400" />
        <span className="font-bold flex-1">Admin</span>
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={cn(
              "p-2 rounded-lg",
              pathname === n.href ? "bg-indigo-600" : "text-gray-400"
            )}
          >
            <n.icon className="w-4 h-4" />
          </Link>
        ))}
      </div>

      <main className="flex-1 md:ml-60">
        <div className="p-4 sm:p-8">{children}</div>
      </main>
    </div>
  );
}
