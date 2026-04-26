"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Camera, Upload, Sparkles, Crown, RefreshCw, X, AlertTriangle, Lightbulb,
} from "lucide-react";
import { useRequireAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
type MediaType = (typeof ALLOWED)[number];

export default function PhotoHelpPage() {
  const { user } = useRequireAuth();
  const { isPro } = useSubscription();
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [hint, setHint] = useState("");
  const [solution, setSolution] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function pick(f: File | null) {
    if (!f) return;
    if (!ALLOWED.includes(f.type as MediaType)) {
      return toast.error("Format non supporté. Utilise JPEG, PNG, WEBP ou GIF.");
    }
    if (f.size > MAX_BYTES) {
      return toast.error("Image trop lourde (max 5 Mo).");
    }
    setFile(f);
    setSolution(null);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(f);
  }

  function reset() {
    setFile(null);
    setPreview(null);
    setSolution(null);
    setHint("");
    if (inputRef.current) inputRef.current.value = "";
  }

  async function solve() {
    if (!file || !user) return;
    setLoading(true);
    setSolution(null);
    try {
      const reader = new FileReader();
      const base64: string = await new Promise((resolve, reject) => {
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(",")[1] || "");
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const token = await user.getIdToken();
      const res = await fetch("/api/ai/solve-photo", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          imageBase64: base64,
          mediaType: file.type as MediaType,
          hint: hint || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur");
      setSolution(data.solution);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setLoading(false);
    }
  }

  if (!isPro) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Aide par photo</h1>
          <p className="text-gray-500 text-sm mt-1">Prends en photo ton exercice, l'IA le résout.</p>
        </div>
        <div className="card border-2 border-indigo-200 bg-indigo-50">
          <div className="flex items-start gap-3">
            <Crown className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-gray-900 mb-1">Réservé aux abonnés Pro et Elite</p>
              <p className="text-sm text-gray-600 mb-3">
                Tu prends en photo n'importe quel exercice (DM, livre, énoncé manuscrit) et tu obtiens une résolution étape par étape en quelques secondes.
              </p>
              <Link href="/pricing" className="inline-block px-4 py-2 rounded-xl gradient-bg text-white text-sm font-semibold">
                Passer Pro
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Aide par photo</h1>
        <p className="text-gray-500 text-sm mt-1">
          Photographie un exercice ou un énoncé : l'IA identifie la question et te donne la résolution complète.
        </p>
      </div>

      {!preview ? (
        <label className="card flex flex-col items-center justify-center py-16 border-2 border-dashed border-gray-300 hover:border-indigo-400 cursor-pointer transition">
          <input
            ref={inputRef}
            type="file"
            accept={ALLOWED.join(",")}
            onChange={(e) => pick(e.target.files?.[0] || null)}
            className="hidden"
          />
          <Camera className="w-12 h-12 text-gray-300 mb-3" />
          <div className="font-semibold text-gray-900 mb-1">Importe une photo</div>
          <div className="text-sm text-gray-500 mb-4">JPEG, PNG, WEBP — max 5 Mo</div>
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-900 text-white text-sm font-semibold">
            <Upload className="w-4 h-4" /> Choisir un fichier
          </span>
        </label>
      ) : (
        <div className="space-y-4">
          <div className="card relative">
            <button
              onClick={reset}
              className="absolute top-3 right-3 p-1.5 rounded-lg bg-white/90 backdrop-blur shadow text-gray-500 hover:text-red-600"
              title="Retirer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="rounded-xl overflow-hidden bg-gray-50 max-h-96 flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="Aperçu" className="max-h-96 max-w-full object-contain" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Indication (optionnel)
            </label>
            <input
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              className="input-field"
              placeholder="ex: je n'ai pas compris la Q3 sur les intégrales"
            />
          </div>

          <button
            onClick={solve}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl gradient-bg text-white font-semibold disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? "Analyse en cours…" : "Résoudre cet exercice"}
          </button>
        </div>
      )}

      {solution && (
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center">
              <Lightbulb className="w-4 h-4 text-white" />
            </div>
            <h2 className="font-bold text-gray-900">Résolution</h2>
          </div>
          <div className="prose prose-sm max-w-none text-gray-800 leading-relaxed">
            {solution.split("\n").map((line, i) => {
              const formatted = line.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
                /^\*\*.+\*\*$/.test(part)
                  ? <strong key={j}>{part.slice(2, -2)}</strong>
                  : <span key={j}>{part}</span>
              );
              return (
                <p key={i} className={cn("whitespace-pre-wrap", line.trim() === "" && "h-2")}>
                  {formatted}
                </p>
              );
            })}
          </div>
          <div className="mt-6 flex items-start gap-2 text-xs text-amber-700 bg-amber-50 p-3 rounded-lg border border-amber-200">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p>
              L'IA peut se tromper sur des énoncés ambigus ou peu lisibles. Vérifie toujours la cohérence avec ton cours.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
