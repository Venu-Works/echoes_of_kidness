import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Story } from "@/models/Story";
import { enqueueModeration } from "@/lib/queue/queue";
import { moderationJobId } from "@/lib/queue/jobId";
import { checkRateLimit } from "@/lib/rateLimit";
import { RESUBMITTABLE_STATUSES, WITHDRAWABLE_STATUSES } from "@/lib/storyLifecycle";

const ActionSchema = z.object({ action: z.enum(["withdraw", "resubmit"]) });

// An author withdrawing their own story ("stop publishing"), or sending a
// withdrawn story back for review unchanged
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) return NextResponse.json({ error: "Please sign in" }, { status: 401 });

  const parsed = ActionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid action" }, { status: 400 });

  const { id } = await params;
  await connectDB();

  if (parsed.data.action === "withdraw") {
    let story;
    try {
      // Taking it off the site happens immediately. A moderation job that is
      // still running won't overwrite this: the worker only updates pending stories.
      story = await Story.findOneAndUpdate(
        { _id: id, user_id: userId, status: { $in: WITHDRAWABLE_STATUSES } },
        { status: "withdrawn", published_at: null },
        { new: true }
      );
    } catch {
      return NextResponse.json({ error: "Invalid story ID" }, { status: 400 });
    }
    if (!story) {
      return NextResponse.json({ error: "This story can't be withdrawn right now" }, { status: 409 });
    }
    return NextResponse.json({ status: "withdrawn" });
  }

  // resubmit
  if (process.env.NODE_ENV === "production") {
    try {
      const limit = await checkRateLimit(`user:${userId}`);
      if (!limit.allowed) {
        return NextResponse.json(
          { error: "Please wait before resubmitting." },
          { status: 429, headers: { "Retry-After": String(limit.resetIn) } }
        );
      }
    } catch {
      return NextResponse.json({ error: "Submissions are temporarily unavailable." }, { status: 503 });
    }
  }

  let story;
  try {
    story = await Story.findOneAndUpdate(
      { _id: id, user_id: userId, status: { $in: RESUBMITTABLE_STATUSES } },
      { status: "pending", submitted_at: new Date(), published_at: null },
      { new: true }
    );
  } catch {
    return NextResponse.json({ error: "Invalid story ID" }, { status: 400 });
  }
  if (!story) {
    return NextResponse.json({ error: "Only withdrawn stories can be resubmitted this way" }, { status: 409 });
  }

  try {
    const submittedAt = story.submitted_at.toISOString();
    await enqueueModeration({
      storyId: String(story._id),
      storyTitle: story.title,
      storyBody: story.body,
      storyThemes: story.theme,
      userEmail: session?.user?.email ?? undefined,
      submittedAt,
    }, moderationJobId(String(story._id), story.body, story.title, story.theme, submittedAt));
  } catch (err) {
    // Story is saved as "pending" and can be recovered with queue:recover
    console.error("[Stories API] Failed to enqueue moderation job:", err);
  }

  return NextResponse.json({ status: "pending" });
}
