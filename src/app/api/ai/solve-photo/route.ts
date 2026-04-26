import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { anthropic, CLAUDE_MODEL } from "@/lib/anthropic";
import { adminDb, verifyToken } from "@/lib/firebase-admin";
import type { UserProfile } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const BodySchema = z.object({
  imageBase64: z.string().min(100),
  mediaType: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif"]),
  hint: z.string().max(500).optional(),
});

export async function POST(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace(/^Bearer /, "");
  if (!token) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const decoded = await verifyToken(token);
  if (!decoded) return NextResponse.json({ error: "Token invalide" }, { status: 401 });

  const userSnap = await adminDb.collection("users").doc(decoded.uid).get();
  const profile = userSnap.data() as UserProfile | undefined;
  if (profile?.plan !== "pro" && profile?.plan !== "elite") {
    return NextResponse.json(
      { error: "L'aide par photo est réservée aux abonnés Pro et Elite. Passe au Pro pour débloquer." },
      { status: 402 }
    );
  }

  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Image invalide. Formats acceptés : JPEG, PNG, WEBP, GIF." }, { status: 400 });
  }
  const { imageBase64, mediaType, hint } = parsed.data;

  // Garde-fou taille (Claude max ~5MB par image en base64 ≈ 7M chars)
  if (imageBase64.length > 7_000_000) {
    return NextResponse.json({ error: "Image trop lourde (max ~5 Mo)." }, { status: 400 });
  }

  const userPrompt =
    "Voici la photo d'un exercice / sujet d'examen. Fais ce qui suit :\n" +
    "1. Identifie clairement la (les) question(s) posée(s).\n" +
    "2. Détermine la matière et le niveau.\n" +
    "3. Résous étape par étape, en explicitant les théorèmes / formules utilisés.\n" +
    "4. Donne la réponse finale encadrée.\n" +
    "5. Ajoute un piège classique à éviter sur ce type de question.\n\n" +
    (hint ? `Indication de l'élève : ${hint}\n\n` : "") +
    "Sois rigoureux, pédagogique, et utilise du français clair.";

  const response = await anthropic.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 4096,
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: mediaType, data: imageBase64 } },
          { type: "text", text: userPrompt },
        ],
      },
    ],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  return NextResponse.json({ solution: text });
}
