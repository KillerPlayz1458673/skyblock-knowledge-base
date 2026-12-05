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
  const nav = [['index','Routes'],['skills','Skills'],['gear','Gear'],['activities','Activities'],['sources','Sources']];
  fs.writeFileSync(dir+id+'.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} · SkyBlock Progression Wiki</title><link rel="stylesheet" href="style.css"><script defer src="app.js"></script></head><body><a class="skip" href="#main">Skip to content</a><header><div class="bar"><a class="brand" href="index.html"><b aria-hidden="true">◆</b> SkyBlock <span>Progression Wiki</span></a><nav aria-label="Main">${nav.map(([key,label])=>link(key,label)).join(' ')}</nav></div></header><main id="main"><p class="eyebrow">${esc(section)}</p><h1>${esc(title)}</h1>${body}</main><footer>Independent player guide · Hypixel SkyBlock</footer></body></html>`);
}
function card(id) {
  const g=byId.get(id);
  return '<a class="card" href="'+id+'.html"><small>'+esc(g.kind)+'</small><strong>'+esc(g.title)+' ↗</strong><span>'+esc(g.body)+'</span></a>';
}
const cards = ids => '<div class="grid">'+ids.map(card).join('')+'</div>';
const search=[];
for(const g of guides){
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
  page(g.id,g.title,g.kind+' / '+g.mode,'<p class="lead">'+esc(g.body)+'</p><h2>Suggested milestones</h2><p>Check off steps as you go. This checklist is specific to this guide and browser.</p><ol>'+rows.join('')+'</ol><h2>Continue with</h2>'+cards(g.next));
  search.push({title:g.title,url:g.id+'.html',terms:[g.body,...g.steps.map(id=>steps[id].title+' '+steps[id].body)].join(' ')});
}
const skillLinks=skills.map(name=>{
  const id=name.toLowerCase(), local=byId.has(id);
  const url=local?id+'.html':'https://hypixelskyblock.minecraft.wiki/w/'+name;
  if(!local) search.push({title:name+' reference',url,terms:'skill'});
  return '<a class="row" href="'+url+'"><strong>'+esc(name)+'</strong><small>'+(local?'Foundation guide →':'Wiki reference ↗')+'</small></a>';
});
page('skills','Skill directory','Browse by skill','<p class="lead">Start with the Mining and Combat foundations, or open a skill’s community reference.</p><div class="grid">'+skillLinks.join('')+'</div><p>Roster source · '+cite('skills')+'</p>');
page('sources','Sources and verification','Editorial notes','<p class="lead">Milestone links identify the evidence for game mechanics. The order of steps and suggested purchases are editorial choices.</p>'+Object.entries(sources).map(([id,s])=>'<article><h2>'+cite(id)+'</h2><p>'+esc(s.scope)+'</p><small>'+esc(s.publisher)+' · Checked '+s.checked+(s.revision?' · Revision '+s.revision:'')+'</small></article>').join(''));
page('index','Choose your progression route','Hypixel SkyBlock','<p class="lead">Starting fresh? Choose your profile for a route from the private island to your first tool and combat unlocks.</p>'+cards(['normal','ironman'])+'<h2>Find a guide</h2><label for="query">Search skills, locations and equipment</label><input id="query" type="search" placeholder="Try Deep Caverns"><div id="results" aria-live="polite"></div><h2>Skill foundations</h2>'+cards(['mining','combat'])+'<p>'+link('skills','Browse all 13 skills →')+'</p>');
fs.writeFileSync(dir+'app.js','const entries = '+JSON.stringify(search)+';\n'+read('assets/app.js'));
fs.copyFileSync('assets/style.css',dir+'style.css');
