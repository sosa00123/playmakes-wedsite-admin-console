import { getChatGPTUser } from '../../../../chatgpt-auth';
import { isAdminEmail } from '../../../../admin/admin-auth';
import { importPage } from '../../../../lib/printify/catalog';
export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return Response.json({error:'Sign in required.'},{status:401});
  if (!isAdminEmail(user.email)) return Response.json({error:'Forbidden.'},{status:403});
  if (request.headers.get('origin') !== new URL(request.url).origin) return Response.json({error:'Invalid origin.'},{status:403});
  if (!request.headers.get('content-type')?.startsWith('application/json')) return Response.json({error:'Expected JSON.'},{status:415});
  let page: unknown;
  try { ({page} = await request.json()); } catch { return Response.json({error:'Invalid request.'},{status:400}); }
  if (!Number.isInteger(page) || Number(page) < 1 || Number(page) > 10000) return Response.json({error:'Invalid page.'},{status:400});
  try { return Response.json(await importPage(Number(page), user.email),{headers:{'Cache-Control':'no-store'}}); }
  catch { return Response.json({error:'Import unavailable. Check server token, shop ID, provider availability, and migrations.'},{status:503}); }
}
