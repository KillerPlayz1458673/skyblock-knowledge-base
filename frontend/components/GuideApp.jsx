'use client';
import {useEffect,useState} from 'react';

const skills=['Mining','Farming','Fishing','Foraging','Hunting','Combat','Enchanting','Alchemy'];
const nice=(s='')=>s.replace(/[-_]/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const descriptions={
 Mining:'Commissions, Heart of the Mountain, powder, gemstones and mineshafts.',
 Farming:'Garden progression, crop upgrades, visitors, pests and contests.',
 Fishing:'Water and lava fishing, trophies, sea creatures and festivals.',
 Foraging:'Forests, tree cutting, sweep, contests and temples.',
 Hunting:'Shards, attributes, traps and creature hunting.',
 Combat:'Combat equipment, Slayer quests and Catacombs floors.',
 Enchanting:'Enchantments, experiments and Enchanting experience.',
 Alchemy:'Brewing, ingredients and Alchemy experience.'
};
const systems=[
 ['accessories','Accessories and Magical Power'],['pets','Pets'],['equipment','Equipment'],['minions','Minions'],
 ['economy','Money making'],['skyblock-levels','SkyBlock Levels'],['collections','Collections'],
 ['bestiary','Bestiary'],['museum','Museum'],['rift','The Rift'],['mayors-events','Mayors and events'],['daily-weekly','Daily and weekly activities']
];
async function getJSON(url,signal){
 const r=await fetch(url,{signal,cache:'no-store'});
 if(!r.ok)throw new Error('Request failed ('+r.status+')');
 return r.json();
}
const guideLink=(all,source,fallback)=>all.find(g=>g.source===source)?.path||fallback;
function Navigation({path,open,setOpen,all}){
 const link=(url,label)=><li key={url}><a aria-current={path===url?'page':undefined} href={url}>{label}</a></li>;
 return <><button className={'scrim '+(open?'visible':'')} onClick={()=>setOpen(false)} aria-label="Close navigation"/><aside className={'sidebar '+(open?'open':'')}>
 <a href="/" className="wordmark"><strong>SkyBlock Atlas</strong><span>Progression Wiki</span></a>
 <nav aria-label="Main navigation">
 <section><h2>Navigation</h2><ul>{link('/','Main page')}{link('/skills/','Skills')}{link('/systems/','Account progression')}{link('/search/','Search')}</ul></section>
 <section><h2>Progression guides</h2><ul>{link(guideLink(all,'progression/standard.md','/progression/standard/'),'Standard')}{link(guideLink(all,'progression/ironman.md','/progression/ironman/'),'Ironman')}</ul></section>
 <section><h2>Skills</h2><ul>{skills.map(s=>link('/skills/'+s.toLowerCase()+'/',s))}</ul></section>
 <section><h2>Combat</h2><ul>{link('/skills/combat/slayers/','Slayers')}{link('/skills/combat/dungeons/','Catacombs')}</ul></section>
 <section><h2>Account systems</h2><ul>{systems.map(([id,label])=>link(guideLink(all,'systems/'+id+'/index.md','/systems/'+id+'/'),label))}</ul></section>
 <section><h2>Project</h2><ul>{link('/audits/','Research and audit')}</ul></section>
 </nav></aside></>;
}
function ThemeControl(){
 const [theme,setTheme]=useState('dark');
 useEffect(()=>{try{const t=localStorage.getItem('atlas-theme')==='light'?'light':'dark';setTheme(t);document.documentElement.dataset.theme=t}catch{}},[]);
 function toggle(){const t=theme==='dark'?'light':'dark';setTheme(t);document.documentElement.dataset.theme=t;try{localStorage.setItem('atlas-theme',t)}catch{}}
 return <button className="theme" onClick={toggle}>{theme==='dark'?'Light mode':'Dark mode'}</button>;
}
function GuideList({guides,empty='No matching articles.'}){
 if(!guides.length)return <p className="muted">{empty}</p>;
 return <div className="table-wrap"><table className="wikitable index-table"><thead><tr><th>Article</th><th>Profile</th></tr></thead><tbody>{guides.map(g=><tr key={g.path}><td><a href={g.path}>{g.title}</a>{g.snippet&&<p className="snippet">{g.snippet}</p>}</td><td className={'profile '+g.profile.toLowerCase()}>{g.profile==='Shared'?'Both':g.profile}</td></tr>)}</tbody></table></div>;
}
function Panel({title,children}){return <section className="wiki-panel"><h2>{title}</h2><div className="panel-body">{children}</div></section>}
function Home({catalog}){
 const all=catalog.guides;
 return <>
 <h1>Main page</h1>
 <div className="welcome"><h2>Welcome to the SkyBlock Atlas Wiki</h2><p>A reference for Hypixel SkyBlock progression, equipment and activities on Standard and Ironman profiles.</p><p className="muted">{catalog.guide_count} articles · 8 skill categories</p></div>
 <div className="home-columns"><div>
 <Panel title="Getting started"><p>Choose the progression guide for your profile type. Each guide links to the relevant skills and account upgrades.</p><ul><li><a href={guideLink(all,'progression/standard.md','/progression/standard/')}>Standard progression guide</a> — trading and Auction House access.</li><li><a href={guideLink(all,'progression/ironman.md','/progression/ironman/')}>Ironman progression guide</a> — self-sufficient acquisition routes.</li></ul></Panel>
 <Panel title="Skills"><table className="skill-index"><tbody>{skills.map(s=><tr key={s}><th><a href={'/skills/'+s.toLowerCase()+'/'}>{s}</a></th><td>{descriptions[s]}</td></tr>)}</tbody></table></Panel>
 <Panel title="Combat activities"><ul><li><a href="/skills/combat/slayers/">Slayers</a> — individual boss progression for Standard and Ironman.</li><li><a href="/skills/combat/dungeons/">Catacombs</a> — Entrance through Floor VII, with class loadouts.</li></ul></Panel>
 </div><div>
 <Panel title="Account-wide progression"><ul className="system-list">{systems.map(([id,label])=><li key={id}><a href={guideLink(all,'systems/'+id+'/index.md','/systems/'+id+'/')}>{label}</a></li>)}</ul></Panel>
 <Panel title="Activity guides"><ul>{[['skills/mining/powder-mining.md','Powder mining'],['skills/farming/activities/jacobs-contests.md',"Jacob’s contests"],['skills/fishing/activities/trophy-fishing.md','Trophy fishing'],['skills/foraging/sweep.md','Sweep progression'],['skills/hunting/activities/shard-fusion.md','Shard fusion'],['skills/enchanting/activities/experimentation-table.md','Experimentation Table'],['skills/alchemy/brewing.md','Brewing']].map(([source,label])=>{const g=all.find(x=>x.source===source);return g?<li key={source}><a href={g.path}>{label}</a></li>:null})}</ul></Panel>
 <Panel title="About this wiki"><p>This is an unofficial, self-hosted reference. Recommendations are being reviewed for accuracy and efficiency.</p><p><a href="/audits/">View the research and optimization audit.</a> Live market prices and profile data are not yet available.</p></Panel>
 </div></div></>;
}
function Collection({title,guides}){
 const [filter,setFilter]=useState('All');
 const visible=filter==='All'?guides:guides.filter(g=>g.profile===filter||g.profile==='Shared');
 const groups={};
 for(const g of visible){
  const key=g.category==='skills'?(g.source.includes('/slayers/')?'Slayers':g.source.includes('/dungeons/')?'Catacombs':g.source.includes('/activities/')?'Activities':title==='Skills'?nice(g.section):'Progression and reference'):g.category==='systems'?'Account systems':g.category==='audits'?'Research':'Progression';
  (groups[key]??=[]).push(g);
 }
 return <><h1>{title}</h1><p>Articles in this section. Shared guides apply to both profile types.</p><div className="filter-bar"><div className="tabs" aria-label="Filter by profile">{['All','Standard','Ironman'].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}</div><span className="muted">{visible.length} articles</span></div>{Object.entries(groups).map(([name,list])=><section key={name}><h2>{name}</h2><GuideList guides={list}/></section>)}{!visible.length&&<p>No articles for this profile.</p>}</>;
}
function SearchResults({query}){
 const [state,setState]=useState({loading:true,results:[],error:null});
 useEffect(()=>{const c=new AbortController();setState({loading:true,results:[],error:null});getJSON('/api/search?q='+encodeURIComponent(query),c.signal).then(r=>setState({loading:false,results:r.results,error:null})).catch(e=>{if(e.name!=='AbortError')setState({loading:false,results:[],error:e.message})});return()=>c.abort()},[query]);
 return <><h1>Search results</h1><form action="/search/" method="get" className="search-form"><label className="sr-only" htmlFor="results-q">Search articles</label><input id="results-q" name="q" defaultValue={query} maxLength={200}/><button>Search</button></form>{state.loading?<p>Searching…</p>:state.error?<p className="notice">{state.error}</p>:<><p className="muted">{query.trim()?state.results.length+' results for “'+query+'”':'Enter a search term.'}</p><GuideList guides={state.results} empty={query.trim()?'No matching articles.':'Search results will appear here.'}/></>}</>;
}
function profilePair(guide,all){
 const s=guide.source;
 let other;
 if(s.startsWith('progression/'))other=s.includes('ironman')?'progression/standard.md':'progression/ironman.md';
 else if(s.includes('/enchanting/ironman/'))other=s.replace('/ironman/','/normal/');
 else if(s.includes('/enchanting/normal/'))other=s.replace('/normal/','/ironman/');
 else if(guide.profile==='Ironman'&&s.endsWith('-ironman.md'))other=s.replace(/-ironman\.md$/,'.md');
 else if(guide.profile==='Standard'&&s.endsWith('.md'))other=s.replace(/\.md$/,'-ironman.md');
 return all.find(g=>g.source===other);
}
function GuideView({guide,all}){
 const pair=profilePair(guide,all);
 const headings=(guide.headings||[]).filter(h=>h.level===2||h.level===3);
 const related=all.filter(g=>g.category===guide.category&&g.section===guide.section&&g.path!==guide.path);
 const hasH1=guide.headings?.some(h=>h.level===1);
 useEffect(()=>{if(location.hash){try{const id=decodeURIComponent(location.hash.slice(1));requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView())}catch{}}},[guide.path]);
 return <>
 <div className="article-tabs"><span className="current-tab">Article</span>{pair&&['Standard','Ironman'].map(p=>{const g=guide.profile===p?guide:pair;return <a key={p} className={guide.profile===p?'active':''} aria-current={guide.profile===p?'page':undefined} href={g.path}>{p}</a>})}<span className="article-kind">{guide.profile==='Shared'?'Shared guide':guide.profile+' guide'}</span></div>
 <div className="article-layout"><div className="article-body">{!hasH1&&<h1>{guide.title}</h1>}<article className="markdown" dangerouslySetInnerHTML={{__html:guide.html}}/>
 {related.length>0&&<details className="related"><summary>Related articles ({related.length})</summary><GuideList guides={related}/></details>}
 <div className="categories">Categories: <a href={'/'+guide.category+'/'}>{nice(guide.category)}</a>{guide.category==='skills'&&<> | <a href={'/skills/'+guide.section+'/'}>{nice(guide.section)}</a></>} | {guide.profile}</div>
 </div>{headings.length>0&&<aside className="contents"><details open><summary>Contents</summary><nav aria-label="Contents">{headings.map(h=><a key={h.id} className={h.level===3?'subheading':''} href={'#'+h.id}>{h.title}</a>)}</nav></details></aside>}</div>
 </>;
}
export default function GuideApp({path,initialQuery=''}){
 const [catalog,setCatalog]=useState(null),[guide,setGuide]=useState(null),[error,setError]=useState(null),[loading,setLoading]=useState(true),[menu,setMenu]=useState(false);
 useEffect(()=>{const c=new AbortController();setLoading(true);setError(null);setGuide(null);(async()=>{try{const data=await getJSON('/api/catalog',c.signal);setCatalog(data);if(path!=='/'&&path!=='/search/'){const direct=data.guides.find(g=>g.path===path||'/'+g.source+'/'===path);if(direct)setGuide(await getJSON('/api/guide?path='+encodeURIComponent(direct.path),c.signal))}setLoading(false)}catch(e){if(e.name!=='AbortError'){setError(e.message);setLoading(false)}}})();return()=>c.abort()},[path]);
 const all=catalog?.guides||[],parts=path.split('/').filter(Boolean);
 const grouped=all.filter(g=>g.path.startsWith(path)||('/'+g.source).startsWith(path));
 const title=path==='/systems/'?'Account-wide progression':path==='/audits/'?'Project audit':path==='/progression/'?'Profile progression':nice(parts.at(-1)||'Articles');
 return <div className="shell"><Navigation path={path} open={menu} setOpen={setMenu} all={all}/><div className="workspace"><header className="topbar"><button className="menu-button" onClick={()=>setMenu(true)} aria-label="Open navigation">☰</button><a className="header-title" href="/">SkyBlock Atlas Wiki</a><form className="top-search" action="/search/" method="get"><label className="sr-only" htmlFor="nav-search">Search wiki</label><input id="nav-search" name="q" placeholder="Search the wiki" maxLength={200}/><button>Search</button></form><ThemeControl/></header>
 <main className="main"><div className="breadcrumbs"><a href="/">Main page</a>{parts.map((p,i)=><span key={i}> / <a href={'/'+parts.slice(0,i+1).join('/')+'/'}>{nice(p)}</a></span>)}</div>
 <div className="page">{loading?<p>Loading articles…</p>:error?<div className="notice"><h1>Unable to load the wiki</h1><p>{error}</p><button onClick={()=>location.reload()}>Retry</button></div>:path==='/'?<Home catalog={catalog}/>:path==='/search/'?<SearchResults query={initialQuery}/>:guide?<GuideView guide={guide} all={all}/>:grouped.length?<Collection key={path} title={title} guides={grouped}/>:<><h1>Article not found</h1><p>This article may have moved or the link may be incomplete. <a href="/search/">Search the wiki</a> to find it.</p></>}</div>
 <footer><span>SkyBlock Atlas is an unofficial Hypixel SkyBlock reference.</span>{catalog&&<span title={catalog.revision}>{catalog.guide_count} articles · Revision {catalog.revision?.slice(0,8)}</span>}</footer></main></div></div>;
}
