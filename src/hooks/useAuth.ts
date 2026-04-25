"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuthContext } from "@/providers/AuthProvider";

export function useAuth(redirectIfUnauthenticated = false) {
  const { user, profile, loading, login, signup, loginWithGoogle, logout, refreshProfile } =
    useAuthContext();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user && redirectIfUnauthenticated) {
      router.push("/login");
    }
  }, [user, loading, redirectIfUnauthenticated, router]);

  return { user, profile, loading, login, signup, loginWithGoogle, logout, refreshProfile };
}

export function useRequireAuth() {
  return useAuth(true);
}
