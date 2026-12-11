import { env } from 'cloudflare:workers';
import { fetchProductPage } from './client';
export type DraftRow = { shop_id: string; product_id: string; title: string; payload: string; status: string; notes: string; imported_at: string; reviewed_by: string | null; reviewed_at: string | null };
export async function importPage(page: number, actor: string) {
  const token = process.env.PRINTIFY_API_TOKEN, shopId = process.env.PRINTIFY_SHOP_ID;
  if (!token || !shopId) throw new Error('Printify server settings are not configured.');
  const id = crypto.randomUUID(), now = new Date().toISOString();
  await env.DB.prepare("INSERT INTO printify_import_runs (id,shop_id,page,status,actor,started_at) VALUES (?,?,?,'running',?,?)").bind(id, shopId, page, actor, now).run();
  try {
    const result = await fetchProductPage({ token, shopId }, page);
    const statements = result.products.map(p => env.DB.prepare(`INSERT INTO printify_catalog_drafts (shop_id,product_id,title,payload,imported_at) VALUES (?,?,?,?,?) ON CONFLICT(shop_id,product_id) DO UPDATE SET title=excluded.title,payload=excluded.payload,imported_at=excluded.imported_at,status=CASE WHEN printify_catalog_drafts.payload=excluded.payload THEN printify_catalog_drafts.status ELSE 'draft' END,reviewed_by=CASE WHEN printify_catalog_drafts.payload=excluded.payload THEN printify_catalog_drafts.reviewed_by ELSE NULL END,reviewed_at=CASE WHEN printify_catalog_drafts.payload=excluded.payload THEN printify_catalog_drafts.reviewed_at ELSE NULL END`).bind(shopId, p.id, p.title, JSON.stringify(p), now));
    statements.push(env.DB.prepare("UPDATE printify_import_runs SET status='completed',product_count=?,next_page=?,completed_at=? WHERE id=?").bind(result.products.length, result.nextPage, new Date().toISOString(), id));
    await env.DB.batch(statements);
    return { imported: result.products.length, nextPage: result.nextPage };
  } catch {
    await env.DB.prepare("UPDATE printify_import_runs SET status='failed',completed_at=? WHERE id=?").bind(new Date().toISOString(), id).run();
    throw new Error('Import failed. Check server configuration, provider availability, and migrations.');
  }
}
export async function loadDrafts(page: number) {
  const rows = await env.DB.prepare('SELECT * FROM printify_catalog_drafts ORDER BY imported_at DESC,product_id LIMIT 21 OFFSET ?').bind((page - 1) * 20).all<DraftRow>();
  const runs = await env.DB.prepare('SELECT page,status,product_count,next_page,started_at FROM printify_import_runs ORDER BY started_at DESC LIMIT 5').all<{ page: number; status: string; product_count: number; next_page: number | null; started_at: string }>();
  return { drafts: rows.results.slice(0,20), hasMore: rows.results.length > 20, runs: runs.results };
}
export async function reviewDraft(form: FormData, actor: string) {
  const status = String(form.get('status')), notes = String(form.get('notes') ?? '');
  if (!['draft','reviewed','rejected'].includes(status) || notes.length > 2000) throw new Error('Invalid review.');
  const result = await env.DB.prepare('UPDATE printify_catalog_drafts SET status=?,notes=?,reviewed_by=?,reviewed_at=? WHERE shop_id=? AND product_id=? AND payload=?').bind(status, notes, actor, new Date().toISOString(), String(form.get('shopId')), String(form.get('productId')), String(form.get('payload'))).run();
  if (!result.meta.changes) throw new Error('Product changed. Reload before reviewing.');
}
