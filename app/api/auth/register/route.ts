import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";

const RegisterSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = RegisterSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  await connectDB();

  // Case-insensitive, so "Priya@x.com" can't create a second account for "priya@x.com"
  const existing = await User.findOne({ email: parsed.data.email.trim() })
    .collation({ locale: "en", strength: 2 })
    .select("auth_provider");
  if (existing) {
    return NextResponse.json(
      {
        error:
          existing.auth_provider === "google"
            ? "This email is already registered through Google. Please use “Continue with Google”."
            : "An account with this email already exists",
      },
      { status: 409 }
    );
  }

  const password_hash = await bcrypt.hash(parsed.data.password, 12);

  await User.create({
    name: parsed.data.name,
    email: parsed.data.email,
    password_hash,
    auth_provider: "credentials",
    created_at: new Date(),
  });

  return NextResponse.json(
    { message: "Account created successfully" },
    { status: 201 }
  );
}
