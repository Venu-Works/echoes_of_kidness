import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What Heart Witness collects, why, and the choices you have.",
};

// Plain-English policy describing what this app actually does. Review it (and
// keep it in step with the code) before launch; it is not legal advice.
const LAST_UPDATED = "2 November 2026";

export default function PrivacyPage() {
  return (
    <article className="max-w-2xl mx-auto px-4 py-12 text-muted leading-relaxed [&_h2]:text-ink [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:mt-10 [&_h2]:mb-3 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_li]:mb-1">
      <h1 className="text-3xl font-bold text-ink mb-2">Privacy Policy</h1>
      <p className="text-sm">Last updated: {LAST_UPDATED}</p>

      <p>
        Heart Witness is a place to share short, true stories. We collect as little as we
        need to run it, we don&apos;t sell your data, and we don&apos;t show advertising.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong className="text-ink">Account details</strong> — your name and email address.
          If you sign in with Google, we receive only your name, email address and whether
          Google has verified that email. We never see your Google password, and we don&apos;t
          access your Gmail, contacts or files.
        </li>
        <li>
          <strong className="text-ink">Your password</strong>, if you create one — stored only
          in scrambled (hashed) form, so nobody can read it.
        </li>
        <li>
          <strong className="text-ink">Stories you submit</strong> — the title, text, themes and
          the name you choose to show (or &ldquo;Anonymous&rdquo;).
        </li>
        <li>
          <strong className="text-ink">Reactions and reads</strong> — counted per story. If
          you&apos;re not signed in, a cookie remembers your reactions so you can&apos;t react
          twice; it contains a random ID, not personal details.
        </li>
        <li>
          <strong className="text-ink">Feedback</strong> you send us, and your email if you
          choose to include it.
        </li>
        <li>
          <strong className="text-ink">Basic technical data</strong> such as your IP address,
          used briefly to prevent spam and abuse.
        </li>
      </ul>

      <h2>How stories are reviewed</h2>
      <p>
        Every story is checked before it&apos;s published. The text is sent to AI services
        (Anthropic&apos;s Claude or Google&apos;s Gemini) to check that it&apos;s safe and on
        theme, and to Google&apos;s Gemini to draw an illustration. Some stories are also read
        by our volunteer moderators. Published stories, and their illustrations, are visible to
        everyone.
      </p>

      <h2>Services we rely on</h2>
      <ul>
        <li>MongoDB Atlas — stores accounts, stories and reactions</li>
        <li>Cloudinary — stores story illustrations</li>
        <li>Anthropic and Google — AI review and illustrations, as described above</li>
        <li>Resend — sends emails about your stories</li>
        <li>Google — sign-in, if you choose it</li>
        <li>Our hosting providers, which run the website and background processing</li>
      </ul>
      <p>These services process data on our behalf to provide Heart Witness.</p>

      <h2>Emails</h2>
      <p>
        If you have an account, we email you when your story is published or can&apos;t be
        published. We don&apos;t send marketing emails.
      </p>

      <h2>Your choices</h2>
      <ul>
        <li>Post as &ldquo;Anonymous&rdquo; so your name isn&apos;t shown on a story.</li>
        <li>Submit a story without creating an account.</li>
        <li>
          Ask us to correct or delete your account or stories at any time through our{" "}
          <Link href="/feedback" className="text-terracotta-700 hover:underline">feedback form</Link>.
          Please include the email address on your account.
        </li>
      </ul>

      <h2>Changes</h2>
      <p>
        If we change this policy, we&apos;ll update the date above. Significant changes will be
        announced on the site.
      </p>
    </article>
  );
}
