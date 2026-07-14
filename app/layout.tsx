import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import PWARegister from "@/components/PWARegister";

export const metadata: Metadata = {
  title: "SkillSync MVP",
  description: "Worker allocation and K3 compliance dashboard based on SkillSync"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#0a0f1f" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <link rel="apple-touch-icon" href="/logo.jpg" />
      </head>
      <body className="min-h-screen bg-[var(--glass-bg-base)] text-[var(--text-primary)] font-sans antialiased">
        <Navbar />
        {children}
        <PWARegister />
      </body>
    </html>
  );
}
