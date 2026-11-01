import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { checkRateLimit } from "@/lib/rateLimit";
import { sendFeedbackNotification } from "@/lib/email";
import { ownerEmails } from "@/lib/staffRoles";
import { Feedback } from "@/models/Feedback";
import { FeedbackSchema } from "@/lib/feedback";

const FEEDBACK_LIMIT = { bucket: "feedback", max: 5, windowSeconds: 3600 };

export async function POST(req: NextRequest) {
  const parsed = FeedbackSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const { type, message, email, page, website } = parsed.data;

  // Pretend success to bots so they don't learn to avoid the trap
  if (website) return NextResponse.json({ ok: true }, { status: 201 });

  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id ?? null;

  // Vercel supplies this trusted header. Other hosts must sanitize it at their proxy.
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim();
  const key = userId ? `user:${userId}` : ip ? `ip:${ip}` : "unknown";
  try {
    const limit = await checkRateLimit(key, FEEDBACK_LIMIT);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Thanks — we've had several messages from you recently. Please try again a little later." },
        { status: 429, headers: { "Retry-After": String(limit.resetIn) } }
      );
    }
  } catch (err) {
    // Never lose feedback because the limiter is unavailable
    console.error("[Feedback] Rate limit check failed:", err);
  }

  let saved;
  try {
    await connectDB();
    saved = await Feedback.create({
      type,
      message,
      email: email || null,
      user_id: userId,
      page: page || null,
    });
  } catch (err) {
    console.error("[Feedback] Failed to save:", err);
    return NextResponse.json({ error: "We could not save your feedback. Please try again shortly." }, { status: 503 });
  }

  await sendFeedbackNotification(ownerEmails(), {
    type: saved.type,
    message: saved.message,
    email: saved.email,
    page: saved.page,
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
