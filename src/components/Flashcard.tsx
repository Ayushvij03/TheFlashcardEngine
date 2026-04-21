"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { Lightbulb } from "lucide-react";

interface FlashcardProps {
    card: {
        _id: string;
        front: string;
        back: string;
        hint?: string;
        tags?: string[];
    };
    isFlipped: boolean;
    onFlip: () => void;
}

export default function Flashcard({ card, isFlipped, onFlip }: FlashcardProps) {
    const [showHint, setShowHint] = useState(false);

    // Reset hint when card changes
    useEffect(() => {
        setShowHint(false);
    }, [card._id]);

    return (
        <div
            className="w-full max-w-2xl h-[400px] perspective-1000 cursor-pointer mx-auto"
            onClick={onFlip}
        >
            <motion.div
                className="w-full h-full relative preserve-3d transition-all duration-500 ease-in-out"
                initial={false}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
            >
                {/* Front */}
                <div
                    className="absolute inset-0 backface-hidden bg-card text-card-foreground border border-border rounded-3xl p-8 flex flex-col items-center justify-center text-center card-shadow"
                >
                    {card.tags && card.tags.length > 0 && (
                        <div className="absolute top-6 left-6 flex gap-2">
                            {card.tags.map((tag) => (
                                <span key={tag} className="text-xs font-medium px-2.5 py-1 bg-primary/10 text-primary rounded-full">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    )}

                    <h2 className="text-2xl md:text-3xl font-bold leading-tight">
                        {card.front}
                    </h2>

                    <div className="absolute bottom-6 flex justify-center w-full pt-4 text-muted-foreground text-sm font-medium">
                        Click or press Space to flip
                    </div>

                    {/* Hint feature */}
                    {!isFlipped && card.hint && (
                        <div
                            className="absolute bottom-6 right-6"
                            onClick={(e) => {
                                e.stopPropagation(); // prevent flip
                                setShowHint(!showHint);
                            }}
                        >
                            {!showHint ? (
                                <button className="flex items-center gap-1.5 text-xs text-amber-500 hover:text-amber-600 bg-amber-500/10 px-3 py-1.5 rounded-full transition-colors">
                                    <Lightbulb className="w-3.5 h-3.5" />
                                    Hint
                                </button>
                            ) : (
                                <div className="text-sm text-amber-600 bg-amber-500/10 px-4 py-2 rounded-xl max-w-xs text-left animate-in fade-in slide-in-from-bottom-2">
                                    <span className="font-semibold block mb-0.5">Hint:</span>
                                    {card.hint}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Back */}
                <div
                    className="absolute inset-0 backface-hidden rotate-y-180 bg-card text-card-foreground border-2 border-primary/20 rounded-3xl p-8 flex flex-col items-center justify-center text-center card-shadow overflow-y-auto"
                >
                    <div className="w-full max-w-lg mx-auto prose prose-slate dark:prose-invert">
                        {/* simple markdown-like rendering could go here, for now just text */}
                        <p className="text-xl md:text-2xl font-medium leading-relaxed whitespace-pre-wrap">
                            {card.back}
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
