import { env } from "cloudflare:workers";

const SCHEMA = `CREATE TABLE IF NOT EXISTS newsletter_unsubscribes (subscriber_id TEXT PRIMARY KEY NOT NULL, unsubscribed_at TEXT NOT NULL)`;
function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  return Uint8Array.from(atob(normalized), (character) => character.charCodeAt(0));
}

export async function POST(request: Request) {
  try {
    const data = await request.formData();
    const id = typeof data.get("id") === "string" ? String(data.get("id")) : "";
    const token = typeof data.get("token") === "string" ? String(data.get("token")) : "";
    const apiKey = process.env.RESEND_API_KEY;
    if (!id || !token || !apiKey) return new Response("Invalid unsubscribe link.", { status: 400 });
    const subscriber = await env.DB.prepare("SELECT id, email FROM newsletter_subscribers WHERE id = ?").bind(id).first<{ id: string; email: string }>();
    if (!subscriber) return new Response("Invalid unsubscribe link.", { status: 400 });
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(apiKey), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    const valid = await crypto.subtle.verify("HMAC", key, decodeBase64Url(token), new TextEncoder().encode(`${subscriber.id}:${subscriber.email}`));
    if (!valid) return new Response("Invalid unsubscribe link.", { status: 400 });
    await env.DB.prepare(SCHEMA).run();
    await env.DB.prepare("INSERT OR REPLACE INTO newsletter_unsubscribes (subscriber_id, unsubscribed_at) VALUES (?, ?)").bind(id, new Date().toISOString()).run();
    return Response.redirect(new URL("/unsubscribe?success=1", request.url), 303);
  } catch { return new Response("Unable to unsubscribe.", { status: 400 }); }
}
