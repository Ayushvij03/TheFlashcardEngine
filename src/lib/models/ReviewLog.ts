import mongoose, { Schema, Document, Model } from "mongoose";

export interface IReviewLog extends Document {
    cardId: mongoose.Types.ObjectId;
    grade: number; // 0-5
    reviewedAt: Date;
}

const ReviewLogSchema = new Schema<IReviewLog>({
    cardId: { type: Schema.Types.ObjectId, ref: "Card", required: true },
    grade: { type: Number, required: true, min: 0, max: 5 },
    reviewedAt: { type: Date, default: Date.now },
});

export const ReviewLog: Model<IReviewLog> =
    mongoose.models.ReviewLog ||
    mongoose.model<IReviewLog>("ReviewLog", ReviewLogSchema);
