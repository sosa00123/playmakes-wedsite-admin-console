const allowedProducts = {
  romper: { name: "Aqua Zip Romper", image: "/aqua-zip-romper.png" },
  royal: { name: "Royal Flare Set", image: "/royal-flare-set.png" },
  camoProduct: { name: "Play Count Camo Hoodie", image: "/camo-play-count-hoodie.png" },
} as const;

const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(request: Request) {
  try {
    const incoming = await request.formData();
    const photo = incoming.get("photo");
    const productId = incoming.get("productId");
    const consent = incoming.get("consent");
    if (consent !== "true") return Response.json({ error: "Consent is required." }, { status: 400 });
    if (!(photo instanceof File) || !ALLOWED_IMAGE_TYPES.has(photo.type) || photo.size > MAX_PHOTO_BYTES) return Response.json({ error: "Choose a JPG, PNG, or WebP photo under 10 MB." }, { status: 400 });
    if (typeof productId !== "string" || !(productId in allowedProducts)) return Response.json({ error: "Choose a valid PlayMakers outfit." }, { status: 400 });
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return Response.json({ error: "The fitting room is temporarily unavailable." }, { status: 503 });
    const product = allowedProducts[productId as keyof typeof allowedProducts];
    const garmentResponse = await fetch(new URL(product.image, request.url));
    if (!garmentResponse.ok) throw new Error("Garment reference unavailable");
    const garment = new File([await garmentResponse.blob()], `${productId}.png`, { type: "image/png" });
    const openaiForm = new FormData();
    openaiForm.append("model", "gpt-image-2");
    openaiForm.append("image[]", photo, "visitor-photo");
    openaiForm.append("image[]", garment, garment.name);
    openaiForm.append("size", "1024x1536");
    openaiForm.append("quality", "medium");
    openaiForm.append("output_format", "webp");
    openaiForm.append("prompt", `Create a photorealistic virtual try-on. The first image is the person and must remain recognizably the same person, pose, face, hair, body proportions, background, and lighting. Dress them naturally in the exact ${product.name} shown in the second reference image. Preserve the garment's colors, material, branding, cut, and details. Make the fit physically plausible with realistic folds, shadows, and occlusion. Do not alter age, skin tone, identity, or surroundings. Return one polished fashion photograph with no text or extra people.`);
    const response = await fetch("https://api.openai.com/v1/images/edits", { method: "POST", headers: { Authorization: `Bearer ${apiKey}` }, body: openaiForm });
    const result = await response.json() as { data?: Array<{ b64_json?: string }>; error?: { message?: string } };
    if (!response.ok || !result.data?.[0]?.b64_json) {
      console.error("OpenAI image edit failed", response.status, result.error?.message);
      return Response.json({ error: "We couldn't create this try-on. Please try another clear photo." }, { status: 502 });
    }
    return Response.json({ image: `data:image/webp;base64,${result.data[0].b64_json}` }, { headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  } catch (error) {
    console.error("Try-on request failed", error instanceof Error ? error.message : "unknown error");
    return Response.json({ error: "The fitting room hit a problem. Please try again." }, { status: 500 });
  }
}
