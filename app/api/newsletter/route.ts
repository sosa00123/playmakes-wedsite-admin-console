import { env } from "cloudflare:workers";

const SUBSCRIBERS_SCHEMA = `CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id TEXT PRIMARY KEY NOT NULL,
  email TEXT NOT NULL,
  name TEXT,
  phone TEXT,
  subscribed_at TEXT NOT NULL,
  notification_status TEXT NOT NULL DEFAULT 'pending',
  notification_error TEXT,
  confirmation_status TEXT NOT NULL DEFAULT 'pending',
  confirmation_error TEXT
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

async function sendEmail(apiKey: string, idempotencyKey: string, payload: Record<string, unknown>) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error(`Resend returned ${response.status}: ${(await response.text()).slice(0, 300)}`);
}

function confirmationEmail(name: string | null) {
  const salutation = name ? `<p style="margin:0 0 12px;color:#114dff;font-size:11px;font-weight:800;letter-spacing:2px">WELCOME, ${escapeHtml(name.toUpperCase())}</p>` : "";
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#f2efe7;color:#151515;font-family:Arial,Helvetica,sans-serif"><div style="display:none;max-height:0;overflow:hidden">You're officially part of the Playmakers team.</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2efe7"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border:1px solid #d8d4ca"><tr><td align="center" style="background:#f2efe7;padding:28px 24px;border-bottom:8px solid #114dff"><img src="https://www.wearplaymakers.com/playmakers-logo.png" width="260" alt="Playmakers" style="display:block;width:100%;max-width:260px;height:auto;margin:0 auto;border:0" /></td></tr><tr><td style="padding:42px 28px">${salutation}<h1 style="margin:0 0 22px;font-size:40px;line-height:1.05;letter-spacing:-2px;font-weight:900">Welcome to the<br><span style="color:#114dff">Playmakers team.</span></h1><p style="margin:0 0 26px;font-size:16px;line-height:1.65">You're officially on the roster. Be first to hear about new drops, exclusive releases, behind-the-scenes moments, and special opportunities from Playmakers.</p><table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 30px"><tr><td style="background:#114dff"><a href="https://www.wearplaymakers.com" style="display:inline-block;padding:16px 24px;color:#ffffff;text-decoration:none;font-size:12px;font-weight:800;letter-spacing:1.2px;text-transform:uppercase">Shop the collection&nbsp;&nbsp;↗</a></td><td width="8" style="background:#d9ff43"></td></tr></table><p style="margin:0 0 28px;font-size:14px;line-height:1.6;color:#555">Follow the journey and stay connected.</p><p style="margin:0;font-size:16px;line-height:1.55;font-weight:800">Make Every Play Count.<br><span style="font-weight:400">The Playmakers Team</span></p></td></tr><tr><td style="background:#151515;color:#ffffff;padding:24px 28px;font-size:11px;letter-spacing:1.5px"><span style="color:#d9ff43">PLAYMAKERS</span> / MAKE EVERY PLAY COUNT</td></tr></table></td></tr></table></body></html>`;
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
    const saved = await env.DB.prepare("INSERT OR IGNORE INTO newsletter_subscribers (id, email, name, phone, subscribed_at, notification_status, confirmation_status) VALUES (?, ?, ?, ?, ?, 'pending', 'pending')").bind(subscriberId, email, name, phone, now.toISOString()).run();
    if (!saved.meta.changes) return Response.json({ success: true, duplicate: true });

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;
    const to = process.env.RESEND_TO_EMAIL;
    if (!apiKey || !from || !to) {
      const message = "Resend environment variables are incomplete";
      await env.DB.prepare("UPDATE newsletter_subscribers SET notification_status = 'failed', notification_error = ?, confirmation_status = 'failed', confirmation_error = ? WHERE id = ?").bind(message, message, subscriberId).run();
      console.error("Newsletter notification failed", message);
      return Response.json({ success: true, saved: true });
    }

    try {
      await sendEmail(apiKey, `playmakers-signup-${subscriberId}`, {
        from, to: [to], reply_to: email, subject: "New Playmakers Team Signup",
        html: `<h1>New Playmakers Team Signup</h1><p><strong>Date/time:</strong> ${escapeHtml(now.toISOString())}</p><p><strong>Subscriber email:</strong> ${escapeHtml(email)}</p>${name ? `<p><strong>Name:</strong> ${escapeHtml(name)}</p>` : ""}${phone ? `<p><strong>Phone:</strong> ${escapeHtml(phone)}</p>` : ""}`,
      });
      await env.DB.prepare("UPDATE newsletter_subscribers SET notification_status = 'sent', notification_error = NULL WHERE id = ?").bind(subscriberId).run();
    } catch (error) {
      const message = error instanceof Error ? error.message.slice(0, 500) : "Unknown Resend error";
      await env.DB.prepare("UPDATE newsletter_subscribers SET notification_status = 'failed', notification_error = ? WHERE id = ?").bind(message, subscriberId).run();
      console.error("Newsletter notification failed", message);
    }

    try {
      await sendEmail(apiKey, `playmakers-confirmation-${subscriberId}`, {
        from, to: [email], reply_to: to, subject: "Welcome to the Playmakers Team",
        html: confirmationEmail(name),
        text: `${name ? `Welcome, ${name}.\n\n` : ""}Welcome to the Playmakers team.\n\nYou're officially on the roster. Be first to hear about new drops, exclusive releases, behind-the-scenes moments, and special opportunities from Playmakers.\n\nShop the collection: https://www.wearplaymakers.com\n\nFollow the journey and stay connected.\n\nMake Every Play Count.\nThe Playmakers Team`,
      });
      await env.DB.prepare("UPDATE newsletter_subscribers SET confirmation_status = 'sent', confirmation_error = NULL WHERE id = ?").bind(subscriberId).run();
    } catch (error) {
      const message = error instanceof Error ? error.message.slice(0, 500) : "Unknown Resend error";
      await env.DB.prepare("UPDATE newsletter_subscribers SET confirmation_status = 'failed', confirmation_error = ? WHERE id = ?").bind(message, subscriberId).run();
      console.error("Subscriber confirmation failed", message);
    }
    return Response.json({ success: true, saved: true });
  } catch (error) {
    console.error("Newsletter signup failed", error instanceof Error ? error.message : "unknown");
    return Response.json({ error: "We couldn't save your signup. Please try again." }, { status: 500 });
  }
}
