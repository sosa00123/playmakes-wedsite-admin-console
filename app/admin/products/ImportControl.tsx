'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
export default function ImportControl() {
  const router = useRouter();
  const [page,setPage] = useState(1), [busy,setBusy] = useState(false), [message,setMessage] = useState('');
  async function run() {
    setBusy(true); setMessage('');
    try { const response = await fetch('/api/admin/printify/import',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({page})}); const result = await response.json(); if (!response.ok) throw new Error(result.error); setMessage(`Imported ${result.imported} drafts. ${result.nextPage ? `Next page: ${result.nextPage}.` : 'Last page reached.'}`); if (result.nextPage) setPage(result.nextPage); router.refresh(); }
    catch(error) { setMessage(error instanceof Error ? error.message : 'Import failed.'); }
    finally { setBusy(false); }
  }
  return <section><h2>Import drafts</h2><p>One page imports up to 10 products. Changed supplier data resets its review.</p><label>Provider page <input type="number" min="1" max="10000" value={page} disabled={busy} onChange={e=>setPage(Number(e.target.value))}/></label><button onClick={run} disabled={busy || !Number.isInteger(page) || page < 1 || page > 10000}>{busy ? 'Importing…' : 'Import this page'}</button><p role="status">{message}</p></section>;
}
