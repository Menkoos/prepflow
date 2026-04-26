import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/sujets", "/cours", "/demo", "/pricing", "/login", "/signup"],
        disallow: ["/dashboard", "/exams", "/exercises", "/simulation", "/planning", "/settings", "/aide-photo", "/admin", "/api/"],
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
  };
}
