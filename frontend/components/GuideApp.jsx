'use client';

import { useEffect, useState } from 'react';

const SKILLS = [
  ['mining','Mining','⛏','HOTM, powder, drills & gemstones'],
  ['farming','Farming','✿','Garden, crop gear & contests'],
  ['fishing','Fishing','≋','Water, lava, trophies & festivals'],
  ['foraging','Foraging','♧','Forests, sweep, contests & trees'],
  ['hunting','Hunting','◎','Shards, attributes & Safari'],
  ['combat','Combat','⚔','Weapons, slayers & Catacombs'],
  ['enchanting','Enchanting','✧','Experiments & enchantments'],
  ['alchemy','Alchemy','◈','Brewing, ingredients & XP'],
];
const nice = (str='') => str.split('-').map(s=>s.charAt(0).toUpperCase()+s.slice(1)).join(' ');
const skillName = s => SKILLS.find(x=>x[0]===s)?.[1] || nice(s);

async function getJSON(url, signal) {
  const r = await fetch(url, { signal, cache:'no-store' });
  if (!r.ok) { const err = new Error(r.status === 404 ? 'Guide not found' : 'Request failed ('+r.status+')'); err.status = r.status; throw err; }
  return r.json();
}

function ProfileTag({ value }) {
  return <span className={'tag '+(value === 'Ironman'?'ironman':value === 'Standard'?'standard':'shared')}>{value}</span>;
}

function GuideList({ guides, empty='No matching guides.' }) {
  if (!guides.length) return <div className="empty">{empty}</div>;
  return <div className="guide-list">{guides.map(g=><a className="guide-row" href={g.path} key={g.path}>
    <span className="row-icon">↗</span><div className="row-copy"><strong>{g.title}</strong>{g.snippet && <p>{g.snippet}</p>}<small>{g.category==='skills'?skillName(g.section):nice(g.category)} · {g.source}</small></div><ProfileTag value={g.profile}/>
  </a>)}</div>;
}

function Collection({ title, description, guides }) {
  const [filter,setFilter]=useState('All');
  const visible=filter==='All'?guides:guides.filter(g=>g.profile===filter || g.profile==='Shared');
  return <><div className="eyebrow">KNOWLEDGE BASE</div><h1>{title}</h1><p className="lead">{description}</p><div className="section-toolbar"><span>{visible.length} guides</span><div className="segments" aria-label="Profile filter">{['All','Standard','Ironman'].map(f=><button className={filter===f?'active':''} onClick={()=>setFilter(f)} key={f}>{f}</button>)}</div></div><GuideList guides={visible}/></>;
}

function Home({ catalog }) {
  const all=catalog.guides;
  return <>
    <div className="hero"><div className="eyebrow"><span className="status-dot"/> LOCAL KNOWLEDGE BASE · V0.1</div><h1>Chart your next<br/><span>SkyBlock milestone.</span></h1><p>Progression paths, activity guides, gear acquisition and account-wide systems — built for both Standard and Ironman profiles.</p><div className="hero-actions"><a href="/progression/standard/" className="button primary">Standard progression <span>→</span></a><a href="/progression/ironman/" className="button secondary">Ironman progression <span>→</span></a></div></div>
    <div className="stats"><div><small>GUIDES</small><strong>{catalog.guide_count}</strong><span>Imported from local content</span></div><div><small>SKILL COLLECTIONS</small><strong>{catalog.skills.length}</strong><span>Activities and progression</span></div><div><small>PROFILE MODES</small><strong>2</strong><span>Standard & Ironman</span></div></div>
    <div className="section-heading"><div><div className="eyebrow">BUILD YOUR PROFILE</div><h2>Skill libraries</h2></div><a href="/skills/">All skills →</a></div>
    <div className="skill-grid">{SKILLS.map(([id,name,icon,desc])=><a className="skill-card" href={'/skills/'+id+'/'} key={id}><span className={'skill-icon skill-'+id}>{icon}</span><div><h3>{name}</h3><p>{desc}</p><small>{all.filter(g=>g.category==='skills'&&g.section===id).length} guides</small></div><span className="card-arrow">↗</span></a>)}</div>
    <div className="section-heading"><div><div className="eyebrow">ACCOUNT PROGRESSION</div><h2>Beyond skills</h2></div></div>
    <div className="quick-grid"><a href="/systems/"><strong>Account-wide systems</strong><p>Accessories, pets, economy, minions and more.</p><span>Explore systems →</span></a><a href="/skills/combat/dungeons/"><strong>Catacombs</strong><p>Class loadouts from Entrance to Floor VII.</p><span>Explore dungeons →</span></a><a href="/skills/combat/slayers/"><strong>Slayers</strong><p>Specialized boss guides for both profile modes.</p><span>Explore slayers →</span></a></div>
    <div className="notice"><strong>Research edition</strong><p>Imported guide recommendations are under ongoing accuracy and optimization review. Market prices, live profile lookup and API-powered calculators are not enabled in v0.1.</p></div>
  </>;
}

