import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
test('import requires identity, admin authorization, same origin, valid page and JSON',async()=>{
  let calls=0;
  globalThis.__catalogAccess={user:null,admin:false,importPage:async()=>{calls++;return {imported:0,nextPage:null};}};
  const moduleURL='data:text/javascript,'+encodeURIComponent('export async function getChatGPTUser(){return globalThis.__catalogAccess.user} export function isAdminEmail(){return globalThis.__catalogAccess.admin} export async function importPage(...args){return globalThis.__catalogAccess.importPage(...args)}');
  const hooks=registerHooks({resolve(specifier,context,next){if(context.parentURL?.endsWith('/printify/import/route.ts') && /chatgpt-auth|admin-auth|printify\/catalog/.test(specifier))return {url:moduleURL,shortCircuit:true};return next(specifier,context);}});
  try{
    const {POST}=await import('../app/api/admin/printify/import/route.ts');
    const request=(origin='https://example.test',body='{"page":1}',type='application/json')=>new Request('https://example.test/api/admin/printify/import',{method:'POST',headers:{origin,'content-type':type},body});
    assert.equal((await POST(request())).status,401);
    globalThis.__catalogAccess.user={email:'admin@example.test'};
    assert.equal((await POST(request())).status,403);
    globalThis.__catalogAccess.admin=true;
    assert.equal((await POST(request('https://other.test'))).status,403);
    assert.equal((await POST(request(undefined,'{"page":0}'))).status,400);
    assert.equal((await POST(request(undefined,'invalid'))).status,400);
    assert.equal((await POST(request(undefined,'{}','text/plain'))).status,415);
    assert.equal(calls,0);
    assert.equal((await POST(request())).status,200);assert.equal(calls,1);
  }finally{hooks.deregister();delete globalThis.__catalogAccess;}
});
