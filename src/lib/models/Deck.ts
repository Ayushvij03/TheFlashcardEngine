import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDeck extends Document {
    title: string;
    description?: string;
    emoji: string;
    createdAt: Date;
    updatedAt: Date;
    lastStudied?: Date;
    totalCards: number;
}

const DeckSchema = new Schema<IDeck>(
    {
        title: { type: String, required: true },
        description: { type: String },
        emoji: { type: String, default: "📚" },
        lastStudied: { type: Date },
        totalCards: { type: Number, default: 0 },
    },
    { timestamps: true }
);

// Virtual for cards if we want to populate
DeckSchema.virtual("cards", {
    ref: "Card",
    localField: "_id",
    foreignField: "deckId",
});

// Clean up cards when deck is deleted
DeckSchema.pre("findOneAndDelete", async function () {
    const doc = await this.model.findOne(this.getQuery());
    if (doc) {
        await mongoose.models.Card?.deleteMany({ deckId: doc._id });
    }
});

export const Deck: Model<IDeck> =
    mongoose.models.Deck || mongoose.model<IDeck>("Deck", DeckSchema);
