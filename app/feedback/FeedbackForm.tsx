"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const TYPES = [
  { value: "suggestion", label: "💡 Suggestion" },
  { value: "problem", label: "🛠️ Something's not working" },
  { value: "other", label: "💬 Other" },
] as const;

const MAX = 2000;

export function FeedbackForm({ signedInEmail }: { signedInEmail: string | null }) {
  const [type, setType] = useState<(typeof TYPES)[number]["value"]>("suggestion");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState(signedInEmail ?? "");
  const [website, setWebsite] = useState(""); // honeypot
  const [page, setPage] = useState<string | undefined>();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  // Remember which page on this site they came from, to help us find problems
  useEffect(() => {
    try {
      const ref = document.referrer ? new URL(document.referrer) : null;
      if (ref && ref.origin === window.location.origin && ref.pathname !== "/feedback") {
        setPage(ref.pathname + ref.search);
      }
    } catch {
      // Ignore malformed referrers
    }
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, message, email, page, website }),
      });
      if (res.ok) {
        setSent(true);
      } else {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "Something went wrong — please try again.");
      }
    } catch {
      setError("We couldn't send that — please check your connection and try again.");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="text-center py-6">
        <p className="text-4xl mb-3">🌸</p>
        <h2 className="text-xl font-semibold text-ink mb-2">Thank you!</h2>
        <p className="text-muted mb-6">
          Your message has reached the team.{email ? " If we have questions, we'll write to you." : ""}
        </p>
        <Link href="/" className="text-terracotta-700 hover:underline">
          Back to the stories →
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <fieldset>
        <legend className="block text-sm font-medium text-ink mb-2">What kind of feedback?</legend>
        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setType(t.value)}
              aria-pressed={type === t.value}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                type === t.value
                  ? "bg-terracotta-600 text-white border-terracotta-600"
                  : "bg-white text-muted border-sand hover:border-terracotta-300 hover:text-terracotta-600"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="feedback-message" className="block text-sm font-medium text-ink mb-2">
          {type === "problem" ? "What happened, and what did you expect?" : "Your message"}
        </label>
        <textarea
          id="feedback-message"
          required
          minLength={10}
          maxLength={MAX}
          rows={6}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            type === "suggestion"
              ? "It would be lovely if…"
              : type === "problem"
                ? "When I tried to…"
                : "I wanted to say…"
          }
          className="w-full border border-sand rounded-lg px-3 py-2 text-ink placeholder:text-muted-light focus:outline-none focus:ring-2 focus:ring-terracotta-500"
        />
        <p className="text-xs text-muted-light text-right mt-1">
          {message.length.toLocaleString()} / {MAX.toLocaleString()}
        </p>
      </div>

      <div>
        <label htmlFor="feedback-email" className="block text-sm font-medium text-ink mb-2">
          Your email <span className="text-muted font-normal">(optional — only if you&apos;d like a reply)</span>
        </label>
        <input
          id="feedback-email"
          type="email"
          maxLength={254}
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full border border-sand rounded-lg px-3 py-2 text-ink placeholder:text-muted-light focus:outline-none focus:ring-2 focus:ring-terracotta-500"
        />
      </div>

      <p className="text-xs text-muted">Your feedback is private and visible only to site administrators. Leave the email blank if you do not want a reply.</p>

      {/* Honeypot: invisible to people and screen readers, tempting to bots */}
      <div aria-hidden="true" className="absolute -left-[10000px] w-px h-px overflow-hidden">
        <label htmlFor="feedback-website">Website</label>
        <input
          id="feedback-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={sending || message.trim().length < 10}
        className="w-full bg-terracotta-600 text-white py-3 rounded-full font-semibold hover:bg-terracotta-700 disabled:opacity-50 transition-colors"
      >
        {sending ? "Sending…" : "Send feedback"}
      </button>
    </form>
  );
}
