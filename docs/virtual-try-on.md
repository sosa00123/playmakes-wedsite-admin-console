# PlayMakers virtual try-on

## Request flow

1. A customer opens a product's **See Yourself in PlayMakers** modal.
2. The browser validates and compresses the selected JPG, PNG, or WebP to a WebP under 900 KB.
3. The customer must explicitly consent before generation is enabled.
4. The browser sends the compressed photo, product slug, selected color, and consent flag to `POST /api/try-on`.
5. The server validates the request and resolves the authoritative product image from the catalog. Visitors cannot supply an arbitrary product reference.
6. The server checks anonymous hourly and monthly counters, calls OpenAI's image-edit endpoint, and returns the generated WebP as a non-cacheable data URL.

## Privacy and security

- `OPENAI_API_KEY` is a Sites secret and is never exposed to browser code.
- Customer photos are held only in request memory. They are not written to D1, R2, logs, or the repository.
- D1 stores only a truncated SHA-256 fingerprint of the visitor IP, time periods, counts, and update timestamps.
- Accepted photo types are limited to JPG, PNG, and WebP; the server rejects files over 900 KB.
- Product identifiers are allowlisted through the server-side catalog.
- Responses use `Cache-Control: no-store`.

## Limits

- `TRYON_RATE_LIMIT` controls attempts allowed per anonymous visitor fingerprint per UTC hour. Default: `3`.
- `TRYON_MONTHLY_LIMIT` controls total attempts per UTC month. Default: `100`.
- Attempts are reserved before the upstream request so repeated failed or abusive requests cannot bypass limits.
- Reaching either limit returns HTTP 429 with a customer-friendly fallback message.

## Operations

- Change limits through Sites environment variables and redeploy a saved version to apply the new revision.
- Inspect `tryon_usage` in the Sites D1 viewer to review aggregate usage. No customer photos are available or retained.
- OpenAI quota, billing, rate-limit, and access errors are mapped to safe messages; upstream account details are not returned to customers.
