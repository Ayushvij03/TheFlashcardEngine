"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Loader2, PartyPopper, CheckCircle, RefreshCcw, BrainCircuit } from "lucide-react";
import Flashcard from "@/components/Flashcard";
import Link from "next/link";

interface Card {
    _id: string;
    front: string;
    back: string;
    hint?: string;
    tags?: string[];
}

export default function StudySession() {
    const params = useParams();
    const router = useRouter();
    const deckId = params.id as string;

    const [cards, setCards] = useState<Card[]>([]);
    const [deck, setDeck] = useState<{ title: string; summary?: string } | null>(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [stats, setStats] = useState({ again: 0, hard: 0, good: 0, easy: 0 });
    const [isFinished, setIsFinished] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const fetchSession = async () => {
            try {
                const res = await fetch(`/api/decks/${deckId}/study`);
                if (!res.ok) throw new Error("Failed to load cards");
                const data = await res.json();
                setCards(data.cards);
                setDeck(data.deck);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchSession();
    }, [deckId]);

    const handleGrade = useCallback(async (grade: number) => {
        if (isSubmitting || cards.length === 0 || currentIndex >= cards.length) return;

        setIsSubmitting(true);
        const cardId = cards[currentIndex]._id;

        // Track stats for the recap screen
        if (grade === 0) setStats(s => ({ ...s, again: s.again + 1 }));
        else if (grade <= 2) setStats(s => ({ ...s, hard: s.hard + 1 }));
        else if (grade === 3) setStats(s => ({ ...s, good: s.good + 1 }));
        else if (grade >= 4) setStats(s => ({ ...s, easy: s.easy + 1 }));

        try {
            await fetch(`/api/cards/${cardId}/grade`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ grade }),
            });
        } catch (err) {
            console.error("Failed to grade card:", err);
        } finally {
            // Advance to next card
            if (currentIndex < cards.length - 1) {
                setIsFlipped(false);
                // Small delay to let the reset flip begin before content changes
                setTimeout(() => {
                    setCurrentIndex((prev) => prev + 1);
                    setIsSubmitting(false);
                }, 150);
            } else {
                setIsFinished(true);
                setIsSubmitting(false);
            }
        }
    }, [cards, currentIndex, isSubmitting]);

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (isFinished || isLoading) return;

            if (e.code === "Space") {
                e.preventDefault();
                setIsFlipped((prev) => !prev);
            } else if (isFlipped) {
                if (e.key === "1") handleGrade(0); // Again
                if (e.key === "2") handleGrade(2); // Hard
                if (e.key === "3") handleGrade(3); // Good
                if (e.key === "4") handleGrade(5); // Easy
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isFlipped, isFinished, isLoading, handleGrade]);

    if (isLoading) {
        return (
            <div className="flex-1 flex items-center justify-center min-h-[60vh]">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
            </div>
        );
    }

    if (cards.length === 0) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] max-w-md mx-auto text-center px-4">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-6">
                    <CheckCircle className="w-8 h-8 text-green-500" />
                </div>
                <h2 className="text-2xl font-bold mb-2">You're all caught up!</h2>
                <p className="text-muted-foreground mb-8">
                    No cards due for review in this deck right now. Great job keeping up with your studies.
                </p>
                <Link
                    href="/"
                    className="bg-primary text-primary-foreground px-6 py-3 rounded-xl font-medium tracking-wide flex items-center gap-2 hover:bg-primary/90 transition-all shadow-md"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Dashboard
                </Link>
            </div>
        );
    }

    if (isFinished) {
        return (
            <div className="flex-1 flex flex-col items-center pt-24 px-4 max-w-2xl mx-auto w-full">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-card w-full p-8 md:p-12 rounded-3xl border border-border text-center relative overflow-hidden card-shadow"
                >
                    {/* Confetti effect placeholder elements */}
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary via-accent to-green-500" />

                    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                        <PartyPopper className="w-10 h-10 text-primary" />
                    </div>

                    <h2 className="text-3xl font-bold mb-2">Session Complete!</h2>
                    <p className="text-muted-foreground mb-10">You reviewed {cards.length} cards in {deck?.title}.</p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
                        <div className="bg-red-500/10 rounded-2xl p-4 flex flex-col">
                            <span className="text-red-500 text-3xl font-bold mb-1">{stats.again}</span>
                            <span className="text-red-600/80 text-xs font-semibold uppercase tracking-wider">Again</span>
                        </div>
                        <div className="bg-orange-500/10 rounded-2xl p-4 flex flex-col">
                            <span className="text-orange-500 text-3xl font-bold mb-1">{stats.hard}</span>
                            <span className="text-orange-600/80 text-xs font-semibold uppercase tracking-wider">Hard</span>
                        </div>
                        <div className="bg-green-500/10 rounded-2xl p-4 flex flex-col">
                            <span className="text-green-500 text-3xl font-bold mb-1">{stats.good}</span>
                            <span className="text-green-600/80 text-xs font-semibold uppercase tracking-wider">Good</span>
                        </div>
                        <div className="bg-blue-500/10 rounded-2xl p-4 flex flex-col">
                            <span className="text-blue-500 text-3xl font-bold mb-1">{stats.easy}</span>
                            <span className="text-blue-600/80 text-xs font-semibold uppercase tracking-wider">Easy</span>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button
                            onClick={() => window.location.reload()}
                            className="px-6 py-3 rounded-xl font-medium bg-muted text-foreground hover:bg-muted/80 transition-colors flex items-center justify-center gap-2"
                        >
                            <RefreshCcw className="w-4 h-4" />
                            Study More
                        </button>
                        <Link
                            href={`/decks/${deckId}`}
                            className="px-6 py-3 rounded-xl font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-lg flex items-center justify-center gap-2"
                        >
                            <BrainCircuit className="w-4 h-4" />
                            Return to Deck
                        </Link>
                    </div>
                </motion.div>
            </div>
        );
    }

    const progress = Math.round((currentIndex / cards.length) * 100);
    const currentCard = cards[currentIndex];

    return (
        <div className="flex-1 flex flex-col pt-8 pb-12 px-4 max-w-4xl mx-auto w-full">
            {/* Header bar */}
            <div className="flex items-center justify-between mb-8">
                <Link href={`/decks/${deckId}`} className="text-muted-foreground hover:text-foreground transition-colors p-2 -ml-2 rounded-lg focus-visible:bg-muted">
                    <ArrowLeft className="w-6 h-6" />
                </Link>
                <div className="font-medium text-sm">
                    {deck?.title}
                </div>
                <div className="text-sm text-muted-foreground font-medium">
                    {currentIndex + 1} <span className="opacity-50">/</span> {cards.length}
                </div>
            </div>

            {/* Progress bar */}
            <div className="w-full h-1.5 bg-muted rounded-full mb-12 overflow-hidden">
                <div
                    className="h-full bg-primary transition-all duration-500 ease-out"
                    style={{ width: `${progress}%` }}
                />
            </div>

            {/* The Card */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentCard._id}
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -20, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex-1 flex flex-col"
                >
                    <Flashcard
                        card={currentCard}
                        isFlipped={isFlipped}
                        onFlip={() => setIsFlipped(!isFlipped)}
                    />
                </motion.div>
            </AnimatePresence>

            {/* Rating Buttons */}
            <div className="mt-12 w-full max-w-2xl mx-auto h-[80px]">
                {isFlipped && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex gap-2 sm:gap-4 w-full"
                    >
                        <RatingButton
                            label="Again"
                            subtext="< 1m"
                            shortcut="1"
                            colorClass="bg-red-500 text-white hover:bg-red-600 focus:ring-red-500/50"
                            onClick={() => handleGrade(0)}
                            disabled={isSubmitting}
                        />
                        <RatingButton
                            label="Hard"
                            subtext="Hours"
                            shortcut="2"
                            colorClass="bg-orange-500 text-white hover:bg-orange-600 focus:ring-orange-500/50"
                            onClick={() => handleGrade(2)}
                            disabled={isSubmitting}
                        />
                        <RatingButton
                            label="Good"
                            subtext="Days"
                            shortcut="3"
                            colorClass="bg-green-500 text-white hover:bg-green-600 focus:ring-green-500/50"
                            onClick={() => handleGrade(3)}
                            disabled={isSubmitting}
                        />
                        <RatingButton
                            label="Easy"
                            subtext="Weeks"
                            shortcut="4"
                            colorClass="bg-blue-500 text-white hover:bg-blue-600 focus:ring-blue-500/50"
                            onClick={() => handleGrade(5)}
                            disabled={isSubmitting}
                        />
                    </motion.div>
                )}
            </div>
        </div>
    );
}

function RatingButton({
    label, subtext, shortcut, colorClass, onClick, disabled
}: {
    label: string, subtext: string, shortcut: string, colorClass: string, onClick: () => void, disabled: boolean
}) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`flex-1 flex flex-col items-center justify-center p-3 sm:py-4 rounded-2xl transition-all disabled:opacity-70 focus:outline-none focus:ring-4 shadow-md ${colorClass}`}
        >
            <span className="font-bold text-sm sm:text-base tracking-wide">{label}</span>
            <div className="flex items-center gap-1.5 mt-1 opacity-80">
                <span className="text-xs bg-black/20 px-1.5 py-0.5 rounded text-[10px] sm:text-xs">
                    {shortcut}
                </span>
                <span className="text-xs hidden sm:inline">{subtext}</span>
            </div>
        </button>
    );
}
