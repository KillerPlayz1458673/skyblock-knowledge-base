import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const read = path => fs.readFileSync(path,'utf8');
const pages=fs.readdirSync('site').filter(x=>x.endsWith('.html'));
const origin='https://example.test/skyblock-knowledge-base/';
const reachable=new Set();
function visit(file) {
  if(reachable.has(file)) return;
  reachable.add(file);
  const html=read('site/'+file);
  assert.equal((html.match(/<h1>/g)||[]).length,1,file);
  for(const [,attr] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    const url=new URL(attr,new URL(file,origin));
    if(url.origin!==new URL(origin).origin) continue;
    assert.ok(url.href.startsWith(origin),attr);
    const target=url.pathname.slice(new URL(origin).pathname.length);
    assert.ok(fs.existsSync('site/'+target),file+' → '+target);
    if(url.hash) assert.ok(read('site/'+target).includes('id="'+url.hash.slice(1)+'"'));
    if(target.endsWith('.html')) visit(target);
  }
}
visit('index.html');
const skills=JSON.parse(read('data/skills.json'));
const routes=JSON.parse(read('data/profile-routes.json'));
for(const file of pages.filter(f=>!reachable.has(f))) {
  const html=read('site/'+file);
  const target=html.match(/content="0;url=([^"]+)"/)?.[1];
  assert.ok(reachable.has(target),'Missing redirect target: '+file);
}
const storage=new Map();
function run(){
  const box={dataset:{key:'normal.hub'},addEventListener(_,fn){this.change=fn}};
  const results={items:[],replaceChildren(){this.items=[]},append(x){this.items.push(x)},get childElementCount(){return this.items.length}};
  const query={addEventListener(_,fn){this.input=fn}};
  vm.runInNewContext(read('site/app.js'),{document:{querySelectorAll:()=>[box],querySelector:s=>s==='#query'?query:results,createElement:()=>({})},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}});
  return {box,query,results};
}
const {box,query,results}=run();
box.checked=true; box.change();
assert.equal(run().box.checked,true);
query.value='Deep Caverns'; query.input();
assert.ok(results.items.some(item=>item.href==='mining.html'));
query.value='no-such-location'; query.input();
assert.equal(results.textContent,'No matching guides.');
for (const [skill,route] of Object.entries(routes)) {
  const file='gear-'+skill.toLowerCase()+'.html', html=read('site/'+file);
  const count=Object.values(route.groups).flat().length;
  for(const hub of ['gear','skills']) assert.ok(read('site/'+hub+'.html').includes('href="'+file+'"'));
  assert.equal((html.match(/<img /g)||[]).length,count);
  assert.equal((html.match(/data-key=/g)||[]).length,count);
  assert.ok(route.sources.length && html.includes('Guide sources'));
  assert.doesNotMatch(html,/Ironman|Normal progression/);
}
query.value='Abyssal'; query.input();
assert.ok(results.items.some(item=>item.href==='gear-hunting.html'));
console.log('Unified skill guides, legacy redirects, artwork markup, search and checklists passed.');
