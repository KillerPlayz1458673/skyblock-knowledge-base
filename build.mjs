import fs from 'node:fs';
import assert from 'node:assert/strict';
const read = path => fs.readFileSync(path, 'utf8');
const json = name => JSON.parse(read('data/' + name + '.json'));
const steps = json('milestones'), sources = json('sources'), skills = json('skills');
const guides = fs.readdirSync('guides').map(file => {
  const [, header, body] = read('guides/' + file).split(/^---\s*$/m);
  return {...JSON.parse(header), body:body.trim()};
});
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const dir = 'site/';
fs.mkdirSync(dir,{recursive:true});
const byId = new Map(guides.map(g => [g.id,g]));
assert.equal(byId.size,guides.length);
const link = (id,label) => '<a href="'+esc(id)+'.html">'+esc(label)+'</a>';
function cite(id) {
  const s = sources[id];
  assert.ok(s && s.checked && s.scope && s.publisher, 'Missing evidence for '+id);
  return '<a href="'+esc(s.url+(s.revision?'?oldid='+s.revision:''))+'">'+esc(s.title)+'</a>';
}
function page(id,title,section,body) {
  const nav = [['index','Routes'],['skills','Skills'],['gear','Armor'],['activities','Activities'],['sources','Sources']];
  fs.writeFileSync(dir+id+'.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} · SkyBlock Progression Wiki</title><link rel="stylesheet" href="style.css"><script defer src="app.js"></script></head><body><a class="skip" href="#main">Skip to content</a><header><div class="bar"><a class="brand" href="index.html"><b aria-hidden="true">◆</b> SkyBlock <span>Progression Wiki</span></a><nav aria-label="Main">${nav.map(([key,label])=>link(key,label)).join(' ')}</nav></div></header><main id="main"><p class="eyebrow">${esc(section)}</p><h1>${esc(title)}</h1>${body}</main><footer>Independent player guide · Hypixel SkyBlock</footer></body></html>`);
}
function card(id) {
  const g=byId.get(id);
  return '<a class="card" href="'+id+'.html"><small>'+esc(g.kind)+'</small><strong>'+esc(g.title)+' ↗</strong><span>'+esc(g.body)+'</span></a>';
}
const cards = ids => '<div class="grid">'+ids.map(card).join('')+'</div>';
const search=[];
const routes=json('profile-routes'), equipment=json('equipment'), evidence=json('gear-sources');
const release='https://hypixel.net/threads/hypixel-skyblock-0-27-3-magic-find-rework-accessory-bag-revamp-and-more.6169127/';
const fixes='https://hypixel.net/threads/november-24th-skyblock-patch-notes.6175492/';
const patch='<p class="patch">Live patch <a href="'+release+'">0.27.3</a> · <a href="'+fixes+'">November 24 fixes</a> · Reviewed December 5, 2026</p>';
const gearId = name => 'gear-'+name.toLowerCase();
assert.ok(Object.keys(routes).every(name=>skills.includes(name)));
function gearDirectory(allSkills=false) {
  return '<div class="skill-list">'+skills.filter(skill=>allSkills||routes[skill]).map(skill=>
    '<div><strong>'+esc(skill)+'</strong>'+(routes[skill]?link(gearId(skill),'Armor guide'):'<span>No dedicated armor route</span>')+'</div>'
  ).join('')+'</div>';
}
function redirect(from,to) {
  const url=to+'.html';
  fs.writeFileSync(dir+from+'.html','<!doctype html><html lang="en"><meta charset="utf-8"><title>Guide moved</title><meta http-equiv="refresh" content="0;url='+url+'"><link rel="canonical" href="'+url+'"><a href="'+url+'">Open guide</a></html>');
}
function gearCitation(title) {
  const source=evidence[title];
  assert.ok(source?.url && /^\d+$/.test(source.revision), 'Missing verified revision for '+title);
  return '<a href="'+esc(source.url+'?oldid='+source.revision)+'">'+esc(title)+'</a>';
}
for (const name of skills) {
  const id=gearId(name), route=routes[name];
  const target=route?id:'skills';
  redirect(id+'-ironman',target);
  if (!route) { redirect(id,target); continue; }
  const groups=Object.entries(route.groups);
    const sections=groups.map(([group,names])=>{
      const rows=names.map(itemName=>{
        const item=equipment[itemName], reference=evidence[item.source];
        assert.ok(reference?.revision && item.obtain && item.image,itemName);
        const image='https://hypixelskyblock.minecraft.wiki/images/'+encodeURIComponent(item.image.replaceAll(' ','_'));
        const source=reference.url+'?oldid='+reference.revision;
        const checkKey=id+'.'+itemName.toLowerCase().replace(/[^a-z0-9]+/g,'-');
        return '<tr><th scope="row"><div class="item"><input type="checkbox" aria-label="Mark '+esc(itemName)+' acquired" data-key="'+checkKey+'"><img alt="" width="42" height="42" referrerpolicy="no-referrer" src="'+esc(image)+'"><a href="'+esc(source)+'">'+esc(itemName)+'</a></div></th><td>'+esc(item.requirement)+'</td><td>'+esc(item.obtain)+(route.notes[itemName]?'<br><small>'+esc(route.notes[itemName])+'</small>':'')+'</td></tr>';
      }).join('');
      return '<section class="equipment"><h2>'+esc(group)+'</h2><table><thead><tr><th>Armor</th><th>Requirement or use</th><th>Acquisition and upgrades</th></tr></thead><tbody>'+rows+'</tbody></table></section>';
    }).join('');
  const refs=route.sources.map(([label,url])=>'<a href="'+esc(url)+'">'+esc(label)+'</a>').join(' · ');
  page(id,name+' armor','Armor progression',sections+'<p class="patch">Guide sources · '+refs+'</p>'+patch);
  search.push({title:name+' armor',url:id+'.html',terms:groups.flatMap(([group,items])=>[group,...items]).join(' ')});
}
for(const alias of ['gear-normal','gear-ironman']) redirect(alias,'gear');
for(const alias of ['normal','ironman']) redirect(alias,'getting-started');
for(const g of guides){
  if(g.id==='ironman') continue;
  if(g.id==='gear') { page('gear','Armor progression','Armor',gearDirectory()+patch); continue; }
  assert.match(g.id,/^[a-z][a-z0-9-]*$/);
  assert.ok(['Normal','Ironman','Both'].includes(g.mode));
  assert.ok(g.steps.length && g.next.every(id=>byId.has(id)));
  const rows=g.steps.map(id=>{
    const s=steps[id];
    assert.ok(s?.body && s.title && s.requires && 'upgrade' in s);
    for(const level of Object.values(s.requires)) assert.ok(Number.isInteger(level) && level>=0);
    const gates=Object.entries(s.requires).map(([name,n])=>name==='coins'?n+' coins':name+' '+n);
    return '<li><label><input type="checkbox" data-key="'+g.id+'.'+id+'"> '+esc(s.title)+'</label><p>'+esc(s.body)+'</p><small>'+esc(gates.join(' · '))+(gates.length?' · ':'')+cite(s.source)+'</small></li>';
  });
  const gearNav=routes[g.title]?link(gearId(g.title),g.title+' armor'):'';
  page(g.id==='normal'?'getting-started':g.id,g.id==='normal'?'Getting started':g.title,g.kind,gearNav+'<h2>Milestones</h2><ol>'+rows.join('')+'</ol><h2>Continue with</h2>'+cards(g.next));
  search.push({title:g.id==='normal'?'Getting started':g.title,url:(g.id==='normal'?'getting-started':g.id)+'.html',terms:[g.body,...g.steps.map(id=>steps[id].title+' '+steps[id].body)].join(' ')});
}
page('skills','Skill directory','Skills',gearDirectory(true)+'<h2>Starter guides</h2>'+cards(['mining','combat'])+'<p>Roster source · '+cite('skills')+'</p>');
page('sources','Sources and verification','Editorial notes','<p class="lead">Milestone links identify the evidence for game mechanics. The order of steps and suggested purchases are editorial choices.</p>'+patch+'<h2>Armor references</h2><p>Item artwork and linked item records from the <a href="https://hypixelskyblock.minecraft.wiki/">Hypixel SkyBlock Wiki</a>. <a href="https://creativecommons.org/licenses/by-nc-sa/3.0/">Wiki license</a>.</p><div class="references">'+Object.keys(evidence).sort().map(gearCitation).join(' ')+'</div><h2>Starter guide references</h2>'+Object.entries(sources).map(([id,s])=>'<article><h2>'+cite(id)+'</h2><p>'+esc(s.scope)+'</p><small>'+esc(s.publisher)+' · Checked '+s.checked+(s.revision?' · Revision '+s.revision:'')+'</small></article>').join(''));
page('index','SkyBlock progression guides','Hypixel SkyBlock','<p>'+link('getting-started','Getting started')+'</p><p class="feature">'+link('gear','Browse armor progression by skill →')+'</p><h2>Find a guide</h2><label for="query">Search skills, locations and equipment</label><input id="query" type="search" placeholder="Try Deep Caverns"><div id="results" aria-live="polite"></div><h2>Skill foundations</h2>'+cards(['mining','combat'])+'<p>'+link('skills','Browse all 13 skills →')+'</p>');
fs.writeFileSync(dir+'app.js','const entries = '+JSON.stringify(search)+';\n'+read('assets/app.js'));
fs.copyFileSync('assets/style.css',dir+'style.css');
