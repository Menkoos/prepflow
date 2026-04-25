"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { doc, updateDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { deleteUser } from "firebase/auth";
import { db, auth } from "@/lib/firebase";
import { useRequireAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { EXAM_TYPES } from "@/types";
import { User, Save, CreditCard, Trash2, Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

export default function SettingsPage() {
  const { user, profile, refreshProfile } = useRequireAuth();
  const { plan, planData } = useSubscription();
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [examType, setExamType] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || "");
      setExamType(profile.examType || "");
      setTargetDate(profile.targetDate || "");
    }
  }, [profile]);

  async function save() {
    if (!user) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, "users", user.uid), {
        displayName,
        examType: examType || null,
        targetDate: targetDate || null,
        updatedAt: serverTimestamp(),
      });
      await refreshProfile();
      toast.success("Profil mis à jour");
    } catch {
      toast.error("Erreur lors de la sauvegarde");
    } finally {
      setSaving(false);
    }
  }

  async function openPortal() {
    if (!user) return;
    setPortalLoading(true);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/stripe/portal", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur");
      window.location.href = data.url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
      setPortalLoading(false);
    }
  }

  async function deleteAccount() {
    if (!user) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 5000);
      return;
    }
    try {
      await deleteDoc(doc(db, "users", user.uid));
      await deleteUser(auth.currentUser!);
      toast.success("Compte supprimé");
      router.push("/");
    } catch (err) {
      toast.error("Erreur — reconnecte-toi puis réessaie");
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Paramètres</h1>
        <p className="text-gray-500 text-sm mt-1">Gère ton profil et ton abonnement.</p>
      </div>

      {/* Profil */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2 text-gray-900 font-bold">
          <User className="w-4 h-4" /> Profil
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
          <input value={user?.email || ""} disabled className="input-field bg-gray-50 text-gray-500" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Prénom / nom affiché</label>
          <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="input-field" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Examen préparé</label>
          <select value={examType} onChange={(e) => setExamType(e.target.value)} className="input-field">
            <option value="">-- Aucun --</option>
            {EXAM_TYPES.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Date prévue de l'examen</label>
          <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} className="input-field" />
        </div>
        <button
          onClick={save}
          disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-bg text-white font-semibold disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? "Sauvegarde..." : "Enregistrer"}
        </button>
      </div>

      {/* Abonnement */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2 text-gray-900 font-bold">
          <CreditCard className="w-4 h-4" /> Abonnement
        </div>
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
          <div>
            <div className="text-xs text-gray-400">Plan actuel</div>
            <div className="text-lg font-bold text-gray-900 capitalize flex items-center gap-2">
              {plan === "elite" && <Crown className="w-4 h-4 text-yellow-500" />}
              {planData?.name}
            </div>
          </div>
          {plan === "free" ? (
            <Link href="/pricing" className="px-4 py-2 rounded-xl gradient-bg text-white text-sm font-semibold">
              Passer Pro
            </Link>
          ) : (
            <button
              onClick={openPortal}
              disabled={portalLoading}
              className="px-4 py-2 rounded-xl border-2 border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-50 disabled:opacity-50"
            >
              {portalLoading ? "Chargement..." : "Gérer / Annuler"}
            </button>
          )}
        </div>
      </div>

      {/* Zone danger */}
      <div className="card border-2 border-red-100 space-y-4">
        <div className="flex items-center gap-2 text-red-600 font-bold">
          <Trash2 className="w-4 h-4" /> Zone dangereuse
        </div>
        <p className="text-sm text-gray-600">
          La suppression de ton compte est <strong>irréversible</strong>. Tes simulations, exercices et plans seront perdus.
        </p>
        <button
          onClick={deleteAccount}
          className={cn(
            "px-5 py-2.5 rounded-xl font-semibold text-sm transition",
            confirmDelete
              ? "bg-red-600 text-white hover:bg-red-700"
              : "bg-red-50 text-red-600 hover:bg-red-100"
          )}
        >
          {confirmDelete ? "Cliquer à nouveau pour confirmer" : "Supprimer mon compte"}
        </button>
      </div>
    </div>
  );
}
