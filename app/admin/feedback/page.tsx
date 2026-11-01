export const dynamic = "force-dynamic";

import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import type { Metadata } from "next";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { canManageTeam, getStaffAccess } from "@/lib/staffRoles";
import { Feedback, FeedbackStatus, FeedbackType } from "@/models/Feedback";
import { FeedbackStatusButtons } from "./FeedbackStatusButtons";

export const metadata: Metadata = { title: "Admin — Feedback" };

const TYPE_LABELS: Record<FeedbackType, string> = {
  suggestion: "💡 Suggestion",
  problem: "🛠️ Something's not working",
  other: "💬 Other",
};

const STATUS_BADGE: Record<FeedbackStatus, string> = {
  new: "bg-terracotta-100 text-terracotta-700",
  read: "bg-sand-light text-muted",
  resolved: "bg-emerald-100 text-emerald-700",
};

type Item = {
  _id: unknown;
  type: FeedbackType;
  message: string;
  email: string | null;
  page: string | null;
  status: FeedbackStatus;
  created_at: Date;
  updated_by: string | null;
};

export default async function FeedbackInboxPage({
  searchParams,
}: {
  searchParams: Promise<{ show?: string; page?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  const access = await getStaffAccess(session.user?.email);
  if (!canManageTeam(access)) redirect(access ? "/admin" : "/");

  const params = await searchParams;
  const show = params.show === "all" || params.show === "resolved" ? params.show : undefined;
  const requestedPage = Number(params.page);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const pageSize = 25;
  const pageLink = (next: number) => `/admin/feedback?${new URLSearchParams({ ...(show ? { show } : {}), page: String(next) })}`;
  const filter = show === "all" ? {} : show === "resolved" ? { status: "resolved" } : { status: { $ne: "resolved" } };

  await connectDB();
  const [items, newCount, openCount, total] = await Promise.all([
    Feedback.find(filter).sort({ created_at: -1, _id: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean<Item[]>(),
    Feedback.countDocuments({ status: "new" }),
    Feedback.countDocuments({ status: { $ne: "resolved" } }),
    Feedback.countDocuments(filter),
  ]);

  const tabClass = (active: boolean) =>
    `px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
      active
        ? "bg-terracotta-600 text-white border-terracotta-600"
        : "bg-white text-muted border-sand hover:border-terracotta-300 hover:text-terracotta-600"
    }`;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <Link href="/admin" className="text-sm text-muted hover:text-terracotta-600">
        ← Review queue
      </Link>
      <h1 className="text-3xl font-bold text-ink mt-4 mb-1">Feedback</h1>
      <p className="text-muted mb-4">
        {newCount === 0 ? "Nothing new." : `${newCount} new ${newCount === 1 ? "message" : "messages"}.`}
      </p>
      <div className="flex flex-wrap gap-2 mb-8">
        <Link href="/admin/feedback" className={tabClass(!show)}>Open ({openCount})</Link>
        <Link href="/admin/feedback?show=resolved" className={tabClass(show === "resolved")}>Resolved</Link>
        <Link href="/admin/feedback?show=all" className={tabClass(show === "all")}>All</Link>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-sand text-muted">
          No feedback here yet. The form is at{" "}
          <Link href="/feedback" className="text-terracotta-700 hover:underline">/feedback</Link>.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={String(item._id)}
              className={`bg-white rounded-xl border p-5 ${item.status === "new" ? "border-terracotta-300" : "border-sand"}`}
            >
              <div className="flex flex-wrap items-center gap-2 mb-3 text-sm">
                <span className="font-medium text-ink">{TYPE_LABELS[item.type]}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${STATUS_BADGE[item.status]}`}>
                  {item.status}
                </span>
                <span className="text-muted">
                  · {new Date(item.created_at).toLocaleString()}
                </span>
              </div>
              <p className="text-ink whitespace-pre-line mb-3">{item.message}</p>
              <p className="text-xs text-muted mb-4">
                {item.email ? (
                  <>From <a href={`mailto:${item.email}`} className="text-terracotta-700 hover:underline">{item.email}</a></>
                ) : (
                  "Anonymous — no reply address"
                )}
                {item.page && item.page.startsWith("/") && !item.page.startsWith("//") && !/[\\\s]/.test(item.page) && (
                  <> · Sent from <Link href={item.page} className="text-terracotta-700 hover:underline">{item.page}</Link></>
                )}
                {item.updated_by && <> · Last updated by {item.updated_by}</>}
              </p>
              <FeedbackStatusButtons id={String(item._id)} status={item.status} />
            </div>
          ))}
        </div>
      )}
      {(page > 1 || page * pageSize < total) && (
        <nav aria-label="Feedback pages" className="flex items-center justify-between mt-6 text-sm">
          {page > 1 ? <Link href={pageLink(page - 1)} className="text-terracotta-700 hover:underline">← Previous</Link> : <span />}
          <span className="text-muted">Page {page} of {Math.max(1, Math.ceil(total / pageSize))}</span>
          {page * pageSize < total ? <Link href={pageLink(page + 1)} className="text-terracotta-700 hover:underline">Next →</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
