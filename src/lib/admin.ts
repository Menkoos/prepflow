/**
 * Whitelist d'emails admin lue depuis ADMIN_EMAILS (comma-separated).
 * À configurer dans .env.local. Ne jamais hardcoder ici.
 */
export function getAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS || process.env.NEXT_PUBLIC_ADMIN_EMAILS || "";
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return getAdminEmails().includes(email.toLowerCase());
}
