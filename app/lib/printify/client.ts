export type DraftProduct = { id: string; title: string; description: string; blueprint_id: number; print_provider_id: number; variants: { id: number; title: string; sku: string; price: number; cost: number | null; is_enabled: boolean; is_available: boolean; options: number[] }[]; images: { src: string; variant_ids: number[] }[]; options: unknown[] };
function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid provider response.');
  return value as Record<string, unknown>;
}
function text(value: unknown): string { if (typeof value !== 'string') throw new Error('Invalid provider text.'); return value; }
function number(value: unknown): number { if (!Number.isSafeInteger(value) || Number(value) < 0) throw new Error('Invalid provider number.'); return Number(value); }
function list(value: unknown): unknown[] { if (!Array.isArray(value)) throw new Error('Invalid provider list.'); return value; }
export function parseProduct(value: unknown): DraftProduct {
  const p = object(value);
  const variants = list(p.variants).map(value => {
    const v = object(value);
    if (typeof v.is_enabled !== 'boolean' || typeof v.is_available !== 'boolean') throw new Error('Invalid availability.');
    return { id: number(v.id), title: text(v.title), sku: text(v.sku), price: number(v.price), cost: v.cost == null ? null : number(v.cost), is_enabled: v.is_enabled, is_available: v.is_available, options: list(v.options).map(number) };
  });
  if (new Set(variants.map(v => v.id)).size !== variants.length) throw new Error('Duplicate variants.');
  return { id: text(p.id), title: text(p.title), description: text(p.description), blueprint_id: number(p.blueprint_id), print_provider_id: number(p.print_provider_id), variants, options: list(p.options), images: list(p.images).map(value => { const i = object(value); const src = text(i.src); if (new URL(src).protocol !== 'https:') throw new Error('Invalid image.'); return { src, variant_ids: list(i.variant_ids).map(number) }; }) };
}
export async function fetchProductPage(config: { token: string; shopId: string }, page: number, request: typeof fetch = fetch) {
  if (!config.token || !/^\d+$/.test(config.shopId) || !Number.isInteger(page) || page < 1 || page > 10000) throw new Error('Printify configuration or page is invalid.');
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await request(`https://api.printify.com/v1/shops/${config.shopId}/products.json?page=${page}&limit=10`, { headers: { Authorization: `Bearer ${config.token}`, 'User-Agent': 'WearPlaymakers-CatalogReview' }, signal: AbortSignal.timeout(15000), redirect: 'error' });
    if ((response.status === 429 || response.status >= 500) && attempt < 2) { await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1))); continue; }
    if (!response.ok) throw new Error(`Printify returned HTTP ${response.status}.`);
    const body = object(await response.json());
    const current = number(body.current_page), last = number(body.last_page), products = list(body.data).map(parseProduct);
    if (current !== page || last < current || products.length > 10) throw new Error('Invalid pagination.');
    return { products, nextPage: current < last ? current + 1 : null };
  }
  throw new Error('Printify is unavailable.');
}
