import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import { Sparkles, BarChart2 } from "lucide-react";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Flashcard Engine",
  description: "AI-powered flashcard engine with spaced repetition",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.className} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <header className="w-full border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50">
          <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg hover:text-primary transition-colors">
              <Sparkles className="w-5 h-5 text-accent" />
              Flashcard Engine
            </Link>
            <nav>
              <Link
                href="/progress"
                className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors bg-muted/50 hover:bg-muted px-4 py-2 rounded-full"
              >
                <BarChart2 className="w-4 h-4" />
                Progress
              </Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
