import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The simple rules for sharing and reading stories on Heart Witness.",
};

// Plain-English terms. Review before launch; this is not legal advice.
const LAST_UPDATED = "2 November 2026";

export default function TermsPage() {
  return (
    <article className="max-w-2xl mx-auto px-4 py-12 text-muted leading-relaxed [&_h2]:text-ink [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:mt-10 [&_h2]:mb-3 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_li]:mb-1">
      <h1 className="text-3xl font-bold text-ink mb-2">Terms of Use</h1>
      <p className="text-sm">Last updated: {LAST_UPDATED}</p>

      <p>
        Heart Witness is a home for real stories of kindness, gratitude, love, respect and
        cherished memories. By using the site you agree to these terms.
      </p>

      <h2>Sharing your story</h2>
      <ul>
        <li>Share stories that are true and that are yours to tell.</li>
        <li>
          Be careful with other people&apos;s privacy: avoid full names, contact details or
          anything that would embarrass or harm someone who hasn&apos;t agreed to be included.
        </li>
        <li>No hate, harassment, violence, explicit content, advertising or spam.</li>
      </ul>

      <h2>Review and publishing</h2>
      <p>
        Every story is reviewed — by AI and sometimes by our moderators — before it appears. We
        may decline, or later remove, any story that doesn&apos;t fit these terms or the spirit
        of the site. Published stories get an AI-drawn illustration based on the story.
      </p>

      <h2>Your content</h2>
      <p>
        You keep ownership of your stories. By submitting one, you allow Heart Witness to
        publish it, display it with an illustration, and share it on the site and in previews
        when people share a link to it. You can ask us to remove your story at any time through
        the{" "}
        <Link href="/feedback" className="text-terracotta-700 hover:underline">feedback form</Link>.
      </p>

      <h2>Your account</h2>
      <p>
        Keep your password private. If you sign in with Google, your Google account&apos;s
        security protects your Heart Witness account. We may suspend accounts that break these
        terms.
      </p>

      <h2>No guarantees</h2>
      <p>
        Stories are personal accounts shared by members of the community; we don&apos;t verify
        every detail. The site is provided as is, and we may change or pause features.
      </p>

      <h2>Contact</h2>
      <p>
        Questions or concerns? Reach us through the{" "}
        <Link href="/feedback" className="text-terracotta-700 hover:underline">feedback form</Link>.
        See also our{" "}
        <Link href="/privacy" className="text-terracotta-700 hover:underline">Privacy Policy</Link>.
      </p>
    </article>
  );
}