function SearchResults({ query }) {
  const [state,setState]=useState({loading:true,results:[],error:null});
  useEffect(()=>{const controller=new AbortController();setState({loading:true,results:[],error:null});getJSON('/api/search?q='+encodeURIComponent(query),controller.signal).then(r=>setState({loading:false,results:r.results,error:null})).catch(e=>{if(e.name!=='AbortError')setState({loading:false,results:[],error:e.message})});return()=>controller.abort()},[query]);
  return <><div className="eyebrow">DISCOVER</div><h1>Search guides</h1><p className="lead">Find equipment, activities, unlocks and mechanics across the knowledge base.</p><form className="large-search" action="/search/" method="get"><label className="sr-only" htmlFor="results-q">Search guides</label><input id="results-q" name="q" defaultValue={query} placeholder="Try Glacite, Fermento, or Enderman" maxLength={200}/><button className="button primary" type="submit">Search</button></form>{state.loading?<div className="loading">Searching the library…</div>:state.error?<div className="notice">{state.error}</div>:<><div className="section-toolbar">{query.trim()?state.results.length+' results for “'+query+'”':'Enter a search term.'}</div><GuideList guides={state.results} empty={query.trim()?'No results. Try a shorter or different query.':'Search results will appear here.'}/></>}</>;
}

function GuideView({guide, all}) {
  const [relatedOpen,setRelatedOpen]=useState(false);
  useEffect(()=>{if(window.location.hash){try{const id=decodeURIComponent(window.location.hash.slice(1));requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView());}catch{}}},[guide.path]);
  const related=all.filter(g=>g.category===guide.category && g.section===guide.section && g.path!==guide.path);
  return <>
    <div className="article-meta"><span className="eyebrow">{guide.category==='skills'?skillName(guide.section):nice(guide.category)}</span><ProfileTag value={guide.profile}/></div>
    <div className="article-grid"><div className="article-main"><article className="markdown" dangerouslySetInnerHTML={{__html:guide.html}}/><div className="article-footer"><span>Source: <code>{guide.source}</code></span><span>Local research edition</span></div>{related.length>0&&<div className="related"><button className="button secondary" onClick={()=>setRelatedOpen(!relatedOpen)} aria-expanded={relatedOpen}>{relatedOpen?'Hide':'Show'} related guides ({related.length})</button>{relatedOpen&&<GuideList guides={related}/>}</div>}</div>
    {guide.headings?.some(h=>h.level>1)&&<aside className="toc"><div className="eyebrow">ON THIS PAGE</div><nav aria-label="Table of contents">{guide.headings.filter(h=>h.level===2||h.level===3).map(h=><a key={h.id} className={h.level===3?'indent':''} href={'#'+h.id}>{h.title}</a>)}</nav></aside>}</div>
  </>;
}

