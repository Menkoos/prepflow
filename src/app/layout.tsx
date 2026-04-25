import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/providers/AuthProvider";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "PrepGenius — L'IA qui prédit les sujets de tes concours",
  description:
    "Analyse 10 ans de sujets d'examens, identifie les thèmes les plus probables et génère des exercices personnalisés pour réussir tes concours.",
  keywords: "révision, concours, BAC, BTS, IA, exercices, examens, préparation",
  openGraph: {
    title: "PrepGenius — L'IA qui prédit les sujets de tes concours",
    description: "Réussis tes concours avec l'intelligence artificielle",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: { borderRadius: "12px", background: "#1e1b4b", color: "#fff" },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
