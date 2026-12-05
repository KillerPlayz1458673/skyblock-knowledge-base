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
assert.equal(reachable.size,pages.length);
assert.equal((read('site/skills.html').match(/class="row"/g)||[]).length,13);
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
for (const skill of JSON.parse(read('data/skills.json'))) {
  const url = 'gear-'+skill.toLowerCase()+'.html';
  for (const hub of ['gear','skills']) assert.ok(read('site/'+hub+'.html').includes('href="'+url+'"'));
  const html=read('site/'+url);
  for(const marker of ['<h2>Normal</h2>','<h2>Ironman</h2>','?oldid=','0.27.3','data-key=']) assert.ok(html.includes(marker),skill+' '+marker);
}
query.value='Everstretch'; query.input();
assert.ok(results.items.some(item=>item.href==='gear-hunting.html'));
console.log(pages.length+' pages reachable. Navigation, assets, anchors, 13 skills, search and persistent checklists passed.');
