"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const MAX_WORDS = 500;
const MIN_WORDS = 50;

const THEMES = [
  { value: "love", label: "❤️ Love" },
  { value: "respect", label: "🤝 Respect" },
  { value: "gratitude", label: "🙏 Gratitude" },
  { value: "kindness", label: "🌱 Kindness" },
  { value: "cherished_memories", label: "🕰️ Cherished Memories" },
];

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

interface EditFormProps {
  storyId: string;
  initialTitle: string;
  initialBody: string;
  initialThemes: string[];
  initialDisplayName: string;
}

export function EditForm({
  storyId,
  initialTitle,
  initialBody,
  initialThemes,
  initialDisplayName,
}: EditFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [body, setBody] = useState(initialBody);
  const [themes, setThemes] = useState<string[]>(initialThemes);
  const [displayName, setDisplayName] = useState(
    initialDisplayName === "Anonymous" ? "" : initialDisplayName
  );
  const [anonymous, setAnonymous] = useState(initialDisplayName === "Anonymous");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const wordCount = countWords(body);
  const overLimit = wordCount > MAX_WORDS;
  const underMinimum = wordCount < MIN_WORDS && body.trim().length > 0;

  function toggleTheme(value: string) {
    setThemes((prev) =>
      prev.includes(value) ? prev.filter((t) => t !== value) : [...prev, value]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (overLimit || themes.length === 0 || wordCount < MIN_WORDS) return;

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch(`/api/stories/${storyId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          body,
          theme: themes,
          display_name: anonymous ? "Anonymous" : displayName,
          post_as_anonymous: anonymous,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Update failed. Please try again.");
        return;
      }

      router.push("/profile?submitted=resubmitted");
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Title */}
      <div>
        <label className="block text-sm font-semibold text-ink mb-1.5">
          Story title
        </label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border border-sand rounded-lg px-4 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
          required
          maxLength={200}
        />
      </div>

      {/* Story body */}
      <div>
        <div className="flex justify-between items-center mb-1.5">
          <label className="text-sm font-semibold text-ink">Your story</label>
          <span
            className={`text-sm font-medium tabular-nums ${
              overLimit
                ? "text-red-600"
                : underMinimum
                ? "text-amber-600"
                : wordCount >= 450
                ? "text-orange-500"
                : "text-muted"
            }`}
          >
            {wordCount} / {MAX_WORDS} words
          </span>
        </div>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={12}
          className={`w-full border rounded-lg px-4 py-3 text-ink leading-relaxed focus:outline-none focus:ring-2 focus:ring-terracotta-500 focus:border-transparent resize-none ${
            overLimit ? "border-red-400 bg-red-50" : "border-sand"
          }`}
          required
        />
        {overLimit && (
          <p className="text-red-600 text-sm mt-1">Please trim your story to 500 words or fewer.</p>
        )}
        {underMinimum && (
          <p className="text-amber-600 text-sm mt-1">Stories must be at least 50 words long.</p>
        )}
      </div>

      {/* Themes */}
      <div>
        <label className="block text-sm font-semibold text-ink mb-2">
          Themes <span className="text-muted-light font-normal">(select at least one)</span>
        </label>
        <div className="flex flex-wrap gap-3">
          {THEMES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => toggleTheme(value)}
              className={`px-5 py-2 rounded-full border font-medium text-sm transition-colors ${
                themes.includes(value)
                  ? "bg-terracotta-600 text-white border-terracotta-600"
                  : "bg-white text-muted border-sand hover:border-terracotta-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Post as */}
      <div>
        <label className="block text-sm font-semibold text-ink mb-2">Post as</label>
        <label className="flex items-center gap-2 mb-3 cursor-pointer">
          <input
            type="checkbox"
            checked={anonymous}
            onChange={(e) => setAnonymous(e.target.checked)}
            className="w-4 h-4 text-terracotta-600"
          />
          <span className="text-sm text-ink">Post anonymously</span>
        </label>
        {!anonymous && (
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Your display name"
            className="w-full border border-sand rounded-lg px-4 py-2.5 text-ink focus:outline-none focus:ring-2 focus:ring-terracotta-500 focus:border-transparent"
            required={!anonymous}
            maxLength={100}
          />
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || overLimit || themes.length === 0 || wordCount < MIN_WORDS}
        className="w-full bg-terracotta-600 text-white py-3 rounded-lg font-semibold hover:bg-terracotta-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {submitting ? "Resubmitting…" : "Resubmit for review 🌸"}
      </button>
    </form>
  );
}
