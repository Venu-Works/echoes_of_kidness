import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { FeedbackForm } from "./FeedbackForm";

export const metadata: Metadata = {
  title: "Share feedback",
  description: "Tell us how Heart Witness could be better — ideas, problems, anything.",
};

export default async function FeedbackPage() {
  const session = await getServerSession(authOptions);

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-ink mb-2">Help us make this better</h1>
      <p className="text-muted mb-8">
        An idea, something that didn&apos;t work, or just a thought — we read every message.
      </p>
      <div className="bg-white rounded-xl border border-sand p-6 md:p-8">
        <FeedbackForm signedInEmail={session?.user?.email ?? null} />
      </div>
    </div>
  );
}
