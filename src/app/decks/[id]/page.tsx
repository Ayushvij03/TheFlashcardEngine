"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Play, Settings, Trash2, Calendar, BookOpen, Layers } from "lucide-react";

export default function DeckDetail() {
    const params = useParams();
    const router = useRouter();
    const deckId = params.id as string;

    const [deck, setDeck] = useState<any>(null);
    const [cards, setCards] = useState<any[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchDeck = async () => {
            try {
                const res = await fetch(`/api/decks/${deckId}`);
                if (!res.ok) throw new Error("Failed to load deck");
                const data = await res.json();
                setDeck(data.deck);
                setCards(data.cards);
                setStats(data.stats);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchDeck();
    }, [deckId]);

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to delete this deck? This action cannot be undone.")) return;

        try {
            await fetch(`/api/decks/${deckId}`, { method: "DELETE" });
            router.push("/"); // go to dashboard
        } catch (err) {
            console.error(err);
        }
    };

    if (isLoading) {
        return (
            <div className="flex-1 flex flex-col p-8 max-w-5xl mx-auto w-full animate-pulse">
                <div className="w-24 h-6 bg-muted rounded mb-8"></div>
                <div className="flex gap-6 mb-12">
                    <div className="w-24 h-24 bg-muted rounded-2xl"></div>
                    <div className="flex-1">
                        <div className="w-2/3 h-10 bg-muted rounded mb-4"></div>
                        <div className="w-1/2 h-4 bg-muted rounded"></div>
                    </div>
                </div>
                <div className="grid grid-cols-3 gap-6 mb-12">
                    <div className="h-24 bg-muted rounded-2xl"></div>
                    <div className="h-24 bg-muted rounded-2xl"></div>
                    <div className="h-24 bg-muted rounded-2xl"></div>
                </div>
            </div>
        );
    }

    if (!deck) return <div className="p-8 text-center">Deck not found</div>;

    const masteryPercent = stats.total > 0 ? Math.round((stats.mastered / stats.total) * 100) : 0;

    return (
        <div className="flex-1 flex flex-col pt-8 pb-16 px-4 max-w-5xl mx-auto w-full">
            <div className="flex items-center justify-between mb-8">
                <Link
                    href="/"
                    className="text-muted-foreground hover:text-foreground flex items-center gap-2 text-sm font-medium transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back home
                </Link>
                <button
                    onClick={handleDelete}
                    className="text-red-500/80 hover:text-red-500 hover:bg-red-500/10 p-2 rounded-xl transition-all"
                    title="Delete deck"
                >
                    <Trash2 className="w-5 h-5" />
                </button>
            </div>

            {/* Deck Header */}
            <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start md:items-center mb-10">
                <div className="w-24 h-24 md:w-32 md:h-32 bg-primary/10 rounded-3xl flex items-center justify-center text-4xl md:text-5xl shadow-inner border border-primary/20 shrink-0">
                    {deck.emoji || "📚"}
                </div>
                <div className="flex-1">
                    <h1 className="text-3xl md:text-4xl font-bold mb-3">{deck.title}</h1>
                    {deck.description && (
                        <p className="text-muted-foreground text-lg">{deck.description}</p>
                    )}
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
                <div className="bg-card border border-border p-5 rounded-2xl flex flex-col justify-between">
                    <span className="text-muted-foreground text-sm font-medium flex items-center gap-2 mb-2">
                        <Layers className="w-4 h-4" />
                        Total Cards
                    </span>
                    <span className="text-3xl font-bold">{stats.total}</span>
                </div>

                <div className="bg-card border border-border p-5 rounded-2xl flex flex-col justify-between relative overflow-hidden">
                    {stats.due > 0 && (
                        <div className="absolute top-0 right-0 w-16 h-16 bg-accent/20 rounded-bl-full -mr-8 -mt-8" />
                    )}
                    <span className="text-muted-foreground text-sm font-medium flex items-center gap-2 mb-2">
                        <Calendar className="w-4 h-4" />
                        Due Reviews
                    </span>
                    <span className={`text-3xl font-bold ${stats.due > 0 ? "text-accent" : ""}`}>
                        {stats.due}
                    </span>
                </div>

                <div className="bg-card border border-border p-5 rounded-2xl flex flex-col justify-between md:col-span-2 relative overflow-hidden">
                    <div className="flex justify-between items-start mb-2 relative z-10">
                        <span className="text-muted-foreground text-sm font-medium flex items-center gap-2">
                            <BookOpen className="w-4 h-4" />
                            Mastery Progress
                        </span>
                        <span className="text-green-500 font-bold">{masteryPercent}%</span>
                    </div>

                    <div className="w-full h-3 bg-muted rounded-full overflow-hidden mt-auto relative z-10">
                        <div
                            className="h-full bg-green-500 transition-all duration-1000 ease-out"
                            style={{ width: `${masteryPercent}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Main Action */}
            <div className="mb-14 flex justify-center md:justify-start">
                <Link
                    href={`/decks/${deck._id}/study`}
                    className="bg-primary text-primary-foreground focus:ring-4 focus:ring-primary/30 w-full md:w-auto px-8 py-4 rounded-2xl text-lg font-semibold flex items-center justify-center gap-3 hover:bg-primary/90 transition-all shadow-xl shadow-primary/25"
                >
                    <Play className="w-6 h-6 fill-current" />
                    {stats.due > 0 ? `Study ${stats.due} Due Cards` : "Study All Cards"}
                </Link>
            </div>

            {/* Cards List Preview */}
            <div>
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                    All Cards <span className="text-sm font-normal text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{cards.length}</span>
                </h3>
                <div className="grid gap-3">
                    {cards.map((card) => {
                        const isMastered = card.interval >= 21;
                        const isDue = new Date(card.dueDate) <= new Date();

                        return (
                            <div
                                key={card._id}
                                className="bg-card hover:bg-muted/50 transition-colors border border-border p-4 rounded-xl flex items-start gap-4 cursor-pointer"
                            >
                                <div className="flex flex-col gap-2 flex-1">
                                    <p className="font-medium text-foreground">{card.front}</p>
                                    <p className="text-sm text-muted-foreground line-clamp-1">{card.back}</p>
                                </div>
                                <div className="flex flex-col items-end gap-2 shrink-0 text-xs">
                                    {isMastered ? (
                                        <span className="text-green-500 bg-green-500/10 px-2 py-1 rounded-md font-medium">Mastered</span>
                                    ) : isDue ? (
                                        <span className="text-accent bg-accent/10 px-2 py-1 rounded-md font-medium">Due</span>
                                    ) : (
                                        <span className="text-muted-foreground bg-muted px-2 py-1 rounded-md font-medium">Learning</span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
