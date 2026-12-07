import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const code=readFileSync(new URL('../meta-pixel.js',import.meta.url),'utf8');
function run(pathname,stored=null){
 const nodes=[],scripts=[],storage=new Map(stored?[['kuara-advertising-consent-v1',stored]]:[]);
 const document={head:{appendChild(s){scripts.push(s)}},body:{appendChild(n){nodes.push(n)}},createElement(){return {listeners:{},setAttribute(){},addEventListener(k,fn){this.listeners[k]=fn},querySelector(){return {focus(){}}}}}};
 const window={};
 vm.runInNewContext(code,{window,document,location:{pathname},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}});
 return {window,scripts,nodes,choose(value){nodes[0].listeners.click({target:{closest(){return {dataset:{consent:value}}}}})},events(){return (window.fbq?.queue||[]).map(x=>Array.from(x))}};
}
test('unknown and rejected choices send nothing and load no Meta resources',()=>{
 for(const state of [null,'rejected']){const r=run('/',state);assert.equal(r.scripts.length,0);assert.equal(r.window.fbq,undefined)}
});
test('acceptance initializes once, records PageView and only campaign ViewContent',()=>{
 for(const url of ['/','/mentorias/forno-de-latao/','/blackfriday','/blackfriday/','/black-friday/','/black-friday/vendas','/black-friday/vendas.html','/black-friday/index.html','/black-friday/obrigado/']){
  const r=run(url);r.choose('accepted');r.choose('accepted');
  assert.equal(r.scripts.length,1);assert.equal(r.scripts[0].src,'https://connect.facebook.net/en_US/fbevents.js');
  assert.equal(r.events().filter(x=>x[0]==='init'&&x[1]==='1428913865258680').length,1);
  assert.equal(r.events().filter(x=>x[1]==='PageView').length,1);
  const campaign=url.startsWith('/black')&&!url.includes('obrigado');
  assert.equal(r.events().filter(x=>x[1]==='ViewContent').length,campaign?1:0,url);
 }
});
test('saved acceptance loads automatically; revoking blocks Meta consent',()=>{
 const r=run('/','accepted');assert.equal(r.scripts.length,1);r.choose('rejected');assert.deepEqual(r.events().at(-1),['consent','revoke']);
});
test('production headers allow Meta without relaxing inline scripts',()=>{
 const h=readFileSync(new URL('../_headers',import.meta.url),'utf8');assert.match(h,/script-src 'self' https:\/\/connect.facebook.net/);assert.match(h,/img-src 'self' data: https:\/\/www.facebook.com/);assert.doesNotMatch(h,/unsafe-inline/);
});
