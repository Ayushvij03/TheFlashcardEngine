import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }); // relies on env

export interface GeneratedCard {
    front: string;
    back: string;
    hint?: string;
    tags: string[];
}

/**
 * Splits text into chunks of ~3000 words.
 * This is a basic approximation for tokens to avoid exceeding context limits.
 */
function chunkText(text: string, maxWords = 3000): string[] {
    const words = text.split(/\s+/);
    const chunks: string[] = [];

    for (let i = 0; i < words.length; i += maxWords) {
        chunks.push(words.slice(i, i + maxWords).join(" "));
    }

    return chunks;
}

export async function generateFlashcards(text: string): Promise<GeneratedCard[]> {
    const chunks = chunkText(text);
    let allCards: GeneratedCard[] = [];

    for (const chunk of chunks) {
        if (!chunk.trim()) continue;

        const cards = await processChunk(chunk);
        allCards = [...allCards, ...cards];
    }

    // Optional: dedup logic here if needed, but for now just return all
    return allCards;
}

async function processChunk(chunk: string): Promise<GeneratedCard[]> {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview", // We can use the standard one or preview as requested
            contents: `You are an expert educator. Given the text below, generate 5-10 flashcards covering key concepts, definitions, relationships, edge cases, worked examples, and common misconceptions.

Return ONLY a valid JSON array matching this format EXACLTY, with no markdown codeblocks or extra text:
[{"front": "Question here", "back": "Answer here", "hint": "Optional hint", "tags": ["tag1", "tag2"]}]

TEXT:
${chunk}`,
        });

        const outputText = response.text || "[]";
        // Clean up potential markdown formatting if the model still includes it
        const cleanJson = outputText.replace(/```json/g, "").replace(/```/g, "").trim();

        const parsed = JSON.parse(cleanJson) as GeneratedCard[];
        return parsed;
    } catch (error) {
        console.error("Error generating cards from Gemini:", error);
        return []; // Return empty array on failure so we don't crash the whole process
    }
}
