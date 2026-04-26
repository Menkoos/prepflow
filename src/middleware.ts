import { NextResponse, type NextRequest } from "next/server";

// Routes API qui exigent un Bearer token (vérifié plus profondément avec Firebase Admin
// dans chaque route). On rejette ici les requêtes sans header Authorization pour
// économiser un appel admin et bloquer le bruit.
const PROTECTED_API_PREFIXES = [
  "/api/ai/",
  "/api/stripe/checkout",
  "/api/stripe/portal",
  "/api/admin/",
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (PROTECTED_API_PREFIXES.some((p) => pathname.startsWith(p))) {
    const auth = req.headers.get("authorization");
    if (!auth?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Authentification requise" }, { status: 401 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/ai/:path*", "/api/stripe/checkout", "/api/stripe/portal", "/api/admin/:path*"],
};