function Sidebar({path,open,setOpen}) {
  const link=(url,label,icon)=> <a key={url} className={'nav-link '+(path===url?'selected':'')} href={url}><span className="nav-icon">{icon}</span>{label}</a>;
  return <><button className={'mobile-scrim '+(open?'show':'')} aria-label="Close menu" onClick={()=>setOpen(false)}/><aside className={'sidebar '+(open?'open':'')}>
    <a className="brand" href="/"><span className="brand-mark">S<span>◆</span></span><div><b>SKYBLOCK</b><strong>ATLAS</strong><small>PROGRESSION WIKI</small></div></a>
    <nav aria-label="Main navigation"><div className="nav-section">EXPLORE</div>{link('/','Overview','⌂')}{link('/progression/standard/','Standard progression','→')}{link('/progression/ironman/','Ironman progression','◆')}
    <div className="nav-section">SKILLS</div>{SKILLS.map(([id,name,icon])=><a className={'nav-link '+(path.startsWith('/skills/'+id+'/')?'selected':'')} href={'/skills/'+id+'/'} key={id}><span className="nav-icon">{icon}</span>{name}</a>)}
    <div className="nav-section">ACCOUNT</div>{link('/systems/','Account-wide systems','▦')}{link('/skills/combat/dungeons/','Dungeons','▤')}{link('/skills/combat/slayers/','Slayers','⚔')}{link('/audits/','Project audit','✓')}</nav>
    <div className="side-footer"><span className="status-dot"/> Self-hosted <span>v0.1</span></div>
  </aside></>;
}

export default function GuideApp({path,initialQuery=''}) {
  const [catalog,setCatalog]=useState(null),[guide,setGuide]=useState(null),[error,setError]=useState(null),[loading,setLoading]=useState(true),[menu,setMenu]=useState(false);
  useEffect(()=>{const controller=new AbortController();setLoading(true);setError(null);setGuide(null);
    (async()=>{try{const c=await getJSON('/api/catalog',controller.signal);setCatalog(c);
      if(path!=='/'&&path!=='/search/'){
        const direct=c.guides.find(g=>g.path===path || '/'+g.source+'/'===path);
        if(direct){setGuide(await getJSON('/api/guide?path='+encodeURIComponent(direct.path),controller.signal));}
      }
      setLoading(false);
    }catch(e){if(e.name!=='AbortError'){setError(e.message);setLoading(false)}}})();return()=>controller.abort();},[path]);
  const all=catalog?.guides||[];
  const parts=path.split('/').filter(Boolean);
  const grouped=all.filter(g=>g.path.startsWith(path)||('/'+g.source).startsWith(path));
  const groupTitle=parts[0]==='skills'&&parts.length===2?skillName(parts[1]):parts[0]==='systems'&&parts.length===1?'Account-wide systems':parts[0]==='audits'?'Project audit':parts[0]==='progression'?'Profile progression':parts[0]==='skills'&&parts.length===1?'Skills':nice(parts.at(-1)||'Guides');
  return <div className="shell"><Sidebar path={path} open={menu} setOpen={setMenu}/><div className="workspace"><header className="topbar"><button className="menu-button" aria-label="Open menu" onClick={()=>setMenu(true)}>☰</button><div className="crumbs"><a href="/">Atlas</a>{parts.slice(0,3).map((p,i)=><span key={i}><span className="crumb-divider">/</span><a href={'/'+parts.slice(0,i+1).join('/')+'/'}>{nice(p)}</a></span>)}</div><form className="top-search" action="/search/" method="get"><span aria-hidden="true">⌕</span><label htmlFor="nav-search" className="sr-only">Search knowledge base</label><input id="nav-search" name="q" placeholder="Search all guides…" maxLength={200}/><button type="submit" aria-label="Submit search">↵</button></form><a className="header-search" href="/search/" aria-label="Search">⌕</a></header>
    <main className={'main '+(guide?'reading':'')}>
      {loading?<div className="loading"><span className="spinner"/> Loading local knowledge base…</div>:error?<div className="notice"><h2>Couldn't load the library</h2><p>{error}. Confirm the backend is running and reload.</p><button className="button primary" onClick={()=>window.location.reload()}>Retry</button></div>:path==='/'?<Home catalog={catalog}/>:path==='/search/'?<SearchResults query={initialQuery}/>:guide?<GuideView guide={guide} all={all}/>:grouped.length?<Collection title={groupTitle} description="Browse the imported guides and filter by profile. Shared activities are included in both modes." guides={grouped}/>:<div className="notice"><h1>Guide not found</h1><p>This destination may be an unresolved link from the original Markdown collection.</p><a className="button primary" href="/">Return to overview</a></div>}
      <footer className="footer"><span>SkyBlock Atlas · Private, unofficial research project</span>{catalog&&<span title={catalog.revision}>Snapshot {catalog.revision?.slice(0,8)} · {catalog.guide_count} guides</span>}</footer>
    </main></div></div>;
}
