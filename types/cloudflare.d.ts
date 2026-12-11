// Import module-scoped types to avoid replacing browser DOM fetch types.
type D1Database = import('@cloudflare/workers-types/index.ts').D1Database;
interface Fetcher { fetch(request: Request): Promise<Response>; }
declare module 'cloudflare:workers' {
  export const env: { DB: D1Database };
}
