import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { Toaster } from "react-hot-toast";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MemoDual — Aprende con Mapas Mentales",
  description:
    "Plataforma educativa basada en Codificación Dual, Mapas Mentales y Repaso Espaciado para maximizar la retención de conocimiento.",
  keywords: ["mapa mental", "repaso espaciado", "aprendizaje", "mnemotecnia", "IA", "inteligencia artificial"],
  authors: [{ name: "MemoDual" }],
  openGraph: {
    title: "MemoDual — Aprende el doble, olvida la mitad",
    description: "Mapas mentales inteligentes con IA, repaso espaciado y mnemotecnia visual",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="dark">
      <body className={inter.className}>
        <AuthProvider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: "rgba(15, 15, 35, 0.9)",
                backdropFilter: "blur(20px)",
                color: "#f1f5f9",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "14px",
                fontSize: "14px",
                boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
              },
              success: {
                iconTheme: {
                  primary: "#4ECDC4",
                  secondary: "#fff",
                },
              },
              error: {
                iconTheme: {
                  primary: "#FF6B6B",
                  secondary: "#fff",
                },
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
