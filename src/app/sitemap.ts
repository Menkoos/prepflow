import type { MetadataRoute } from "next";
import { getAllSubjects } from "@/lib/subjects";
import { getAllCourses } from "@/lib/courses";

const BASE = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/pricing",
    "/demo",
    "/sujets",
    "/cours",
    "/login",
    "/signup",
  ].map((path) => ({
    url: `${BASE}${path}`,
    lastModified: new Date(),
    changeFrequency:
      path === "/sujets" || path === "/cours" ? ("daily" as const) : ("weekly" as const),
    priority: path === "" ? 1 : 0.7,
  }));

  let subjectRoutes: MetadataRoute.Sitemap = [];
  let courseRoutes: MetadataRoute.Sitemap = [];
  try {
    const [subjects, courses] = await Promise.all([getAllSubjects(), getAllCourses()]);
    subjectRoutes = subjects
      .filter((s) => s.statement && s.correction)
      .map((s) => ({
        url: `${BASE}/sujets/${s.id}`,
        lastModified: new Date(s.createdAt),
        changeFrequency: "monthly" as const,
        priority: 0.8,
      }));
    courseRoutes = courses.map((c) => ({
      url: `${BASE}/cours/${c.id}`,
      lastModified: new Date(c.createdAt),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }));
  } catch {
    // Fallback silencieux
  }

  return [...staticRoutes, ...subjectRoutes, ...courseRoutes];
}
