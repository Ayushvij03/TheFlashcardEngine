import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import { Card } from "@/lib/models/Card";
import { ReviewLog } from "@/lib/models/ReviewLog";
import { gradeCard } from "@/lib/sm2";

export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        await dbConnect();

        const cardId = id;
        const body = await req.json();
        const { grade } = body;

        if (typeof grade !== 'number' || grade < 0 || grade > 5) {
            return NextResponse.json({ error: "Invalid grade. Must be 0-5." }, { status: 400 });
        }

        const card = await Card.findById(cardId);

        if (!card) {
            return NextResponse.json({ error: "Card not found" }, { status: 404 });
        }

        // Run SM-2 algorithm
        const currentState = {
            interval: card.interval,
            repetitions: card.repetitions,
            efactor: card.efactor,
        };

        const nextState = gradeCard(currentState, grade);

        // Update Card
        card.interval = nextState.interval;
        card.repetitions = nextState.repetitions;
        card.efactor = nextState.efactor;
        card.dueDate = nextState.dueDate;
        card.lastGrade = grade;

        await card.save();

        // Create Review Log for stats/history
        await ReviewLog.create({
            cardId: card._id,
            grade,
            reviewedAt: new Date(),
        });

        return NextResponse.json({ success: true, nextState });
    } catch (error) {
        console.error("Error grading card:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
