import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { courseAvailability, hideLataoReferences, LATAO_RELEASE_AT, lataoHidden } from '../netlify/lib/course-availability.mjs';
test('release boundary uses midnight in Brasilia', () => {
 assert.equal(lataoHidden(Date.parse('2026-12-09T23:59:59-03:00')), true);
 assert.equal(lataoHidden(LATAO_RELEASE_AT), false);
});
test('direct URLs redirect temporarily, then return the original page', async () => {
 for (const suffix of ['', '/', '/index.html', '/?preview=1', '/obrigado/']) {
  const request = new Request('https://kuaraceramicas.com.br/mentorias/forno-de-latao'+suffix);
  const context = { next: () => new Response('original') };
  const hidden = await courseAvailability(request, context, LATAO_RELEASE_AT-1);
  assert.equal(hidden.status,302); assert.equal(hidden.headers.get('location'),'/mentorias/');
  assert.equal(hidden.headers.get('cache-control'),'no-store');
  assert.equal(await (await courseAvailability(request,context,LATAO_RELEASE_AT)).text(),'original');
 }
});
test('real home, course index and sitemap lose only the hidden course entries', async () => {
 for (const file of ['index.html','mentorias/index.html','sitemap.xml']) {
  const original = await readFile(new URL('../'+file,import.meta.url),'utf8');
  const result = hideLataoReferences(original);
  assert.ok(!result.includes('/mentorias/forno-de-latao/'));
  assert.ok(result.includes('/mentorias/ceramica-geopoetica/'));
  assert.ok(!result.includes('id="forno-latao-online"'));
  assert.ok(!result.includes('id="forno-latao-presencial"'));
 }
});
test('navigation keeps Forno de Latão pointing to Black Friday during the pause', async () => {
 const html = await readFile(new URL('../index.html',import.meta.url),'utf8');
 assert.match(hideLataoReferences(html), /href="\/blackfriday"><span class="nav-dropdown__course-name">Forno de Latão/);
});

test('HTML transformation cannot be cached past release', async () => {
 const request = new Request('https://kuaraceramicas.com.br/');
 const context = { next: () => new Response('<a href="/mentorias/forno-de-latao/">Curso</a>',{headers:{'Content-Type':'text/html','ETag':'old','Cache-Control':'public,max-age=3600'}}) };
 const response = await courseAvailability(request,context,LATAO_RELEASE_AT-1);
 assert.equal(await response.text(),''); assert.equal(response.headers.get('etag'),null);
 assert.equal(response.headers.get('cache-control'),'no-store');
});
