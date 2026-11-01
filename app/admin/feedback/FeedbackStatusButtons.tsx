"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Status = "new" | "read" | "resolved";

export function FeedbackStatusButtons({ id, status }: { id: string; status: Status }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function update(next: Status) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/feedback/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (res.ok) router.refresh();
      else setError((await res.json().catch(() => null))?.error ?? "Couldn't update — please try again");
    } catch {
      setError("Couldn't update — please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  const button =
    "px-3 py-1 border border-sand rounded-lg text-sm text-ink hover:bg-cream disabled:opacity-50 transition-colors";

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === "new" && (
        <button onClick={() => update("read")} disabled={busy} className={button}>
          Mark as read
        </button>
      )}
      {status !== "resolved" ? (
        <button onClick={() => update("resolved")} disabled={busy} className={button}>
          ✅ Resolve
        </button>
      ) : (
        <button onClick={() => update("read")} disabled={busy} className={button}>
          ↩️ Reopen
        </button>
      )}
      {error && <span role="alert" className="text-sm text-red-700">{error}</span>}
    </div>
  );
}
