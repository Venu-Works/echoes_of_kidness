export const dynamic = "force-dynamic";

import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import Link from "next/link";
import type { Metadata } from "next";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Story, IStoryDoc } from "@/models/Story";
import { authorActions } from "@/lib/storyLifecycle";
import type { FlattenMaps, Types } from "mongoose";

type LeanStory = FlattenMaps<IStoryDoc> & { _id: Types.ObjectId };
import { EditForm } from "@/components/EditForm";

export const metadata: Metadata = { title: "Edit story" };

export default async function EditStoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/profile");

  const { id } = await params;
  await connectDB();

  const userId = (session.user as { id: string }).id;
  let story;
  try {
    story = (await Story.findOne({ _id: id, user_id: userId }).lean()) as LeanStory | null;
  } catch {
    notFound();
  }

  if (!story) notFound();

  if (!authorActions(story.status).canEdit) {
    redirect("/profile");
  }

  // Explain what saving will do, depending on where the story is now
  const notice: Record<string, { text: string; className: string }> = {
    rejected: {
      text: "This story was not published. You can edit it below and resubmit it for review.",
      className: "bg-red-50 border-red-200 text-red-700",
    },
    approved: {
      text: "This story is published. Saving your changes takes it off the site until it has been reviewed again — usually within a few minutes.",
      className: "bg-amber-50 border-amber-200 text-amber-800",
    },
    withdrawn: {
      text: "You withdrew this story. Saving your changes sends it for review again.",
      className: "bg-sand-light border-sand text-ink",
    },
  };
  const { text, className } = notice[story.status] ?? {
    text: "This story is waiting for review. Saving your changes restarts the review with your new version.",
    className: "bg-blue-50 border-blue-200 text-blue-800",
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <Link
        href="/profile"
        className="text-sm text-muted hover:text-terracotta-600 transition-colors mb-8 inline-block"
      >
        ← Back to my stories
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ink mb-2">Edit and resubmit</h1>
        <div className={`border rounded-lg px-4 py-3 text-sm ${className}`}>{text}</div>
      </div>

      <div className="bg-white rounded-xl border border-sand p-6 md:p-8">
        <EditForm
          storyId={id}
          initialTitle={story.title}
          initialBody={story.body}
          initialThemes={story.theme as string[]}
          initialDisplayName={story.display_name}
        />
      </div>
    </div>
  );
}
