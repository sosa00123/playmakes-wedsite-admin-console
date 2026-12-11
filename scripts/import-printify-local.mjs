// Local-only helper. Secrets are loaded by Node's --env-file option, never logged.
import { Miniflare } from 'miniflare';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const bridgeSecret = crypto.randomUUID();
const runtime = new Miniflare({
  host: '127.0.0.1', modules: true, compatibilityDate: '2026-05-15',
  d1Databases: { DB: '00000000-0000-4000-8000-000000000000' },
  d1Persist: '.wrangler/state/v3/d1',
  bindings: { LOCAL_BRIDGE_SECRET: bridgeSecret },
  // Avoid Miniflare's synchronous Node binding bridge on Windows. Requests run
  // real D1 queries inside a local Worker, protected with an ephemeral secret.
  script: `export default { async fetch(request, env) {
    if (request.method !== 'POST' || request.headers.get('x-local-bridge') !== env.LOCAL_BRIDGE_SECRET) return new Response('Forbidden', {status:403});
    try {
      const body = await request.json();
      const statements = body.statements.map(s => env.DB.prepare(s.sql).bind(...s.values));
      return Response.json(await env.DB.batch(statements));
    } catch { return Response.json({error:'Local database operation failed.'}, {status:500}); }
  }};`,
});

async function batch(statements) {
  const response = await runtime.dispatchFetch('http://localhost/local-db', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-local-bridge': bridgeSecret },
    body: JSON.stringify({ statements: statements.map(s => ({ sql: s.sql, values: s.values })) }),
  });
  if (!response.ok) throw new Error('Local database operation failed.');
  return response.json();
}
function prepare(sql) {
  return { sql, values: [], bind(...values) { this.values = values; return this; }, async run() { return (await batch([this]))[0]; }, async all() { return (await batch([this]))[0]; } };
}

let hooks;
try {
  const page = Number(process.argv[2] ?? 1);
  if (!Number.isInteger(page) || page < 1 || page > 10000) throw new Error('Invalid page.');
  const migration = readFileSync('drizzle/0005_printify_catalog_drafts.sql', 'utf8');
  await batch(migration.split('--> statement-breakpoint').map(s => s.trim()).filter(Boolean).map(s => prepare(s.replace('CREATE TABLE ', 'CREATE TABLE IF NOT EXISTS '))));
  globalThis.__localPrintifyEnv = { DB: { prepare, batch } };
  hooks = registerHooks({ resolve(specifier, context, next) {
    if (specifier === 'cloudflare:workers') return { url: 'data:text/javascript,export const env=globalThis.__localPrintifyEnv;', shortCircuit: true };
    if (specifier === './client' && context.parentURL?.endsWith('/printify/catalog.ts')) return next('./client.ts', context);
    return next(specifier, context);
  } });
  const { importPage, loadDrafts } = await import('../app/lib/printify/catalog.ts');
  const result = await importPage(page, 'local-owner-import');
  const data = await loadDrafts(1);
  console.log(JSON.stringify({ status: 'success', storage: 'local D1 only', ...result, drafts: data.drafts.map(row => ({ title: row.title, status: row.status, variants: JSON.parse(row.payload).variants.length })) }));
} catch {
  console.error('Local import failed. Check local configuration, network access, and database readiness. No credentials or provider bodies were displayed.');
  process.exitCode = 1;
} finally {
  hooks?.deregister();
  delete globalThis.__localPrintifyEnv;
  await runtime.dispose();
}
