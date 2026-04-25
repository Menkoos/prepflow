import type { MetadataRoute } from "next";
import { getAllSubjects } from "@/lib/subjects";

const BASE = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/pricing",
    "/demo",
    "/sujets",
    "/login",
    "/signup",
  ].map((path) => ({
    url: `${BASE}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "/sujets" ? ("daily" as const) : ("weekly" as const),
    priority: path === "" ? 1 : 0.7,
  }));

  let subjectRoutes: MetadataRoute.Sitemap = [];
  try {
    const subjects = await getAllSubjects();
    subjectRoutes = subjects.map((s) => ({
      url: `${BASE}/sujets/${s.id}`,
      lastModified: new Date(s.createdAt),
      changeFrequency: "monthly" as const,
      priority: s.statement && s.correction ? 0.8 : 0.5,
    }));
  } catch {
    // Fallback silencieux si l'accès aux sujets échoue
  }

  return [...staticRoutes, ...subjectRoutes];
}
