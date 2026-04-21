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
        const deckId = id;

        const deck = await Deck.findById(deckId);
        if (!deck) {
            return NextResponse.json({ error: "Deck not found" }, { status: 404 });
        }

        const cards = await Card.find({ deckId }).sort({ createdAt: -1 });

        // Calculate due cards count
        const now = new Date();
        const dueCardsCount = await Card.countDocuments({
            deckId,
            dueDate: { $lte: now }
        });

        // Calculate mastery (cards with interval >= 21 days)
        const masteredCount = await Card.countDocuments({
            deckId,
            interval: { $gte: 21 }
        });

        return NextResponse.json({
            deck,
            cards,
            stats: {
                total: cards.length,
                due: dueCardsCount,
                mastered: masteredCount,
            }
        });

    } catch (error) {
        console.error("Error fetching deck details:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await dbConnect();
        const deckId = id;

        const deletedDeck = await Deck.findByIdAndDelete(deckId);

        if (!deletedDeck) {
            return NextResponse.json({ error: "Deck not found" }, { status: 404 });
        }

        // Note: Due to Mongoose pre('findOneAndDelete') middleware on DeckSchema, 
        // it will automatically delete associated cards, and Card middleware
        // will delete associated review logs.

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error deleting deck:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
