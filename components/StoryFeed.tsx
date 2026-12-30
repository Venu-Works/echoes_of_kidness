"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ComponentProps } from "react";
import { StoryCard, reactionTotal } from "./StoryCard";

type FeedStory = ComponentProps<typeof StoryCard>["story"];
type ApiStory = FeedStory & { reactions?: Record<string, number> | null };

export function StoryFeed({
  initialStories,
  initialPage,
  initialPages,
  theme,
}: {
  initialStories: FeedStory[];
  initialPage: number;
  initialPages: number;
  theme?: string;
}) {
  const [stories, setStories] = useState(initialStories);
  const [page, setPage] = useState(initialPage);
  const [hasMore, setHasMore] = useState(initialPage < initialPages);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => request.current?.abort(), []);

  const loadMore = useCallback(async () => {
    if (request.current || !hasMore) return;
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError(false);

    try {
      const params = new URLSearchParams({ page: String(page + 1) });
      if (theme) params.set("theme", theme);
      const response = await fetch(`/api/stories?${params}`, {
        signal: controller.signal,
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Could not load stories");
      const data: { stories: ApiStory[]; pagination: { page: number; pages: number } } = await response.json();
      if (controller.signal.aborted) return;

      setStories((current) => {
        const ids = new Set(current.map((story) => story._id));
        const next = data.stories
          .filter((story) => !ids.has(story._id))
          .map((story) => ({ ...story, reaction_total: reactionTotal(story.reactions) }));
        return [...current, ...next];
      });
      setPage(data.pagination.page);
      setHasMore(data.stories.length > 0 && data.pagination.page < data.pagination.pages);
    } catch {
      if (!controller.signal.aborted) setError(true);
    } finally {
      if (!controller.signal.aborted) {
        request.current = null;
        setLoading(false);
      }
    }
  }, [hasMore, page, theme]);

  useEffect(() => {
    const target = sentinel.current;
    if (!target || !hasMore || loading || error || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void loadMore();
      },
      { rootMargin: "300px" }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, loading, error, loadMore]);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
        {stories.map((story) => <StoryCard key={story._id} story={story} />)}
      </div>
      <div ref={sentinel} className="text-center py-4">
        <p role="status" className="text-sm text-muted">
          {loading && "Loading more stories…"}
          {error && "Couldn't load more stories. Please try again."}
          {!hasMore && "You've reached the end of the stories."}
        </p>
        {hasMore && (
          <button
            type="button"
            onClick={() => void loadMore()}
            disabled={loading}
            className="mt-3 text-terracotta-600 font-medium hover:underline disabled:opacity-50"
          >
            {error ? "Try again" : "Load more stories"}
          </button>
        )}
      </div>
    </>
  );
}
