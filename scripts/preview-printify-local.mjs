// Read-only snapshot of local draft records. No credentials or provider calls.
import { DatabaseSync } from 'node:sqlite';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const directory = path.join(root, '.wrangler/state/v3/d1/miniflare-D1DatabaseObject');
let drafts = [];
for (const name of readdirSync(directory).filter(name => name.endsWith('.sqlite') && name !== 'metadata.sqlite')) {
  const db = new DatabaseSync(path.join(directory, name), { readOnly: true });
  try {
    if (db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='printify_catalog_drafts'").get()) {
      drafts = db.prepare('SELECT product_id,title,payload,status,notes,imported_at FROM printify_catalog_drafts ORDER BY product_id').all();
      break;
    }
  } finally { db.close(); }
}
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const cards = drafts.map(row => {
  const p = JSON.parse(row.payload);
  const image = p.images.find(image => image.src.startsWith('https://'))?.src;
  return `<article>${image ? `<img loading="lazy" src="${escape(image)}" alt="${escape(row.title)} supplier mockup">` : ''}<div><span class="badge">${escape(row.status)}</span><h2>${escape(row.title)}</h2><p>${p.variants.length} variants · Blueprint ${escape(p.blueprint_id)} · Provider ${escape(p.print_provider_id)}</p><p>Imported ${escape(row.imported_at)}</p><details><summary>Variants and supplier pricing</summary><div class="tableScroll"><table><thead><tr><th>Variant</th><th>SKU</th><th>Price*</th><th>Cost*</th><th>Available</th></tr></thead><tbody>${p.variants.map(v => `<tr><td>${escape(v.title)}</td><td>${escape(v.sku)}</td><td>${escape(v.price)}</td><td>${escape(v.cost ?? 'Not supplied')}</td><td>${v.is_available ? 'Yes' : 'No'}</td></tr>`).join('')}</tbody></table></div><p>*Raw provider minor units. Currency and retail prices still require review.</p></details><details><summary>Supplier description</summary><p>${escape(p.description)}</p></details>${row.notes ? `<p>Review notes: ${escape(row.notes)}</p>` : ''}</div></article>`;
}).join('');
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Playmakers — local catalog review</title><style>${readFileSync(path.join(root,'app/admin/products/products.css'),'utf8')}body{margin:0;background:#f4f3ef}article{display:grid;grid-template-columns:180px 1fr;gap:24px}article img{width:180px;height:220px;object-fit:contain;background:#f6f6f6}.badge{display:inline-block;padding:6px 12px;background:#eee;border-radius:20px;text-transform:uppercase;font-size:12px}h1{font-size:36px}summary{cursor:pointer;padding:8px 0}@media(max-width:640px){article{grid-template-columns:1fr}article img{width:100%}}</style><main class="productAdmin"><p>PLAYMAKERS / LOCAL CATALOG</p><h1>Review imported products</h1><p class="notice">Read-only local snapshot. These products are drafts. This is separate from the interactive admin page; no approval or publishing controls are available here.</p><p><strong>${drafts.length} products · ${drafts.reduce((n,row)=>n+JSON.parse(row.payload).variants.length,0)} variants</strong></p><p>Repeated titles represent separate Printify product records. Review their designs and variants before deciding which to keep.</p>${cards || '<p>No imported drafts found.</p>'}</main></html>`;
const collections = [
  ['black-camo', 'black-camo-loose/owner-model-mockup.png', [
    ['6af345816530cc2c1f01b42c', 'All-over print hoodie'],
    ['6aed40f8aaa4c9b01b04f619', 'Tapered joggers with gathered ankle cuffs'],
  ]],
  ['black-pink', 'black-pink-set-curves-v2/owner-reference.png', [
    ['6aed46e9afe3fac9170964bd', 'Cropped hoodie with sleeve graphics'],
    ['6aed45c0f01d5dd52305fb7b', 'Leggings with curved pink panels'],
  ]],
  ['ringside', 'ringside/ringside-reference.png', [
    ['6af34436248f3a94e60ae70e', 'Fitted tee'],
    ['6af3448b14200178c706e8de', 'Biker shorts'],
  ]],
  ['woodland-camo', 'woodland-camo-owner-mockup.png', [
    ['6af327dd6b0c8bd95905c0dc', 'All-over print hoodie'],
    ['6af3277cb0cbfb3176094450', 'Tapered joggers with gathered ankle cuffs'],
  ]],
  ['cream-chocolate', 'cream-chocolate-owner-mockup.png', [
    ['6af336f26530cc2c1f01a54c', 'Collection lookbook'],
    ['6af33732ed504a317c01641d', 'Collection lookbook'],
  ]],
  ['legacy', 'legacy-owner-mockup.png', [
    ['6af33f3b248f3a94e60ae211', 'Collection lookbook'],
    ['6af33f2a5a4c0070fd073d33', 'Collection lookbook'],
    ['6af33ee5aaf83c05260d2b0e', 'Collection lookbook'],
    ['6af33ee45a4c0070fd073ce4', 'Collection lookbook'],
  ]],
  ['xs-os', 'xs-os-owner-mockup.png', [
    ['6af33dbc6530cc2c1f01acf4', 'Collection lookbook'],
    ['6af33dc46530cc2c1f01acfd', 'Collection lookbook'],
  ]],
  ['brush-playbook', 'brush-playbook-owner-mockup.png', [
    ['6af34170fa34d65eed0a16a5', 'Collection lookbook'],
    ['6af341716530cc2c1f01b034', 'Collection lookbook'],
    ['6af34136248f3a94e60ae42b', 'Collection lookbook'],
    ['6af341386530cc2c1f01affd', 'Collection lookbook'],
  ]],
  ['neon-playbook', 'neon-playbook-owner-mockup.png', [
    ['6af342e6d95a476da90d63d8', 'Collection lookbook'],
    ['6af342cded504a317c016f2f', 'Collection lookbook'],
  ]],
  ['womens-collection', 'womens-collection-owner-mockup.png', [
    ['6af33099ed504a317c015c81', 'Collection lookbook'],
    ['6af330660fd14bddad0b35c8', 'Collection lookbook'],
    ['6af3301f5a4c0070fd072d6a', 'Collection lookbook'],
    ['6af32fdab52754a6810d6794', 'Collection lookbook'],
    ['6af32fa3acad20a7f90bbbd4', 'Collection lookbook'],
    ['6af32f6eb52754a6810d672c', 'Collection lookbook'],
    ['6af32f3b71b79096bf071458', 'Collection lookbook'],
    ['6af32f14a620b92a8301ed5d', 'Collection lookbook'],
    ['6af32ef65a4c0070fd072c3b', 'Collection lookbook'],
    ['6af32ec014200178c706d401', 'Collection lookbook'],
    ['6af32ea371b79096bf0713a6', 'Collection lookbook'],
    ['6af32e8114200178c706d3c7', 'Collection lookbook'],
    ['6af32e580fd14bddad0b33f0', 'Collection lookbook'],
    ['6af32e19d95a476da90d4fac', 'Collection lookbook'],
    ['6af32dec14200178c706d329', 'Collection lookbook'],
    ['6af32dc16530cc2c1f019b8e', 'Collection lookbook'],
    ['6af32d8db52754a6810d652a', 'Collection lookbook'],
  ]],
];
const draftsById = new Map(drafts.map(row => [row.product_id, row]));
const mockups = new Map();
const storefrontDrafts = [];
for (const [collection, file, products] of collections) {
  const image = '/mockups/' + collection + '.png';
  mockups.set(image, readFileSync(path.join(root, 'outputs/printify-outfit-preflight', file)));
  for (const [id, description] of products) {
    const row = draftsById.get(id);
    if (row) storefrontDrafts.push({ row, image, description });
  }
}
const storefrontCards = storefrontDrafts.map(({ row, image, description }, index) => {
  const p = JSON.parse(row.payload);
  const decision = row.notes.match(/Owner draft retail decision: USD (\d+\.\d{2})/);
  const price = decision ? `$${Number(decision[1]).toFixed(2)}` : 'Price pending';
  const selected = [...new Set(p.variants.filter(v => v.is_available && v.is_enabled).map(v => v.title.split(' / ')[0]))];
  const gallery = p.images.filter(i => i.src.startsWith('https://')).slice(0, 3);
  return `<article class="catalogCard"><a class="catalogVisual" href="#product-${index}">${image ? `<img src="${escape(image)}" alt="${escape(p.title)}" loading="${index < 4 ? 'eager' : 'lazy'}">` : ''}<em>Preview</em></a><div class="catalogInfo"><h3>${escape(p.title)}</h3><p>${escape(description)}</p><strong>${price}</strong></div><details id="product-${index}" class="previewDetail"><summary>View product details →</summary><h3>${escape(p.title)}</h3><div class="previewGallery">${gallery.map(i => `<img src="${escape(i.src)}" loading="lazy" alt="${escape(p.title)} supplier view">`).join('')}</div><p class="previewPrice">${price}</p><p>Choose a size</p><div class="sizeOptions">${selected.map(v => `<span>${escape(v)}</span>`).join('')}</div><button type="button" disabled>Purchases unavailable in preview</button><p>Draft assortment and pricing. Shipping is not calculated. Final images, product names, and artwork still need review.</p></details></article>`;
}).join('');
const storefrontCSS = ['app/shop/shop.css','app/shop/retail.css','app/shop/shop-mobile.css'].map(file => readFileSync(path.join(root,file),'utf8')).join('\n');
const storefront = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Playmakers — proposed collection</title><style>*{box-sizing:border-box}body{margin:0;font-family:Arial,sans-serif}a{color:inherit;text-decoration:none}${storefrontCSS}.previewBanner{padding:14px 24px;background:#fff3c4;color:#111;text-align:center;font-size:13px;line-height:1.5}.previewBanner a{text-decoration:underline}.categoryRail{position:static}.previewDetail{border-top:1px solid #ddd;margin-top:14px;font-size:13px}.previewDetail summary{cursor:pointer;padding:16px 0;text-transform:uppercase;font-size:12px}.previewGallery{display:flex;gap:8px;overflow:auto}.previewGallery img{width:130px;height:170px;object-fit:contain;background:#f4f4f4}.sizeOptions{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}.sizeOptions span{border:1px solid #aaa;padding:10px;min-width:38px;text-align:center}.previewDetail button{width:100%;padding:16px;background:#222;color:white;border:0;opacity:.65}.previewDetail p{line-height:1.6}.previewPrice{font-size:20px}.catalogVisual img{object-fit:contain;width:100%;height:100%}</style><div class="previewBanner">LOCAL DESIGN PREVIEW · Purchases disabled · <a href="/">Back to draft review</a></div><main class="catalogPage"><header class="shopHeader"><a class="shopWordmark" href="/storefront"><img src="/playmakers-logo.png" alt="Playmakers"></a><a class="backHome" href="/">Draft review</a><span class="shopBag">PREVIEW ONLY</span></header><section class="shopHero"><p>PLAYMAKERS / THE NEXT COLLECTION</p><h1>THE COLLECTION</h1><span>Make every play count.</span></section><nav class="categoryRail"><span>PLAYMAKERS COLLECTIONS</span></nav><section class="catalogSection"><div class="catalogHeading"><div><p>PROPOSED STOREFRONT</p><h2>The full lineup</h2></div><span>${storefrontDrafts.length} ITEMS</span></div><div class="catalogGrid">${storefrontCards}</div></section><footer class="shopFooter"><span>Make Every Play Count</span><p>Local preview · No checkout</p></footer></main></html>`;
const server = createServer((request,response) => {
  if (request.method === 'GET' && mockups.has(request.url)) {
    response.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'no-store' });
    response.end(mockups.get(request.url));
    return;
  }
  if (request.method === 'GET' && request.url === '/playmakers-logo.png') { response.writeHead(200,{'Content-Type':'image/png','Cache-Control':'no-store'});response.end(readFileSync(path.join(root,'public/playmakers-logo.png')));return; }
  if (request.method !== 'GET' || !['/','/storefront'].includes(request.url)) { response.writeHead(404);response.end('Not found');return; }
  response.writeHead(200, { 'Content-Type':'text/html; charset=utf-8', 'Cache-Control':'no-store', 'Content-Security-Policy':"default-src 'none'; img-src 'self' https:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'" });
  response.end(request.url === '/storefront' ? storefront : html);
});
const port = Number(process.env.PLAYMAKERS_PREVIEW_PORT ?? 4197);
server.listen(port,'127.0.0.1',()=>console.log(`Read-only local catalog preview: http://127.0.0.1:${port}/ (${drafts.length} drafts)`));
