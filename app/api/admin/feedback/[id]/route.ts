import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isObjectIdOrHexString } from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { requireStaff } from "@/lib/staff";
import { Feedback } from "@/models/Feedback";

const UpdateSchema = z.object({ status: z.enum(["new", "read", "resolved"]) });

// Admins only: feedback can contain visitors' email addresses
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { access, error } = await requireStaff("manage-team");
  if (error) return error;

  const parsed = UpdateSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const { id } = await params;
  if (!isObjectIdOrHexString(id)) {
    return NextResponse.json({ error: "Invalid feedback ID" }, { status: 400 });
  }
  try {
    await connectDB();
    const updated = await Feedback.findByIdAndUpdate(id, {
      status: parsed.data.status,
      updated_by: access.email,
      updated_at: new Date(),
    });
    if (!updated) return NextResponse.json({ error: "Feedback not found" }, { status: 404 });
  } catch (err) {
    console.error("[Feedback] Failed to update:", err);
    return NextResponse.json({ error: "Could not update feedback. Please try again." }, { status: 503 });
  }
  return NextResponse.json({ ok: true, status: parsed.data.status });
}
