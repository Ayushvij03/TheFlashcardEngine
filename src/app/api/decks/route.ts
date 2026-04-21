import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import { Deck } from "@/lib/models/Deck";
import { Card } from "@/lib/models/Card";
import { generateFlashcards } from "@/lib/generateCards";

export async function GET() {
    await dbConnect();
    try {
        const decks = await Deck.find().sort({ updatedAt: -1 });
        return NextResponse.json(decks);
    } catch (error) {
        console.error("Error fetching decks:", error);
        return NextResponse.json({ error: "Failed to fetch decks" }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get("file") as File | null;

        if (!file) {
            return NextResponse.json({ error: "No PDF file provided" }, { status: 400 });
        }

        // Parse PDF using pdf2json (pure Node.js, no DOM deps, works with serverExternalPackages)
        const PDFParser = (await import("pdf2json")).default;
        const text = await new Promise<string>((resolve, reject) => {
            const parser = new PDFParser(null, true); // true = raw text mode
            parser.on("pdfParser_dataReady", () => {
                resolve(parser.getRawTextContent());
            });
            parser.on("pdfParser_dataError", (err: unknown) => {
                reject(new Error(`PDF parsing failed: ${JSON.stringify(err)}`));
            });
            const arrayBuffer = file.arrayBuffer();
            arrayBuffer.then((ab) => {
                parser.parseBuffer(Buffer.from(ab));
            }).catch(reject);
        });

        if (!text || text.trim().length === 0) {
            return NextResponse.json({ error: "Could not extract text from PDF" }, { status: 400 });
        }

        // Call Gemini to generate cards
        const generatedCards = await generateFlashcards(text);

        if (generatedCards.length === 0) {
            return NextResponse.json({ error: "Failed to generate any flashcards from the document" }, { status: 500 });
        }

        await dbConnect();

        // Create Deck
        const title = file.name.replace(".pdf", "");
        const deck = await Deck.create({
            title,
            description: `Generated from ${file.name}`,
            totalCards: generatedCards.length,
        });

        // Create Cards
        const cardsToInsert = generatedCards.map((c) => ({
            deckId: deck._id,
            front: c.front,
            back: c.back,
            hint: c.hint,
            tags: c.tags || [],
        }));

        await Card.insertMany(cardsToInsert);

        return NextResponse.json({ success: true, deckId: deck._id, cardsCreated: cardsToInsert.length });
    } catch (error) {
        console.error("Error in POST /api/decks:", error);
        return NextResponse.json({ error: "An unexpected error occurred" }, { status: 500 });
    }
}
