"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { SujetForm } from "../../SujetForm";
import type { ExamSubject } from "@/types";
import toast from "react-hot-toast";

export default function EditSujetPage() {
  const { user } = useAuth();
  const { id } = useParams<{ id: string }>();
  const [subject, setSubject] = useState<ExamSubject | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !id) return;
    (async () => {
      try {
        const token = await user.getIdToken();
        const res = await fetch(`/api/admin/sujets/${id}`, { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) throw new Error("Sujet introuvable");
        setSubject(await res.json());
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Erreur");
      } finally {
        setLoading(false);
      }
    })();
  }, [user, id]);

  if (loading) return <div className="card text-center py-12 text-gray-400">Chargement…</div>;
  if (!subject) return <div className="card text-center py-12 text-gray-400">Sujet introuvable.</div>;

  return <SujetForm mode={{ kind: "edit", id, initial: subject }} />;
}
