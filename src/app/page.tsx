"use client";

import { useState, useRef, useEffect } from "react";
import { UploadCloud, FileText, Loader2, Sparkles, BookOpen, Brain, Calendar, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [decks, setDecks] = useState<any[]>([]);
  const [isLoadingDecks, setIsLoadingDecks] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchDecks = async () => {
      try {
        const res = await fetch("/api/decks");
        if (res.ok) {
          const data = await res.json();
          setDecks(data);
        }
      } catch (err) {
        console.error("Failed to fetch decks:", err);
      } finally {
        setIsLoadingDecks(false);
      }
    };
    fetchDecks();
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === "application/pdf") {
        setFile(droppedFile);
        setError(null);
      } else {
        setError("Please upload a PDF file.");
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/decks", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to upload file");
      }

      // Navigate to the newly created deck
      router.push(`/decks/${data.deckId}`);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred.");
      setIsUploading(false);
    }
  };

  return (
    <main className="flex-1 flex flex-col pt-12 md:pt-24 pb-12 px-4 max-w-5xl mx-auto w-full">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4 flex items-center justify-center gap-3">
          <Sparkles className="w-10 h-10 text-accent" />
          Flashcard Engine
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Drop any PDF. Get a smart, practice-ready deck of flashcards powered by Gemini. Master it with spaced repetition.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-12 items-start">
        {/* Upload Zone */}
        <div className="flex flex-col gap-6">
          <div
            className={`border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center text-center transition-all duration-300 min-h-[320px] relative overflow-hidden ${isDragging
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50 hover:bg-muted/50"
              }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !file && fileInputRef.current?.click()}
          >
            <input
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileSelect}
            />

            <AnimatePresence mode="wait">
              {!file ? (
                <motion.div
                  key="upload-prompt"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex flex-col items-center cursor-pointer"
                >
                  <div className="bg-primary/10 p-4 rounded-full mb-4">
                    <UploadCloud className="w-10 h-10 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Upload a document</h3>
                  <p className="text-muted-foreground text-sm">
                    Drag and drop a PDF file here, or click to browse
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="file-selected"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center w-full"
                >
                  <div className="bg-green-500/10 p-4 rounded-full mb-4">
                    <FileText className="w-10 h-10 text-green-500" />
                  </div>
                  <h3 className="text-xl font-semibold mb-1 w-full truncate px-8">
                    {file.name}
                  </h3>
                  <p className="text-muted-foreground text-sm mb-6">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                  <div className="flex gap-3 relative z-10">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                      }}
                      className="px-4 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
                      disabled={isUploading}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpload();
                      }}
                      disabled={isUploading}
                      className="px-6 py-2 rounded-xl text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-lg shadow-primary/25 disabled:opacity-70"
                    >
                      {isUploading && <Loader2 className="w-4 h-4 animate-spin" />}
                      {isUploading ? "Generating magic..." : "Generate Flashcards"}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {isUploading && (
              <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                <h3 className="text-lg font-medium text-foreground">Extracting knowledge...</h3>
                <p className="text-sm text-muted-foreground mt-2 max-w-[250px]">
                  Reading PDF and writing smart flashcards. This might take a minute depending on the file size.
                </p>
              </div>
            )}
          </div>

          {error && (
            <div className="bg-red-500/10 text-red-500 p-4 rounded-xl text-sm border border-red-500/20">
              {error}
            </div>
          )}
        </div>

        {/* Feature list */}
        <div className="flex flex-col gap-8 md:pt-4">
          <div className="flex gap-4 items-start">
            <div className="bg-primary/10 p-3 rounded-xl mt-1">
              <Brain className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-1">AI-Powered Ingestion</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                We don't just extract text. We use Gemini to create comprehensive cards covering key concepts, edge cases, and worked examples like a great teacher would.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className="bg-accent/10 p-3 rounded-xl mt-1">
              <Calendar className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-1">Spaced Repetition (SM-2)</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Cards you know well fade into the background. Cards you struggle with keep coming back. Built on cognitive science to maximize retention.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className="bg-green-500/10 p-3 rounded-xl mt-1">
              <BookOpen className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-1">Track Your Mastery</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Visualize progress as you study. See exactly what you've mastered, what's coming up for review, and what still needs work.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Decks Dashboard */}
      <div className="mt-20 pt-10 border-t border-border">
        <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
          Your Decks
        </h2>

        {isLoadingDecks ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : decks.length === 0 ? (
          <div className="text-center py-12 bg-muted/50 rounded-3xl border border-dashed border-border">
            <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium">No decks yet</h3>
            <p className="text-muted-foreground text-sm mt-1">Upload a PDF above to create your first deck.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            <AnimatePresence>
              {decks.map((deck: any) => (
                <motion.div
                  key={deck._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                >
                  <Link
                    href={`/decks/${deck._id}`}
                    className="group block h-full bg-card hover:bg-muted/50 transition-all border border-border hover:border-primary/50 rounded-2xl p-6 shadow-sm hover:shadow-md"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                        {deck.emoji || "📚"}
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </div>
                    <h3 className="font-bold text-lg mb-1 line-clamp-1">{deck.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {deck.description || "No description"}
                    </p>
                    <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground mt-auto">
                      <span className="flex items-center gap-1.5 bg-muted px-2 py-1 rounded-md text-foreground">
                        <Layers className="w-3.5 h-3.5" />
                        {deck.totalCards} cards
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </main>
  );
}

// Ensure Layers icon is imported
import { Layers } from "lucide-react";
