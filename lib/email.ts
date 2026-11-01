import { Resend } from "resend";
import { getSiteUrl } from "./site";

let resend: Resend | undefined;
const FROM = process.env.EMAIL_FROM ?? "Heart Witness <noreply@poppylat.com>";
const BASE_URL = getSiteUrl().origin;

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[character]!));
}

async function sendEmail(message: Parameters<Resend["emails"]["send"]>[0]) {
  resend ??= new Resend(process.env.RESEND_API_KEY);
  const result = await resend.emails.send(message);
  if (result.error) throw new Error(`Email provider rejected message: ${result.error.name}`);
}

export async function sendApprovalEmail(
  to: string,
  storyTitle: string,
  storyId: string
) {
  if (process.env.EMAIL_ENABLED === "false") return;
  try {
    await sendEmail({
      from: FROM,
      to,
      subject: `Your story has been published! 🌸`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #e11d48;">Great news! 🌸</h2>
          <p>Your story <strong>"${escapeHtml(storyTitle)}"</strong> has been approved and is now live on Heart Witness.</p>
          <p>Thank you for sharing your heart with our community.</p>
          <a href="${BASE_URL}/stories/${storyId}"
             style="display:inline-block;background:#e11d48;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;margin-top:16px;">
            Read your story →
          </a>
          <p style="margin-top:24px;color:#6b7280;font-size:14px;">
            With gratitude, the Heart Witness team
          </p>
        </div>
      `,
    });
  } catch (err) {
    console.error("[Email] Failed to send approval email:", err);
  }
}

const FEEDBACK_LABELS: Record<string, string> = {
  suggestion: "💡 Suggestion",
  problem: "🛠️ Something's not working",
  other: "💬 Other",
};

// Tells the site owners about new feedback. If the visitor left an email,
// replying to this message goes straight to them.
export async function sendFeedbackNotification(
  to: string[],
  feedback: { type: string; message: string; email: string | null; page: string | null }
) {
  if (process.env.EMAIL_ENABLED === "false" || to.length === 0) return;
  const label = FEEDBACK_LABELS[feedback.type] ?? feedback.type;
  try {
    await sendEmail({
      from: FROM,
      to,
      ...(feedback.email ? { replyTo: feedback.email } : {}),
      subject: `New feedback: ${label}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #44332D;">New feedback on Heart Witness</h2>
          <p style="color:#75675F;margin:0 0 4px;">${escapeHtml(label)}</p>
          <blockquote style="margin:16px 0;padding:12px 16px;background:#FAF7F2;border-left:3px solid #B76550;white-space:pre-line;color:#44332D;">${escapeHtml(feedback.message)}</blockquote>
          <p style="color:#75675F;font-size:14px;">
            From: ${feedback.email ? escapeHtml(feedback.email) + " (reply to this email to answer them)" : "an anonymous visitor"}<br/>
            ${feedback.page ? `Page: ${escapeHtml(feedback.page)}` : ""}
          </p>
          <a href="${BASE_URL}/admin/feedback"
             style="display:inline-block;background:#B76550;color:white;padding:10px 20px;border-radius:8px;text-decoration:none;margin-top:8px;">
            Open the feedback inbox →
          </a>
        </div>
      `,
    });
  } catch (err) {
    console.error("[Email] Failed to send feedback notification:", err);
  }
}

export async function sendRejectionEmail(
  to: string,
  storyTitle: string,
  reason: string
) {
  if (process.env.EMAIL_ENABLED === "false") return;
  try {
    await sendEmail({
      from: FROM,
      to,
      subject: `Update on your Heart Witness submission`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #374151;">Thank you for sharing your story</h2>
          <p>We reviewed <strong>"${escapeHtml(storyTitle)}"</strong> but weren't able to publish it at this time.</p>
          <p><strong>Reason:</strong> ${escapeHtml(reason)}</p>
          <p>You're welcome to revise and resubmit. We appreciate you being part of our community.</p>
          <a href="${BASE_URL}/submit"
             style="display:inline-block;background:#e11d48;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;margin-top:16px;">
            Submit another story →
          </a>
          <p style="margin-top:24px;color:#6b7280;font-size:14px;">
            With gratitude, the Heart Witness team
          </p>
        </div>
      `,
    });
  } catch (err) {
    console.error("[Email] Failed to send rejection email:", err);
  }
}
