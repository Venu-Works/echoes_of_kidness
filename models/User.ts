import mongoose, { Schema, Document } from "mongoose";

export interface IUserDoc extends Document {
  name: string;
  email: string;
  password_hash?: string;
  // How the account was first created
  auth_provider: "google" | "facebook" | "twitter" | "credentials" | "anonymous";
  // Google's stable account ID, set when the account signs in with Google
  google_id?: string;
  created_at: Date;
}

const UserSchema = new Schema<IUserDoc>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password_hash: { type: String },
  auth_provider: {
    type: String,
    enum: ["google", "facebook", "twitter", "credentials", "anonymous"],
    required: true,
  },
  google_id: { type: String, unique: true, sparse: true },
  created_at: { type: Date, default: Date.now },
});

export const User =
  mongoose.models.User || mongoose.model<IUserDoc>("User", UserSchema);
