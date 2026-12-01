// Midnight after December 9 in America/Sao_Paulo (UTC-03:00).
export const LATAO_RELEASE_AT = Date.parse('2026-12-10T00:00:00-03:00');
const coursePath = /^\/mentorias\/forno-de-latao(?:\/|$)/i;
export function lataoHidden(now = Date.now()) { return now < LATAO_RELEASE_AT; }
export function hideLataoReferences(html) {
  return html
    .replace(/<a\b[^>]*\bclass=["'][^"']*\bnav-dropdown__course\b[^"']*["'][^>]*>/gi, tag => tag.replace(/href=["']\/mentorias\/forno-de-latao\/["']/i, 'href="/blackfriday"'))
    .replace(/<article\b[^>]*\bid=["']forno-latao-(?:online|presencial)["'][^>]*>[\s\S]*?<\/article>/gi, '')
    .replace(/<a\b[^>]*\bhref=["'](?:https?:\/\/(?:www\.)?kuaraceramicas\.com\.br)?\/mentorias\/forno-de-latao(?:[\/#?][^"']*)?["'][^>]*>[\s\S]*?<\/a>/gi, '')
    .replace(/<url>\s*<loc>https:\/\/kuaraceramicas\.com\.br\/mentorias\/forno-de-latao\/<\/loc>[\s\S]*?<\/url>/gi, '');
}
export async function courseAvailability(request, context, now = Date.now()) {
  if (!['GET', 'HEAD'].includes(request.method)) return context.next();
  if (!lataoHidden(now)) return context.next();
  const url = new URL(request.url);
  if (coursePath.test(decodeURIComponent(url.pathname))) {
    return new Response(null, { status: 302, headers: { Location: '/mentorias/', 'Cache-Control': 'no-store', 'Netlify-CDN-Cache-Control': 'no-store' } });
  }
  // Assets and APIs are unchanged. Only documents may contain course links.
  if (/\.[a-z0-9]+$/i.test(url.pathname) && !/\.(html|xml)$/i.test(url.pathname)) return context.next();
  const response = await context.next();
  if (!/text\/html|(?:application|text)\/xml/i.test(response.headers.get('content-type') || '')) return response;
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'no-store');
  headers.set('Netlify-CDN-Cache-Control', 'no-store');
  for (const name of ['content-length', 'content-encoding', 'etag']) headers.delete(name);
  const body = request.method === 'HEAD' ? null : hideLataoReferences(await response.text());
  return new Response(body, { status: response.status, statusText: response.statusText, headers });
}
