import { env } from "cloudflare:workers";
import { getChatGPTUser } from "../../../chatgpt-auth";
import { isAdminEmail } from "../../../admin/admin-auth";

const BROADCASTS_SCHEMA = `CREATE TABLE IF NOT EXISTS newsletter_broadcasts (id TEXT PRIMARY KEY NOT NULL, admin_email TEXT NOT NULL, subject TEXT NOT NULL, message TEXT NOT NULL, recipient_count INTEGER NOT NULL DEFAULT 0, sent_count INTEGER NOT NULL DEFAULT 0, failed_count INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'sending', created_at TEXT NOT NULL, completed_at TEXT, error TEXT)`;
const UNSUBSCRIBES_SCHEMA = `CREATE TABLE IF NOT EXISTS newsletter_unsubscribes (subscriber_id TEXT PRIMARY KEY NOT NULL, unsubscribed_at TEXT NOT NULL)`;
type Subscriber = { id: string; email: string; name: string | null };

function escapeHtml(value: string) { return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[character] || character); }
function base64Url(bytes: Uint8Array) { let binary = ""; bytes.forEach((byte) => { binary += String.fromCharCode(byte); }); return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, ""); }
async function unsubscribeToken(subscriber: Subscriber, secret: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return base64Url(new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${subscriber.id}:${subscriber.email}`))));
}
function emailHtml(name: string | null, message: string, unsubscribeUrl: string) {
  const greeting = name ? `<p style="margin:0 0 18px;font-weight:800">Hi ${escapeHtml(name)},</p>` : "";
  const paragraphs = message.split(/\n{2,}/).map((part) => `<p style="margin:0 0 18px;font-size:16px;line-height:1.65">${escapeHtml(part).replace(/\n/g, "<br>")}</p>`).join("");
  return `<!doctype html><html><body style="margin:0;background:#f2efe7;color:#151515;font-family:Arial,Helvetica,sans-serif"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#fff;border:1px solid #d8d4ca"><tr><td style="padding:28px;border-bottom:8px solid #114dff"><img src="https://www.wearplaymakers.com/playmakers-logo.png" width="240" alt="Playmakers" style="display:block;max-width:100%;height:auto"></td></tr><tr><td style="padding:38px 28px">${greeting}${paragraphs}<p style="margin:30px 0 0;font-weight:800">Make Every Play Count.<br><span style="font-weight:400">The Playmakers Team</span></p></td></tr><tr><td style="background:#151515;color:#fff;padding:22px 28px;font-size:11px;line-height:1.6"><span style="color:#d9ff43;font-weight:800">PLAYMAKERS</span><br><a href="${escapeHtml(unsubscribeUrl)}" style="color:#ccc">Unsubscribe from team emails</a></td></tr></table></td></tr></table></body></html>`;
}
function chunks<T>(items: T[], size: number) { return Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, (index + 1) * size)); }

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({ error: "Sign in is required." }, { status: 401 });
  if (!isAdminEmail(user.email)) return Response.json({ error: "Forbidden" }, { status: 403 });
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const body = await request.json() as { subject?: unknown; message?: unknown; requestId?: unknown };
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const requestId = typeof body.requestId === "string" && /^[0-9a-f-]{36}$/i.test(body.requestId) ? body.requestId : crypto.randomUUID();
    if (!subject || subject.length > 150) return Response.json({ error: "Enter a subject of 150 characters or fewer." }, { status: 400 });
    if (!message || message.length > 10000) return Response.json({ error: "Enter a message of 10,000 characters or fewer." }, { status: 400 });
    const apiKey = process.env.RESEND_API_KEY, from = process.env.RESEND_FROM_EMAIL, replyTo = process.env.RESEND_TO_EMAIL;
    if (!apiKey || !from || !replyTo) return Response.json({ error: "Resend environment variables are incomplete." }, { status: 503 });
    await env.DB.batch([env.DB.prepare(BROADCASTS_SCHEMA), env.DB.prepare(UNSUBSCRIBES_SCHEMA)]);
    const prior = await env.DB.prepare("SELECT sent_count, failed_count, status FROM newsletter_broadcasts WHERE id = ?").bind(requestId).first<{ sent_count: number; failed_count: number; status: string }>();
    if (prior) return Response.json({ sent: prior.sent_count, failed: prior.failed_count, status: prior.status, duplicate: true });
    const subscribers = (await env.DB.prepare(`SELECT s.id, s.email, s.name FROM newsletter_subscribers s LEFT JOIN newsletter_unsubscribes u ON u.subscriber_id = s.id WHERE u.subscriber_id IS NULL ORDER BY s.subscribed_at ASC`).all<Subscriber>()).results;
    if (!subscribers.length) return Response.json({ error: "There are no active recipients." }, { status: 400 });
    await env.DB.prepare(`INSERT INTO newsletter_broadcasts (id, admin_email, subject, message, recipient_count, created_at) VALUES (?, ?, ?, ?, ?, ?)`).bind(requestId, user.email, subject, message, subscribers.length, new Date().toISOString()).run();
    let sent = 0, failed = 0, lastError: string | null = null;
    const siteOrigin = new URL(request.url).origin;
    for (const [index, group] of chunks(subscribers, 100).entries()) {
      const payload = await Promise.all(group.map(async (subscriber) => {
        const token = await unsubscribeToken(subscriber, apiKey);
        const unsubscribeUrl = `${siteOrigin}/unsubscribe?id=${encodeURIComponent(subscriber.id)}&token=${encodeURIComponent(token)}`;
        return { from, to: [subscriber.email], reply_to: replyTo, subject, html: emailHtml(subscriber.name, message, unsubscribeUrl), text: `${subscriber.name ? `Hi ${subscriber.name},\n\n` : ""}${message}\n\nMake Every Play Count.\nThe Playmakers Team\n\nUnsubscribe: ${unsubscribeUrl}` };
      }));
      const response = await fetch("https://api.resend.com/emails/batch", { method: "POST", headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `playmakers-${requestId}-${index}` }, body: JSON.stringify(payload) });
      if (response.ok) sent += group.length; else { failed += group.length; lastError = `Resend returned ${response.status}: ${(await response.text()).slice(0, 300)}`; }
      await env.DB.prepare("UPDATE newsletter_broadcasts SET sent_count = ?, failed_count = ?, error = ? WHERE id = ?").bind(sent, failed, lastError, requestId).run();
    }
    const status = failed ? (sent ? "partial" : "failed") : "sent";
    await env.DB.prepare("UPDATE newsletter_broadcasts SET status = ?, completed_at = ? WHERE id = ?").bind(status, new Date().toISOString(), requestId).run();
    return Response.json({ sent, failed, status });
  } catch (error) {
    console.error("Broadcast failed", error instanceof Error ? error.message : "unknown");
    return Response.json({ error: "The broadcast could not be sent." }, { status: 500 });
  }
}
