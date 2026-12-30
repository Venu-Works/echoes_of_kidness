"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const MAX_GUIDANCE = 500;

export function RegenerateImageButton({
  storyId,
  imageStatus,
  currentGuidance,
}: {
  storyId: string;
  imageStatus: string;
  currentGuidance?: string | null;
}) {
  const [state, setState] = useState<"idle" | "editing" | "loading" | "queued" | "delayed" | "error">(
    imageStatus === "pending" ? "queued" : "idle"
  );
  const [guidance, setGuidance] = useState(currentGuidance ?? "");
  const [errorText, setErrorText] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (state !== "queued" && state !== "delayed") return;
    const timer = setInterval(() => router.refresh(), 5000);
    return () => clearInterval(timer);
  }, [state, router]);

  async function regenerate() {
    setState("loading");
    setErrorText(null);
    try {
      const res = await fetch(`/api/admin/stories/${storyId}/image`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guidance }),
      });
      if (res.ok) {
        setState("queued");
        router.refresh();
        return;
      }
      // 503 = queue unavailable; the story is still owed an image and the
      // worker will pick it up automatically
      if (res.status === 503) return setState("delayed");
      setErrorText((await res.json().catch(() => null))?.error ?? null);
      setState("error");
    } catch {
      setState("error");
    }
  }

  return (
    <div className="text-sm mb-8">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-muted-light">Admin:</span>
        {state === "queued" ? (
          <>
            <span className="text-amber-600">
              🎨 Preparing the image{guidance.trim() ? " with your correction" : ""}…
            </span>
            <button onClick={() => router.refresh()} className="text-muted underline hover:text-ink">
              Refresh
            </button>
          </>
        ) : state !== "editing" && state !== "loading" ? (
          <button
            onClick={() => setState("editing")}
            className="px-3 py-1 border border-sand rounded-lg text-ink hover:bg-cream transition-colors"
          >
            🎨 Regenerate image
          </button>
        ) : null}
        {imageStatus === "failed" && state === "idle" && (
          <span className="text-red-600">The last image generation attempt failed.</span>
        )}
      </div>

      {(state === "editing" || state === "loading" || state === "error") && (
        <div className="mt-3 bg-white border border-sand rounded-xl p-4">
          <label htmlFor="image-guidance" className="block font-medium text-ink mb-1">
            What should change? <span className="text-muted font-normal">(optional)</span>
          </label>
          <p className="text-xs text-muted mb-2">
            For example: &ldquo;make the grandmother older&rdquo;, &ldquo;show the bus in the
            background&rdquo;, &ldquo;two friends, not three&rdquo;. Leave empty to simply try again.
          </p>
          <textarea
            id="image-guidance"
            rows={3}
            maxLength={MAX_GUIDANCE}
            value={guidance}
            onChange={(e) => setGuidance(e.target.value)}
            className="w-full border border-sand rounded-lg px-3 py-2 text-ink placeholder:text-muted-light focus:outline-none focus:ring-2 focus:ring-terracotta-500"
            placeholder="Describe the correction…"
          />
          <div className="flex flex-wrap items-center gap-3 mt-2">
            <button
              onClick={regenerate}
              disabled={state === "loading"}
              className="bg-terracotta-600 text-white px-4 py-1.5 rounded-lg font-medium hover:bg-terracotta-700 disabled:opacity-50 transition-colors"
            >
              {state === "loading" ? "Queuing…" : guidance.trim() ? "Regenerate with this correction" : "Regenerate"}
            </button>
            <button
              onClick={() => { setState("idle"); setErrorText(null); }}
              disabled={state === "loading"}
              className="text-muted hover:text-ink"
            >
              Cancel
            </button>
            <span className="text-xs text-muted-light ml-auto">
              {guidance.length} / {MAX_GUIDANCE}
            </span>
          </div>
          {state === "error" && (
            <p role="alert" className="text-red-600 mt-2">
              {errorText ?? "Could not queue the image. Please try again."}
            </p>
          )}
        </div>
      )}

      {state === "delayed" && (
        <p className="text-amber-700 mt-2">
          The image queue is unavailable right now. The image will be generated automatically once it&apos;s back.
        </p>
      )}
    </div>
  );
}
