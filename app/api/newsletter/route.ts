import { env } from "cloudflare:workers";

const SUBSCRIBERS_SCHEMA = `CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id TEXT PRIMARY KEY NOT NULL,
  email TEXT NOT NULL,
  name TEXT,
  phone TEXT,
  subscribed_at TEXT NOT NULL,
  notification_status TEXT NOT NULL DEFAULT 'pending',
  notification_error TEXT
)`;
const EMAIL_INDEX = `CREATE UNIQUE INDEX IF NOT EXISTS idx_newsletter_subscribers_email ON newsletter_subscribers(email)`;
const RATE_LIMIT_SCHEMA = `CREATE TABLE IF NOT EXISTS newsletter_rate_limits (
  scope TEXT NOT NULL,
  period TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (scope, period)
)`;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_SIGNUPS_PER_HOUR = 6;

async function fingerprint(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes)).slice(0, 12).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function cleanOptional(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) || null : null;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[character] || character);
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as { email?: unknown; name?: unknown; phone?: unknown; company?: unknown };
    if (typeof body.company === "string" && body.company.trim()) return Response.json({ success: true });

    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const name = cleanOptional(body.name, 100);
    const phone = cleanOptional(body.phone, 30);
    if (!EMAIL_PATTERN.test(email) || email.length > 254) return Response.json({ error: "Enter a valid email address." }, { status: 400 });
    if (typeof body.name === "string" && body.name.trim().length > 100) return Response.json({ error: "Name must be 100 characters or fewer." }, { status: 400 });
    if (typeof body.phone === "string" && body.phone.trim().length > 30) return Response.json({ error: "Phone number must be 30 characters or fewer." }, { status: 400 });

    const now = new Date();
    const period = now.toISOString().slice(0, 13);
    const clientIp = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
    const scope = `ip:${await fingerprint(clientIp)}`;
    await env.DB.batch([env.DB.prepare(SUBSCRIBERS_SCHEMA), env.DB.prepare(EMAIL_INDEX), env.DB.prepare(RATE_LIMIT_SCHEMA)]);
    const rate = await env.DB.prepare("SELECT count FROM newsletter_rate_limits WHERE scope = ? AND period = ?").bind(scope, period).first<{ count: number }>();
    if ((rate?.count ?? 0) >= MAX_SIGNUPS_PER_HOUR) return Response.json({ error: "Too many signup attempts. Please try again later." }, { status: 429 });
    await env.DB.prepare("INSERT INTO newsletter_rate_limits (scope, period, count, updated_at) VALUES (?, ?, 1, ?) ON CONFLICT(scope, period) DO UPDATE SET count = count + 1, updated_at = excluded.updated_at").bind(scope, period, now.toISOString()).run();

    const existing = await env.DB.prepare("SELECT id FROM newsletter_subscribers WHERE email = ?").bind(email).first<{ id: string }>();
    if (existing) return Response.json({ success: true, duplicate: true });
    const subscriberId = crypto.randomUUID();
    const saved = await env.DB.prepare("INSERT OR IGNORE INTO newsletter_subscribers (id, email, name, phone, subscribed_at, notification_status) VALUES (?, ?, ?, ?, ?, 'pending')").bind(subscriberId, email, name, phone, now.toISOString()).run();
    if (!saved.meta.changes) return Response.json({ success: true, duplicate: true });

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;
    const to = process.env.RESEND_TO_EMAIL;
    if (!apiKey || !from || !to) {
      const message = "Resend environment variables are incomplete";
      await env.DB.prepare("UPDATE newsletter_subscribers SET notification_status = 'failed', notification_error = ? WHERE id = ?").bind(message, subscriberId).run();
      console.error("Newsletter notification failed", message);
      return Response.json({ success: true, saved: true });
    }

    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": `playmakers-signup-${subscriberId}` },
        body: JSON.stringify({
          from,
          to: [to],
          reply_to: email,
          subject: "New Playmakers Team Signup",
          html: `<h1>New Playmakers Team Signup</h1><p><strong>Date/time:</strong> ${escapeHtml(now.toISOString())}</p><p><strong>Subscriber email:</strong> ${escapeHtml(email)}</p>${name ? `<p><strong>Name:</strong> ${escapeHtml(name)}</p>` : ""}${phone ? `<p><strong>Phone:</strong> ${escapeHtml(phone)}</p>` : ""}`,
        }),
      });
      if (!response.ok) throw new Error(`Resend returned ${response.status}: ${(await response.text()).slice(0, 300)}`);
      await env.DB.prepare("UPDATE newsletter_subscribers SET notification_status = 'sent', notification_error = NULL WHERE id = ?").bind(subscriberId).run();
    } catch (error) {
      const message = error instanceof Error ? error.message.slice(0, 500) : "Unknown Resend error";
      await env.DB.prepare("UPDATE newsletter_subscribers SET notification_status = 'failed', notification_error = ? WHERE id = ?").bind(message, subscriberId).run();
      console.error("Newsletter notification failed", message);
    }
    return Response.json({ success: true, saved: true });
  } catch (error) {
    console.error("Newsletter signup failed", error instanceof Error ? error.message : "unknown");
    return Response.json({ error: "We couldn't save your signup. Please try again." }, { status: 500 });
  }
}
