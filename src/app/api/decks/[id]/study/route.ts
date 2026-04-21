import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import { Deck } from "@/lib/models/Deck";
import { Card } from "@/lib/models/Card";

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await dbConnect();

        // Verify deck exists
        const deckId = id;
        const deck = await Deck.findById(deckId);

        if (!deck) {
            return NextResponse.json({ error: "Deck not found" }, { status: 404 });
        }

        // Find due cards (dueDate <= now)
        // We'll also allow getting standard cards if nothing is due, just for testing/reviewing
        const now = new Date();

        let dueCards = await Card.find({
            deckId,
            dueDate: { $lte: now }
        }).limit(20); // Cap at 20 per session to avoid overwhelming

        // Fallback if no cards due: just return 20 earliest due cards so user can study anyway if they want
        if (dueCards.length === 0) {
            dueCards = await Card.find({ deckId })
                .sort({ dueDate: 1 })
                .limit(20);
        }

        // Shuffle the cards to avoid predictable order
        const shuffledCards = dueCards.sort(() => Math.random() - 0.5);

        return NextResponse.json({
            deck: { title: deck.title, _id: deck._id, summary: deck.description },
            cards: shuffledCards
        });
    } catch (error) {
        console.error("Error fetching study cards:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
