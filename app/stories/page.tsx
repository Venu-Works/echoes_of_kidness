export const dynamic = "force-dynamic";

import { Suspense } from "react";
import { connectDB } from "@/lib/mongodb";
import { Story } from "@/models/Story";
import { reactionTotal } from "@/components/StoryCard";
import { StoryFeed } from "@/components/StoryFeed";
import { ThemeFilter } from "@/components/ThemeFilter";
import Link from "next/link";

async function getStories(theme?: string, page = 1) {
  await connectDB();
  const limit = 12;
  const query: Record<string, unknown> = { status: "approved" };
  if (theme && ["love", "respect", "gratitude", "kindness", "cherished_memories"].includes(theme)) {
    query.theme = theme;
  }

  const [stories, total] = await Promise.all([
    Story.find(query)
      .sort({ published_at: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("-body")
      .lean(),
    Story.countDocuments(query),
  ]);

  return { stories, total, pages: Math.ceil(total / limit) };
}

export default async function StoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ theme?: string; page?: string }>;
}) {
  const { theme, page: pageParam } = await searchParams;
  const parsedPage = Number(pageParam ?? "1");
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const { stories, total, pages } = await getStories(theme, page);

  const themeLabel = theme
    ? theme.charAt(0).toUpperCase() + theme.slice(1)
    : "All";

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-ink mb-2">
          {themeLabel} Stories
        </h1>
        <p className="text-muted mb-5">
          {total} {total === 1 ? "story" : "stories"} published
        </p>

        <Suspense>
          <ThemeFilter />
        </Suspense>
      </div>

      {stories.length === 0 ? (
        <div className="text-center py-20 text-muted">
          <p className="text-lg mb-2">No stories yet in this category.</p>
          <Link href="/submit" className="text-terracotta-600 font-medium hover:underline">
            Be the first to share one 🌸
          </Link>
        </div>
      ) : (
        <StoryFeed
          key={`${theme ?? "all"}-${page}`}
          theme={theme}
          initialPage={page}
          initialPages={pages}
          initialStories={stories.map((story) => ({
            _id: String(story._id),
            title: story.title as string,
            display_name: story.display_name as string,
            theme: story.theme as string[],
            word_count: story.word_count as number,
            published_at: story.published_at ? new Date(story.published_at as Date).toISOString() : null,
            image_url: story.image_url as string | null,
            read_count: story.read_count as number | undefined,
            reaction_total: reactionTotal(story.reactions),
          }))}
        />
      )}
    </div>
  );
}
