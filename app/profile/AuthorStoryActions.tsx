"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { AuthorActions } from "@/lib/storyLifecycle";

// Edit / withdraw / resubmit buttons on an author's own story in My stories
export function AuthorStoryActions({
  storyId,
  isPublished,
  actions,
}: {
  storyId: string;
  isPublished: boolean;
  actions: AuthorActions;
}) {
  const [busy, setBusy] = useState<"withdraw" | "resubmit" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function change(action: "withdraw" | "resubmit") {
    if (
      action === "withdraw" &&
      !confirm(
        isPublished
          ? "Take this story off Heart Witness? It will be hidden straight away. You can resubmit it later."
          : "Stop this story from being published? You can resubmit it later."
      )
    ) {
      return;
    }
    setBusy(action);
    setError(null);
    try {
      const res = await fetch(`/api/stories/${storyId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (res.ok) router.refresh();
      else setError((await res.json().catch(() => null))?.error ?? "Something went wrong — please try again.");
    } catch {
      setError("Couldn't reach the server — please check your connection and try again.");
    } finally {
      setBusy(null);
    }
  }

  const pill =
    "inline-block text-sm font-medium px-3 py-1 rounded-full border transition-colors disabled:opacity-50";

  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-2">
        {actions.canEdit && (
          <Link
            href={`/edit/${storyId}`}
            className={`${pill} text-terracotta-600 border-terracotta-300 hover:bg-terracotta-50`}
          >
            ✏️ {isPublished ? "Edit" : "Edit and resubmit"}
          </Link>
        )}
        {actions.canWithdraw && (
          <button
            onClick={() => change("withdraw")}
            disabled={!!busy}
            className={`${pill} text-muted border-sand hover:bg-cream`}
          >
            {busy === "withdraw" ? "Withdrawing…" : isPublished ? "⏸ Unpublish" : "⏸ Stop publishing"}
          </button>
        )}
        {actions.canResubmit && (
          <button
            onClick={() => change("resubmit")}
            disabled={!!busy}
            className={`${pill} text-terracotta-600 border-terracotta-300 hover:bg-terracotta-50`}
          >
            {busy === "resubmit" ? "Resubmitting…" : "↻ Resubmit for review"}
          </button>
        )}
      </div>
      {error && <p role="alert" className="text-sm text-red-700 mt-2">{error}</p>}
    </div>
  );
}
