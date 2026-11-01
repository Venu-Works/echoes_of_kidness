import mongoose, { Schema, Document, Types } from "mongoose";

export const FEEDBACK_TYPES = ["suggestion", "problem", "other"] as const;
export type FeedbackType = (typeof FEEDBACK_TYPES)[number];
export type FeedbackStatus = "new" | "read" | "resolved";

// Suggestions and problem reports sent from /feedback
export interface IFeedbackDoc extends Document {
  type: FeedbackType;
  message: string;
  // Optional, so the team can reply
  email: string | null;
  user_id: Types.ObjectId | null;
  // Page the visitor came from, if known
  page: string | null;
  status: FeedbackStatus;
  created_at: Date;
  updated_by: string | null;
  updated_at: Date | null;
}

const FeedbackSchema = new Schema<IFeedbackDoc>({
  type: { type: String, enum: FEEDBACK_TYPES, required: true },
  message: { type: String, required: true, maxlength: 2000 },
  email: { type: String, default: null },
  user_id: { type: Schema.Types.ObjectId, ref: "User", default: null },
  page: { type: String, default: null, maxlength: 300 },
  status: { type: String, enum: ["new", "read", "resolved"], default: "new" },
  created_at: { type: Date, default: Date.now },
  updated_by: { type: String, default: null },
  updated_at: { type: Date, default: null },
});

FeedbackSchema.index({ status: 1, created_at: -1 });

export const Feedback =
  mongoose.models.Feedback ||
  mongoose.model<IFeedbackDoc>("Feedback", FeedbackSchema, "feedback");
