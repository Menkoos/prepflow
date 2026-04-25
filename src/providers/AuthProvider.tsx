"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import type { UserProfile } from "@/types";

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadProfile(uid: string) {
    const ref = doc(db, "users", uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      setProfile(snap.data() as UserProfile);
    }
  }

  async function refreshProfile() {
    if (user) await loadProfile(user.uid);
  }

  useEffect(() => {
    let unsub: (() => void) | undefined;
    try {
      unsub = onAuthStateChanged(auth, async (u) => {
        setUser(u);
        if (u) {
          try { await loadProfile(u.uid); } catch { /* tolère un Firestore absent */ }
        } else {
          setProfile(null);
        }
        setLoading(false);
      });
    } catch (err) {
      // Firebase non configuré (.env.local absent) — la landing publique reste navigable.
      console.warn("Firebase indisponible:", err instanceof Error ? err.message : err);
      setLoading(false);
    }
    return () => { unsub?.(); };
  }, []);

  async function createUserProfile(u: User, name?: string) {
    const ref = doc(db, "users", u.uid);
    const existing = await getDoc(ref);
    if (!existing.exists()) {
      const newProfile: Omit<UserProfile, "createdAt" | "updatedAt"> & {
        createdAt: ReturnType<typeof serverTimestamp>;
        updatedAt: ReturnType<typeof serverTimestamp>;
      } = {
        uid: u.uid,
        email: u.email!,
        displayName: name || u.displayName || "Étudiant",
        photoURL: u.photoURL || undefined,
        plan: "free",
        createdAt: serverTimestamp() as ReturnType<typeof serverTimestamp>,
        updatedAt: serverTimestamp() as ReturnType<typeof serverTimestamp>,
      };
      await setDoc(ref, newProfile);
    }
    await loadProfile(u.uid);
  }

  async function login(email: string, password: string) {
    await signInWithEmailAndPassword(auth, email, password);
  }

  async function signup(email: string, password: string, name: string) {
    const { user: u } = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(u, { displayName: name });
    await createUserProfile(u, name);
  }

  async function loginWithGoogle() {
    const provider = new GoogleAuthProvider();
    const { user: u } = await signInWithPopup(auth, provider);
    await createUserProfile(u);
  }

  async function logout() {
    await signOut(auth);
    setProfile(null);
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, signup, loginWithGoogle, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuthContext doit être utilisé dans AuthProvider");
  return ctx;
}
