import Link from 'next/link';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '../admin-auth';
import { loadDrafts, reviewDraft } from '../../lib/printify/catalog';
import type { DraftProduct } from '../../lib/printify/client';
import ImportControl from './ImportControl';
import './products.css';
export const dynamic = 'force-dynamic';
async function saveReview(form: FormData) {
  'use server';
  const user = await requireAdmin('/admin/products');
  await reviewDraft(form,user.email);
  revalidatePath('/admin/products');
}
export default async function ProductsPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  await requireAdmin('/admin/products');
  const query = await searchParams, candidate = Number(query.page ?? 1), page = Number.isInteger(candidate) && candidate > 0 && candidate <= 10000 ? candidate : 1;
  let data: Awaited<ReturnType<typeof loadDrafts>>;
  try { data = await loadDrafts(page); } catch { return <main className="productAdmin"><h1>Catalog review</h1><p>Draft storage is unavailable. Apply the catalog migration to the intended local database before importing.</p><Link href="/admin/members">Member admin</Link></main>; }
  return <main className="productAdmin"><Link href="/admin/members">Member admin</Link><h1>Printify catalog review</h1><p className="notice">Private drafts only. Review does not publish products, enable checkout, or submit orders.</p><ImportControl/><section><h2>Recent imports</h2>{data.runs.length ? <ul>{data.runs.map((r,i)=><li key={i}>Page {r.page}: {r.status} · {r.product_count} products · {r.started_at}{r.next_page ? ` · next page ${r.next_page}` : ''}</li>)}</ul> : <p>No imports yet.</p>}</section>{!data.drafts.length && <p>No drafts on this page.</p>}{data.drafts.map(row=>{const p=JSON.parse(row.payload) as DraftProduct;return <article key={`${row.shop_id}/${row.product_id}`}><h2>{row.title}</h2><p>Shop {row.shop_id} · Product {row.product_id} · {row.status}</p><p>Imported {row.imported_at}{row.reviewed_at ? ` · reviewed ${row.reviewed_at}` : ''}</p><details><summary>Supplier description (plain text)</summary><p>{p.description}</p></details><p>Blueprint {p.blueprint_id} · Provider {p.print_provider_id} · {p.images.length} supplier images</p><details><summary>Options and image references</summary><pre>{JSON.stringify({options:p.options,images:p.images},null,2)}</pre></details><div className="tableScroll"><table><thead><tr><th>Variant / SKU</th><th>Retail price*</th><th>Cost*</th><th>Enabled</th><th>Available</th></tr></thead><tbody>{p.variants.map(v=><tr key={v.id}><td>{v.title}<br/>{v.sku} ({v.id})</td><td>{v.price}</td><td>{v.cost ?? 'Not supplied'}</td><td>{v.is_enabled ? 'Yes' : 'No'}</td><td>{v.is_available ? 'Yes' : 'No'}</td></tr>)}</tbody></table></div><p>*Raw provider minor units. Verify currency and approve storefront pricing before sale.</p><form action={saveReview}><input type="hidden" name="shopId" value={row.shop_id}/><input type="hidden" name="productId" value={row.product_id}/><input type="hidden" name="payload" value={row.payload}/><label>Review state <select name="status" defaultValue={row.status}><option value="draft">Draft</option><option value="reviewed">Reviewed (private)</option><option value="rejected">Rejected</option></select></label><label>Notes <textarea name="notes" maxLength={2000} defaultValue={row.notes}/></label><button>Save review</button></form></article>;})}<nav>{page>1 && <Link href={`?page=${page-1}`}>Previous</Link>} {data.hasMore && <Link href={`?page=${page+1}`}>Next</Link>}</nav></main>;
}
