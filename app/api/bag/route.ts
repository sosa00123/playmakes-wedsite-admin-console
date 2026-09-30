import { env } from 'cloudflare:workers';
import { catalog } from '../../shop/catalog';
import { variants, sizes, priceInCents } from '../../shop/variants';

const cookieName='playmakers_bag';
const headers={'Cache-Control':'private, no-store'};
function bagId(request:Request) { const value=request.headers.get('cookie')?.split(';').map(v=>v.trim()).find(v=>v.startsWith(cookieName+'='))?.slice(cookieName.length+1); return value && /^[a-f0-9]{64}$/.test(value) ? value : null; }
async function readBag(id:string|null) {
  if(!id) return {items:[],count:0,subtotal:0,hasUnpriced:false};
  const result=await env.DB.prepare('SELECT slug, color, size, quantity FROM shopping_bag_items WHERE bag_id = ? ORDER BY updated_at').bind(id).all<{slug:string;color:string;size:string;quantity:number}>();
  const items=result.results.flatMap(row=>{ const p=catalog.find(p=>p.slug===row.slug); if(!p)return []; const variant=variants(p).find(v=>v.color===row.color); return [{...row,name:p.name,image:variant?.image??p.image,unitPrice:priceInCents(p)}]; });
  return {items,count:items.reduce((n,i)=>n+i.quantity,0),subtotal:items.reduce((n,i)=>n+(i.unitPrice??0)*i.quantity,0),hasUnpriced:items.some(i=>i.unitPrice===null)};
}
export async function GET(request:Request){try{return Response.json(await readBag(bagId(request)),{headers});}catch{return Response.json({error:'Your bag could not be loaded. Please try again.'},{status:503,headers});}}
export async function POST(request:Request){
  try{
    if(request.headers.get('origin')!==new URL(request.url).origin) return Response.json({error:'Please use the store to update your bag.'},{status:403,headers});
    if(!request.headers.get('content-type')?.startsWith('application/json'))return Response.json({error:'Invalid request.'},{status:400,headers});
    const body=await request.json() as {slug?:unknown;color?:unknown;size?:unknown;quantity?:unknown;action?:unknown};
    const product=catalog.find(p=>p.slug===body.slug);
    if(!product||typeof body.color!=='string'||!variants(product).some(v=>v.color===body.color)||typeof body.size!=='string'||!sizes(product).includes(body.size)||!Number.isInteger(body.quantity)||Number(body.quantity)<0||Number(body.quantity)>20||!['add','set'].includes(String(body.action))) return Response.json({error:'Choose a valid product, color, size, and quantity (up to 20).'},{status:400,headers});
    const id=bagId(request)??Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
    if(body.quantity===0){await env.DB.prepare('DELETE FROM shopping_bag_items WHERE bag_id=? AND slug=? AND color=? AND size=?').bind(id,product.slug,body.color,body.size).run();}
    else {await env.DB.prepare(`INSERT INTO shopping_bag_items (bag_id,slug,color,size,quantity,updated_at) VALUES (?,?,?,?,?,?) ON CONFLICT(bag_id,slug,color,size) DO UPDATE SET quantity=${body.action==='add'?'MIN(20, shopping_bag_items.quantity + excluded.quantity)':'excluded.quantity'}, updated_at=excluded.updated_at`).bind(id,product.slug,body.color,body.size,body.quantity,new Date().toISOString()).run();}
    return Response.json(await readBag(id),{headers:{...headers,'Set-Cookie':`${cookieName}=${id}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${new URL(request.url).protocol==='https:'?'; Secure':''}`}});
  }catch{return Response.json({error:'Your bag could not be saved. Please try again.'},{status:503,headers});}
}
