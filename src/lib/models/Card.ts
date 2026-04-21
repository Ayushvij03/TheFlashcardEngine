import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICard extends Document {
    deckId: mongoose.Types.ObjectId;
    front: string;
    back: string;
    hint?: string;
    tags: string[]; // array of strings

    // SM-2 Spaced Repetition fields
    interval: number;
    repetitions: number;
    efactor: number;
    dueDate: Date;
    lastGrade?: number;
    createdAt: Date;
}

const CardSchema = new Schema<ICard>(
    {
        deckId: { type: Schema.Types.ObjectId, ref: "Deck", required: true },
        front: { type: String, required: true },
        back: { type: String, required: true },
        hint: { type: String },
        tags: { type: [String], default: [] },

        // SM-2
        interval: { type: Number, default: 1 },
        repetitions: { type: Number, default: 0 },
        efactor: { type: Number, default: 2.5 },
        dueDate: { type: Date, default: Date.now },
        lastGrade: { type: Number },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

// Cleanup review logs when card is deleted
CardSchema.pre("findOneAndDelete", async function () {
    const doc = await this.model.findOne(this.getQuery());
    if (doc) {
        await mongoose.models.ReviewLog?.deleteMany({ cardId: doc._id });
    }
});

export const Card: Model<ICard> =
    mongoose.models.Card || mongoose.model<ICard>("Card", CardSchema);
