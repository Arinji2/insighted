import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider.client";
import Sidebar from "@/components/sidebar.client";

export const metadata: Metadata = {
  title: "InsightED | Classroom Intelligence Platform",
  description:
    "Semantic Doubt Clustering & NCERT Grounding for Bharat Classrooms",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500;700&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="h-full antialiased overflow-x-hidden flex flex-col md:flex-row">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Sidebar />
          <main className="flex-1 md:ml-64 min-h-screen flex flex-col bg-[var(--bg-surface)]">
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
