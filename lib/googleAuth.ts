// Google sign-in: finding, linking, or creating the app's own user record.
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";

type Env = Record<string, string | undefined>;

// Google sign-in is offered only when both keys are configured
export function googleConfigured(env: Env = process.env): boolean {
  return !!env.GOOGLE_CLIENT_ID?.trim() && !!env.GOOGLE_CLIENT_SECRET?.trim();
}

export interface GoogleProfileLike {
  sub?: string;
  email?: string | null;
  email_verified?: boolean;
  name?: string | null;
}

export interface ExistingUserLike {
  google_id?: string | null;
}

// Pure decision, kept separate from the database so it can be tested:
// - refuse unverified Google emails (someone could otherwise claim an
//   address they don't own and take over the matching account)
// - an existing account with the same email is linked, unless it is already
//   linked to a *different* Google account
export function decideGoogleSignIn(
  profile: GoogleProfileLike,
  existing: ExistingUserLike | null
): "refuse" | "create" | "link" | "sign-in" {
  if (!profile.sub || !profile.email || profile.email_verified !== true) return "refuse";
  if (!existing) return "create";
  if (!existing.google_id) return "link";
  return existing.google_id === profile.sub ? "sign-in" : "refuse";
}

async function ensureConnected() {
  if (mongoose.connection.readyState !== 1) await connectDB();
}

// Emails are stored as typed, so match case-insensitively
function findByEmail(email: string) {
  return User.findOne({ email: email.trim() }).collation({ locale: "en", strength: 2 });
}

// Called from NextAuth's signIn callback. Returns the app's user ID, or null
// to refuse the sign-in.
export async function signInWithGoogle(profile: GoogleProfileLike): Promise<string | null> {
  await ensureConnected();
  // A returning Google user is found by Google's ID first, so changing their
  // Gmail address later doesn't create a second account
  const byGoogleId = profile.sub ? await User.findOne({ google_id: profile.sub }) : null;
  const existing = byGoogleId ?? (profile.email ? await findByEmail(profile.email) : null);

  const decision = decideGoogleSignIn(profile, existing);
  if (decision === "refuse") {
    console.warn("[Auth] Refused Google sign-in", { verified: profile.email_verified, linkedElsewhere: !!existing?.google_id });
    return null;
  }
  if (decision === "create") {
    const created = await User.create({
      name: profile.name?.trim() || profile.email!.split("@")[0],
      email: profile.email!.trim().toLowerCase(),
      auth_provider: "google",
      google_id: profile.sub,
    });
    return String(created._id);
  }
  if (decision === "link") {
    existing!.google_id = profile.sub;
    await existing!.save();
  }
  return String(existing!._id);
}

export async function userIdForGoogleAccount(googleId: string): Promise<string | null> {
  await ensureConnected();
  const user = await User.findOne({ google_id: googleId }).select("_id").lean<{ _id: unknown }>();
  return user ? String(user._id) : null;
}
