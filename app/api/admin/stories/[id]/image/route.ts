import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireStaff } from "@/lib/staff";
import { connectDB } from "@/lib/mongodb";
import { Story } from "@/models/Story";
import { enqueueIllustration } from "@/lib/queue/queue";

const RegenerateSchema = z.object({
  // Optional correction, e.g. "make the grandmother older". Empty clears it.
  guidance: z.string().trim().max(500, "Please keep the correction under 500 characters").optional(),
});

// Regenerate the illustration for an approved story
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { error } = await requireStaff("moderate");
  if (error) return error;

  // A missing or empty body is fine: regenerate without a correction
  const parsed = RegenerateSchema.safeParse((await req.json().catch(() => null)) ?? {});
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  await connectDB();

  let story;
  try {
    // The guidance is stored on the story, so retries and the worker's
    // catch-up sweep use it too
    story = await Story.findOneAndUpdate(
      { _id: id, status: "approved" },
      { image_status: "pending", image_guidance: parsed.data.guidance || null },
      { new: true }
    );
  } catch {
    return NextResponse.json({ error: "Invalid story ID" }, { status: 400 });
  }
  if (!story) {
    return NextResponse.json(
      { error: "Approved story not found" },
      { status: 404 }
    );
  }

  try {
    await enqueueIllustration(id);
  } catch (err) {
    // Leave image_status "pending": the worker's sweep will queue it later
    console.error("[Admin API] Failed to queue illustration:", err);
    return NextResponse.json(
      { error: "The image queue is unavailable right now — the image will be generated automatically once it's back" },
      { status: 503 }
    );
  }

  return NextResponse.json({ success: true, image_status: "pending" });
}
