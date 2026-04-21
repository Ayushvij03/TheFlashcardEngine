import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import { Deck } from "@/lib/models/Deck";
import { Card } from "@/lib/models/Card";
import { ReviewLog } from "@/lib/models/ReviewLog";

export async function GET(req: NextRequest) {
    try {
        await dbConnect();

        const totalDecks = await Deck.countDocuments();
        const totalCards = await Card.countDocuments();

        // Cards learned (interval > 1) vs mastered (interval >= 21) vs new (repetitions = 0)
        const masteredCards = await Card.countDocuments({ interval: { $gte: 21 } });
        const newCards = await Card.countDocuments({ repetitions: 0 });
        const learningCards = totalCards - masteredCards - newCards;

        // Due today
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const endOfToday = new Date(startOfToday);
        endOfToday.setDate(endOfToday.getDate() + 1);

        const dueToday = await Card.countDocuments({
            dueDate: { $lte: endOfToday }
        });

        // Reviews by day for the last 30 days (Heatmap data)
        const thirtyDaysAgo = new Date(startOfToday);
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const reviewLogs = await ReviewLog.aggregate([
            {
                $match: {
                    reviewedAt: { $gte: thirtyDaysAgo }
                }
            },
            {
                $project: {
                    dateString: {
                        $dateToString: { format: "%Y-%m-%d", date: "$reviewedAt" }
                    }
                }
            },
            {
                $group: {
                    _id: "$dateString",
                    count: { $sum: 1 }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ]);

        // Format heatmap data to include all last 30 days even if 0 reviews
        const heatmapData = [];
        for (let i = 0; i < 30; i++) {
            const d = new Date(startOfToday);
            d.setDate(d.getDate() - (29 - i));
            const dateString = d.toISOString().split('T')[0];

            const logForDay = reviewLogs.find(log => log._id === dateString);
            heatmapData.push({
                date: dateString,
                count: logForDay ? logForDay.count : 0,
            });
        }

        return NextResponse.json({
            totalDecks,
            totalCards,
            breakdown: {
                mastered: masteredCards,
                learning: learningCards,
                new: newCards
            },
            dueToday,
            heatmapData
        });

    } catch (error) {
        console.error("Error fetching stats:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
