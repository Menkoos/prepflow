import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "./firebase-admin";
import { isAdminEmail } from "./admin";

export async function requireAdmin(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) {
    return { error: NextResponse.json({ error: "Non authentifié" }, { status: 401 }) };
  }
  const decoded = await verifyToken(token);
  if (!decoded) {
    return { error: NextResponse.json({ error: "Token invalide" }, { status: 401 }) };
  }
  if (!isAdminEmail(decoded.email)) {
    return { error: NextResponse.json({ error: "Accès administrateur requis" }, { status: 403 }) };
  }
  return { decoded };
}
