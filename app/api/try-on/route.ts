import { env } from "cloudflare:workers";
import { catalog } from "../../shop/catalog";

const MAX_PHOTO_BYTES = 900_000;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const USAGE_SCHEMA = `CREATE TABLE IF NOT EXISTS tryon_usage (
  scope TEXT NOT NULL,
  period TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (scope, period)
)`;

function configuredLimit(name: string, fallback: number) {
  const parsed = Number(process.env[name]);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

async function fingerprint(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes)).slice(0, 12).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function publicOpenAIError(message = "") {
  if (/billing|quota|credit|spend/i.test(message)) return "The virtual fitting room has reached its current AI usage capacity. Please try again later.";
  if (/rate.?limit/i.test(message)) return "The fitting room is busy right now. Please wait a minute and try again.";
  if (/verif|permission|access/i.test(message)) return "The virtual fitting room is temporarily unavailable.";
  return "We couldn't create this try-on. Please use a clear, front-facing photo and try again.";
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const photo = form.get("photo");
    const slug = form.get("productSlug");
    const selectedColor = form.get("selectedColor");
    if (form.get("consent") !== "true") return Response.json({ error: "Consent is required." }, { status: 400 });
    if (!(photo instanceof File) || !ALLOWED_TYPES.has(photo.type) || photo.size > MAX_PHOTO_BYTES) return Response.json({ error: "Choose a JPG, PNG, or WebP photo under 900 KB." }, { status: 400 });
    if (typeof slug !== "string") return Response.json({ error: "Choose a valid PlayMakers product." }, { status: 400 });
    const product = catalog.find((item) => item.slug === slug);
    if (!product) return Response.json({ error: "Choose a valid PlayMakers product." }, { status: 400 });

    const now = new Date();
    const month = now.toISOString().slice(0, 7);
    const hour = now.toISOString().slice(0, 13);
    const monthlyLimit = configuredLimit("TRYON_MONTHLY_LIMIT", 100);
    const hourlyLimit = configuredLimit("TRYON_RATE_LIMIT", 3);
    const clientIp = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
    const ipScope = `ip:${await fingerprint(clientIp)}`;
    await env.DB.prepare(USAGE_SCHEMA).run();
    const [monthly, hourly] = await env.DB.batch([
      env.DB.prepare("SELECT count FROM tryon_usage WHERE scope = ? AND period = ?").bind("global", month),
      env.DB.prepare("SELECT count FROM tryon_usage WHERE scope = ? AND period = ?").bind(ipScope, hour),
    ]);
    if ((monthly.results[0] as { count?: number } | undefined)?.count >= monthlyLimit) return Response.json({ error: "The monthly virtual try-on limit has been reached. Please check back next month." }, { status: 429 });
    if ((hourly.results[0] as { count?: number } | undefined)?.count >= hourlyLimit) return Response.json({ error: "You've reached the hourly try-on limit. Please try again later." }, { status: 429 });

    const color = typeof selectedColor === "string" ? selectedColor : product.color;
    const gallery = product.colorGalleries?.[color] ?? product.gallery;
    const productImage = product.colorImages?.[color] ?? gallery?.[1] ?? product.image;
    if (!productImage) return Response.json({ error: "This product is not available for virtual try-on yet." }, { status: 400 });
    const garmentResponse = await env.ASSETS.fetch(new Request(new URL(productImage, request.url)));
    if (!garmentResponse.ok) throw new Error("Product reference unavailable");
    const garment = new File([await garmentResponse.blob()], "playmakers-product.png", { type: garmentResponse.headers.get("content-type") || "image/png" });
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return Response.json({ error: "The virtual fitting room is temporarily unavailable." }, { status: 503 });

    const openaiForm = new FormData();
    openaiForm.append("model", "gpt-image-2");
    openaiForm.append("image[]", photo, "customer-photo.webp");
    openaiForm.append("image[]", garment, garment.name);
    openaiForm.append("size", "1024x1536");
    openaiForm.append("quality", "medium");
    openaiForm.append("output_format", "webp");
    openaiForm.append("prompt", `Create a realistic virtual try-on. Image one is the customer photo. Preserve the same person, face, hair, skin tone, body proportions, pose, lighting, and background. Dress the person naturally in the exact ${product.name}, color ${color}, from image two. Preserve the garment's material, colors, logos, graphics, cut, and details. Add physically plausible fit, folds, shadows, and occlusion. Do not add text, people, or accessories.`);
    const upstream = await fetch("https://api.openai.com/v1/images/edits", { method: "POST", headers: { Authorization: `Bearer ${apiKey}` }, body: openaiForm });
    const result = await upstream.json() as { data?: Array<{ b64_json?: string }>; error?: { message?: string } };
    if (!upstream.ok || !result.data?.[0]?.b64_json) return Response.json({ error: publicOpenAIError(result.error?.message) }, { status: 502 });

    await env.DB.batch([
      env.DB.prepare("INSERT INTO tryon_usage (scope, period, count, updated_at) VALUES (?, ?, 1, ?) ON CONFLICT(scope, period) DO UPDATE SET count = count + 1, updated_at = excluded.updated_at").bind("global", month, now.toISOString()),
      env.DB.prepare("INSERT INTO tryon_usage (scope, period, count, updated_at) VALUES (?, ?, 1, ?) ON CONFLICT(scope, period) DO UPDATE SET count = count + 1, updated_at = excluded.updated_at").bind(ipScope, hour, now.toISOString()),
    ]);
    return Response.json({ image: `data:image/webp;base64,${result.data[0].b64_json}` }, { headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  } catch (error) {
    console.error("Try-on failed", error instanceof Error ? error.message : "unknown");
    return Response.json({ error: "The virtual fitting room hit a problem. Please try again." }, { status: 500 });
  }
}
