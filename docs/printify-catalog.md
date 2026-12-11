# Printify catalog milestone

Local implementation only. No storefront, checkout, payment or fulfillment integration is included.

The private `/admin/products` page uses the existing ChatGPT identity and ADMIN_EMAILS allowlist. The import API also requires an authenticated administrator and matching request Origin. Reviews use authenticated server actions. Supplier HTML is rendered as text, never executed.

## Activation, after review

1. Apply `drizzle/0005_printify_catalog_drafts.sql` to the intended **local** D1 database. Do not apply to remote production as part of this milestone. The page reports unavailable storage until migrated.
2. Separately configure `PRINTIFY_API_TOKEN` as a Sites runtime secret and `PRINTIFY_SHOP_ID` as server configuration when production activation is authorized. For local integration testing, use an ignored local environment file. Never paste a token into chat, source, logs or browser code. Use read-only shop/product scopes and record expiration for rotation.
3. Import one provider page (up to ten products) at a time. The page reports the next page. Repeating a page updates drafts rather than adding duplicates. Partial catalog imports do not delete or archive missing products.
4. Review supplier options, variants, prices, availability and image references. The states Draft, Reviewed and Rejected are private editorial states; none makes a product purchasable. Changed supplier snapshots reset review. Stale review submissions are rejected.

Snapshots include all variants and image associations as validated JSON in D1. Prices are raw provider minor units; currency, storefront prices, artwork and manufacturing suitability still require verification. No website-to-Printify manufacturing conversion occurs.

Each import page records actor, timestamps, status, counts and next page. Upserts and successful run completion are atomic. Failed requests get a generic safe error. Provider response bodies and credentials are never included in errors. GET requests only are sent to Printify; there are no provider write endpoints.

Run `node --test tests/printify-catalog.test.mjs`, `npx tsc --noEmit --incremental false`, and `npm run build` for local validation. Tests use fixtures and an in-memory SQLite adapter; they do not contact Printify or production D1.

The first real local import succeeded: seven products and 66 variants, all drafts. Token, shop lookup, parsing, local D1 persistence and readback were verified. No remote migration has been applied. Browser authentication for the interactive admin page remains unverified. No background sync or fulfillment is included. Interrupted running imports can be rerun safely; their original run records remain for diagnosis.

## Windows local helpers

On Node 24, use `node --env-file=.env.local scripts/import-printify-local.mjs 1` for an authorized local import. It uses the same import service, database identity and `.wrangler/state/v3/d1` storage as the Vite configuration. A temporary authenticated local Worker bridge avoids a hanging Miniflare Node binding bridge; it closes after the import. No production settings or provider products are changed.

Use `node scripts/preview-printify-local.mjs` for a read-only local snapshot at `http://127.0.0.1:4197/`. It reads only local draft records, has no mutation endpoints, and does not load credentials. Supplier image URLs load in the browser. This snapshot is separate from the interactive admin page and contains no review controls.
