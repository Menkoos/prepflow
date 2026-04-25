"use client";

import { useState } from "react";
import Link from "next/link";
import { sendPasswordResetEmail } from "firebase/auth";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
import { auth } from "@/lib/firebase";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return toast.error("Renseigne ton email.");
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setSent(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.includes("user-not-found")) {
        // On garde le même message pour ne pas révéler quels emails sont enregistrés
        setSent(true);
      } else {
        toast.error("Erreur. Vérifie ton email et réessaie.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="card shadow-xl">
        {sent ? (
          <div className="text-center">
            <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900 mb-2">Vérifie ta boîte mail</h1>
            <p className="text-gray-500 text-sm mb-6">
              Si un compte existe pour <strong>{email}</strong>, un lien de réinitialisation vient d'être envoyé.
              Pense à vérifier les spams.
            </p>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-indigo-600 font-semibold hover:underline"
            >
              <ArrowLeft className="w-4 h-4" /> Retour à la connexion
            </Link>
          </div>
        ) : (
          <>
            <div className="text-center mb-8">
              <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Mot de passe oublié</h1>
              <p className="text-gray-500 text-sm">Renseigne ton email, on t'envoie un lien.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                  placeholder="toi@exemple.fr"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl gradient-bg text-white font-semibold hover:opacity-90 transition disabled:opacity-60"
              >
                <Mail className="w-4 h-4" />
                {loading ? "Envoi..." : "Envoyer le lien"}
              </button>
            </form>

            <p className="text-center text-sm text-gray-500 mt-6">
              <Link href="/login" className="text-indigo-600 font-semibold hover:underline flex items-center justify-center gap-1">
                <ArrowLeft className="w-3 h-3" /> Retour
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
