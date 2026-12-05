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
const routes=json('gear'), evidence=json('gear-sources');
const release='https://hypixel.net/threads/hypixel-skyblock-0-27-3-magic-find-rework-accessory-bag-revamp-and-more.6169127/';
const fixes='https://hypixel.net/threads/november-24th-skyblock-patch-notes.6175492/';
const patch='<p class="patch">Live patch <a href="'+release+'">0.27.3</a> · <a href="'+fixes+'">November 24 fixes</a> · Reviewed December 5, 2026</p>';
const gearId = name => 'gear-'+name.toLowerCase();
assert.deepEqual(Object.keys(routes).sort(), [...skills].sort());
function gearDirectory() {
  return '<div class="directory">'+skills.map(name =>
    '<a class="row" href="'+gearId(name)+'.html"><strong>'+esc(name)+'</strong><small>'+routes[name].stages.length+' milestones →</small></a>'
  ).join('')+'</div>';
}
function gearCitation(title) {
  const source=evidence[title];
  assert.ok(source?.url && /^\d+$/.test(source.revision), 'Missing verified revision for '+title);
  return '<a href="'+esc(source.url+'?oldid='+source.revision)+'">'+esc(title)+'</a>';
}
for(const name of skills){
  const route=routes[name], id=gearId(name);
  const stages=route.stages.map(stage=>{
    const key=id+'.'+stage.title.toLowerCase().replace(/[^a-z0-9]+/g,'-');
    return '<li><label><input type="checkbox" data-key="'+key+'"> '+esc(stage.title)+'</label><p class="gate">'+esc(stage.gate)+'</p><p>'+esc(stage.body)+'</p><small>Sources · '+stage.refs.map(gearCitation).join(' · ')+'</small></li>';
  });
  const modes='<div class="profiles">'+['normal','ironman'].map(mode=>'<section><h2>'+({normal:'Normal',ironman:'Ironman'})[mode]+'</h2><p>'+esc(route[mode])+'</p></section>').join('')+'</div>';
  const notes={Fishing:'Magma Lord’s tiered Magic Find bonus applies to lava sea creatures. Use it for that encounter when choosing between fishing sets.',Taming:'Grandma Wolf’s former Magic Find combo bonuses now grant Combat Wisdom.',Combat:'The Accessory Bag now shows acquisition methods and upgrades. Check missing accessories there alongside your armor and weapon upgrades.',Carpentry:'Check your Personal Compactor settings before a manual crafting session. The November fixes also changed how compactors respect sack thresholds.'};
  const note=notes[name]?'<aside>'+esc(notes[name])+' <a href="'+(name==='Carpentry'?fixes:release)+'">Patch notes</a></aside>':'';
  page(id,name+' gear progression','Equipment / '+name,'<p class="lead">'+esc(route.summary)+'</p>'+patch+modes+note+'<h2>Upgrade route</h2><ol>'+stages.join('')+'</ol><p>'+link('gear','All skill gear guides')+'</p>');
  search.push({title:name+' gear progression',url:id+'.html',terms:[route.summary,...route.stages.flatMap(s=>[s.title,s.body,...s.refs])].join(' ')});
}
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
  const directory = g.id==='gear'?patch+'<h2>Choose a skill</h2>'+gearDirectory():'';
  const skillGear=routes[g.title]?'<p>'+link(gearId(g.title),g.title+' gear progression →')+'</p>':'';
  page(g.id,g.title,g.kind+' / '+g.mode,'<p class="lead">'+esc(g.body)+'</p>'+directory+skillGear+'<h2>Suggested milestones</h2><p>Check off steps as you go. This checklist is specific to this guide and browser.</p><ol>'+rows.join('')+'</ol><h2>Continue with</h2>'+cards(g.next));
  search.push({title:g.title,url:g.id+'.html',terms:[g.body,...g.steps.map(id=>steps[id].title+' '+steps[id].body)].join(' ')});
}
page('skills','Skill directory','Skills','<p class="lead">Choose a skill for its equipment milestones, requirements and Ironman acquisition route.</p>'+gearDirectory()+'<h2>Starter guides</h2>'+cards(['mining','combat'])+'<p>Roster source · '+cite('skills')+'</p>');
page('sources','Sources and verification','Editorial notes','<p class="lead">Milestone links identify the evidence for game mechanics. The order of steps and suggested purchases are editorial choices.</p>'+patch+'<h2>Gear references</h2><p>Each upgrade route links the community wiki revision used for its requirements and acquisition details.</p><div class="references">'+Object.keys(evidence).sort().map(gearCitation).join(' ')+'</div><h2>Starter guide references</h2>'+Object.entries(sources).map(([id,s])=>'<article><h2>'+cite(id)+'</h2><p>'+esc(s.scope)+'</p><small>'+esc(s.publisher)+' · Checked '+s.checked+(s.revision?' · Revision '+s.revision:'')+'</small></article>').join(''));
page('index','Choose your progression route','Hypixel SkyBlock','<p class="lead">Starting fresh? Choose your profile for a route from the private island to your first tool and combat unlocks.</p>'+cards(['normal','ironman'])+'<p class="feature">'+link('gear','Browse gear progression for all 13 skills →')+'</p><h2>Find a guide</h2><label for="query">Search skills, locations and equipment</label><input id="query" type="search" placeholder="Try Deep Caverns"><div id="results" aria-live="polite"></div><h2>Skill foundations</h2>'+cards(['mining','combat'])+'<p>'+link('skills','Browse all 13 skills →')+'</p>');
fs.writeFileSync(dir+'app.js','const entries = '+JSON.stringify(search)+';\n'+read('assets/app.js'));
fs.copyFileSync('assets/style.css',dir+'style.css');
