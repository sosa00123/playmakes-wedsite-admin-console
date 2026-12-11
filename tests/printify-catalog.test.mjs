import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { fetchProductPage, parseProduct } from '../app/lib/printify/client.ts';

const product = {id:'product-1',title:'Pilot tee',description:'<b>Supplier text</b>',blueprint_id:1,print_provider_id:2,variants:[{id:3,title:'Blue / M',sku:'TEE-M',price:2500,cost:1200,is_enabled:true,is_available:true,options:[4,5]}],images:[{src:'https://images.example/tee.png',variant_ids:[3]}],options:[]};
test('validates variant availability, money and image protocols',()=>{
  assert.equal(parseProduct(product).variants[0].cost,1200);
  assert.throws(()=>parseProduct({...product,variants:[{...product.variants[0],price:-1}]}));
  assert.throws(()=>parseProduct({...product,variants:[{...product.variants[0],is_available:'yes'}]}));
  assert.throws(()=>parseProduct({...product,images:[{src:'javascript:alert(1)',variant_ids:[]}]}));
});
test('uses read-only paginated requests and sanitizes provider errors',async()=>{
  const config={token:'fixture-private-token',shopId:'123'};
  const result=await fetchProductPage(config,1,async(url,options)=>{
    assert.match(url,/page=1&limit=10$/); assert.equal(options.method,undefined); assert.equal(options.redirect,'error');
    return Response.json({current_page:1,last_page:2,data:[product]});
  });
  assert.equal(result.nextPage,2);
  await assert.rejects(fetchProductPage(config,1,async()=>new Response('fixture-private-token',{status:401})),error=>!error.message.includes(config.token));
  await assert.rejects(fetchProductPage(config,1,async()=>Response.json({current_page:2,last_page:2,data:[]})),/pagination/);
});
test('D1 import upserts atomically, preserves reviews, resets changed reviews and rejects stale reviews',async()=>{
  const db=new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../drizzle/0005_printify_catalog_drafts.sql',import.meta.url),'utf8'));
  function prepare(sql){let values=[];return {bind(...args){values=args;return this;},async run(){const result=db.prepare(sql).run(...values);return {meta:{changes:Number(result.changes)}};},async all(){return {results:db.prepare(sql).all(...values)};}};}
  globalThis.__printifyTestEnv={DB:{prepare,async batch(statements){db.exec('BEGIN');try{const results=[];for(const s of statements)results.push(await s.run());db.exec('COMMIT');return results;}catch(error){db.exec('ROLLBACK');throw error;}}}};
  const hooks=registerHooks({resolve(specifier,context,next){if(specifier==='cloudflare:workers')return {url:'data:text/javascript,export const env = globalThis.__printifyTestEnv;',shortCircuit:true};if(specifier==='./client' && context.parentURL?.endsWith('/printify/catalog.ts'))return next('./client.ts',context);return next(specifier,context);}});
  const originalFetch=globalThis.fetch, oldToken=process.env.PRINTIFY_API_TOKEN, oldShop=process.env.PRINTIFY_SHOP_ID;
  process.env.PRINTIFY_API_TOKEN='fixture';process.env.PRINTIFY_SHOP_ID='123';
  let current=product;
  globalThis.fetch=async()=>Response.json({current_page:1,last_page:1,data:[current]});
  try{
    const {importPage,loadDrafts,reviewDraft}=await import('../app/lib/printify/catalog.ts');
    await importPage(1,'admin@example.test');
    const draft=(await loadDrafts(1)).drafts[0];
    const form=new FormData();for(const [key,value] of Object.entries({shopId:'123',productId:product.id,status:'reviewed',notes:'Pilot approved for review only',payload:draft.payload}))form.set(key,value);
    await reviewDraft(form,'admin@example.test');await importPage(1,'admin@example.test');
    assert.equal((await loadDrafts(1)).drafts.length,1);
    assert.equal((await loadDrafts(1)).drafts[0].status,'reviewed');
    current={...product,title:'Updated pilot'};await importPage(1,'admin@example.test');
    assert.equal((await loadDrafts(1)).drafts[0].status,'draft');
    await assert.rejects(reviewDraft(form,'admin@example.test'),/changed/);
    globalThis.fetch=async()=>new Response('private provider response',{status:401});
    await assert.rejects(importPage(1,'admin@example.test'),/Import failed/);
    assert.equal(db.prepare("SELECT count(*) AS n FROM printify_import_runs WHERE status='failed'").get().n,1);
  }finally{globalThis.fetch=originalFetch;if(oldToken===undefined)delete process.env.PRINTIFY_API_TOKEN;else process.env.PRINTIFY_API_TOKEN=oldToken;if(oldShop===undefined)delete process.env.PRINTIFY_SHOP_ID;else process.env.PRINTIFY_SHOP_ID=oldShop;hooks.deregister();db.close();delete globalThis.__printifyTestEnv;}
});
