'use client';
import {useEffect,useState} from 'react';
import GameData from './GameData';
import ItemReferences from './ItemReferences';
import ItemInspector from './ItemInspector';
import ItemArtwork from './ItemArtwork';
import DailyTracker from './DailyTracker';
import ProfileDashboard,{ProfileSummary,GuideProfileBanner} from './ProfileDashboard';
import UpgradePlanner from './UpgradePlanner';
import WorldData,{WorldInspector,WorldSearch} from './WorldData';
import {ItemSearchResults} from './GameData';

const skills=['Mining','Farming','Fishing','Foraging','Hunting','Combat','Enchanting','Alchemy'];
const skillArt={Mining:'MITHRIL_DRILL_1',Farming:'WHEAT',Fishing:'CHALLENGE_ROD',Foraging:'LOG',Hunting:'HUNTING_NET',Combat:'HYPER_CLEAVER',Enchanting:'EXPERIMENTATION_TABLE',Alchemy:'BREWING_STAND'};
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
 const marks={'/':'⌂','/skills/':'◇','/systems/':'◈','/search/':'⌕','/items/':'▦','/profile/':'◎','/planner/':'⊞','/game-data/':'▤','/world/':'✧'};
 const link=(url,label)=><li key={url}><a aria-current={path===url?'page':undefined} href={url}>{marks[url]&&<span className="nav-mark" aria-hidden="true">{marks[url]}</span>}{label}</a></li>;
 return <><button className={'scrim '+(open?'visible':'')} onClick={()=>setOpen(false)} aria-label="Close navigation"/><aside className={'sidebar '+(open?'open':'')}>
 <a href="/" className="wordmark"><span className="atlas-mark" aria-hidden="true">A</span><strong>SkyBlock <span>Atlas</span></strong></a>
 <nav aria-label="Main navigation">
 <section><h2>Navigation</h2><ul>{link('/','Main page')}{link('/skills/','Skills')}{link('/systems/','Account progression')}{link('/search/','Search')}{link('/items/','Items')}{link('/game-data/collections/','Collection browser')}{link('/profile/','My profile')}{link('/planner/','Upgrade planner')}{link('/game-data/','Game data')}{link('/world/','World reference')}</ul></section>
 <section><h2>Progression guides</h2><ul>{link(guideLink(all,'progression/standard.md','/progression/standard/'),'Standard')}{link(guideLink(all,'progression/ironman.md','/progression/ironman/'),'Ironman')}</ul></section>
 <section><h2>Skills</h2><ul>{skills.map(s=>link('/skills/'+s.toLowerCase()+'/',s))}</ul></section>
 <section><h2>Combat</h2><ul>{link('/skills/combat/slayers/','Slayers')}{link('/skills/combat/dungeons/','Catacombs')}</ul></section>
 <section><h2>Account systems</h2><ul>{systems.map(([id,label])=>link(guideLink(all,'systems/'+id+'/index.md','/systems/'+id+'/'),label))}</ul></section>
 <section><h2>Project</h2><ul>{link('/audits/','Project audit')}{link('/game-data/item-references/','Item reference audit')}</ul></section>
 </nav></aside></>;
}
function ThemeControl(){
 const [theme,setTheme]=useState('dark');
 useEffect(()=>{try{const t=localStorage.getItem('atlas-theme')==='light'?'light':'dark';setTheme(t);document.documentElement.dataset.theme=t}catch{}},[]);
 function toggle(){const t=theme==='dark'?'light':'dark';setTheme(t);document.documentElement.dataset.theme=t;try{localStorage.setItem('atlas-theme',t)}catch{}}
 return <button className="theme" onClick={toggle} aria-label={theme==='dark'?'Switch to light mode':'Switch to dark mode'}>{theme==='dark'?'Light mode':'Dark mode'}</button>;
}
function GuideList({guides,empty='No matching articles.'}){
 if(!guides.length)return <p className="muted">{empty}</p>;
 return <div className="table-wrap"><table className="wikitable index-table"><thead><tr><th>Article</th><th>Profile</th></tr></thead><tbody>{guides.map(g=><tr key={g.path}><td><a href={g.path}>{g.title}</a>{g.snippet&&<p className="snippet">{g.snippet}</p>}</td><td className={'profile '+g.profile.toLowerCase()}>{g.profile==='Shared'?'Both':g.profile}</td></tr>)}</tbody></table></div>;
}
function Panel({title,children}){return <section className="wiki-panel"><h2>{title}</h2><div className="panel-body">{children}</div></section>}
function Home({catalog}){
 const all=catalog.guides;
 return <>
 <section className="atlas-hero">
  <div className="atlas-hero-content"><h1>SkyBlock Atlas</h1><p>Your progression guide, account dashboard and crafting companion.</p><div className="hero-actions"><a className="primary-action" href="/profile/">My profile <span aria-hidden="true">→</span></a><a className="secondary-action" href="/planner/">Upgrade planner <span aria-hidden="true">→</span></a></div></div>
 </section>
 <ProfileSummary/>
 <DailyTracker/>
 <section className="skill-directory"><div className="section-heading"><h2>Explore the skills</h2><a href="/skills/">All skill guides →</a></div>
 <div className="skill-cards">{skills.map(s=><a key={s} className={'skill-card skill-'+s.toLowerCase()} href={'/skills/'+s.toLowerCase()+'/'}><span className="skill-icon" data-artwork-id={skillArt[s]} aria-hidden="true"><span>{s.slice(0,1)}</span></span><span className="skill-card-copy"><strong>{s}</strong><small>{descriptions[s]}</small></span><span className="skill-arrow" aria-hidden="true">↗</span></a>)}</div></section>
 <div className="home-columns"><div>
 <Panel title="Progression guides"><ul><li><a href={guideLink(all,'progression/standard.md','/progression/standard/')}>Standard progression guide</a></li><li><a href={guideLink(all,'progression/ironman.md','/progression/ironman/')}>Ironman progression guide</a></li></ul></Panel>
 <Panel title="Combat"><ul><li><a href="/skills/combat/slayers/">Slayers</a> — individual boss progression for Standard and Ironman.</li><li><a href="/skills/combat/dungeons/">Catacombs</a> — Entrance through Floor VII, with class loadouts.</li></ul></Panel>
 </div><div>
 <Panel title="Account progression"><ul className="system-list">{systems.map(([id,label])=><li key={id}><a href={guideLink(all,'systems/'+id+'/index.md','/systems/'+id+'/')}>{label}</a></li>)}</ul></Panel>
 <Panel title="Activity guides"><ul>{[['skills/mining/powder-mining.md','Powder mining'],['skills/farming/activities/jacobs-contests.md',"Jacob’s contests"],['skills/fishing/activities/trophy-fishing.md','Trophy fishing'],['skills/foraging/sweep.md','Sweep progression'],['skills/hunting/activities/shard-fusion.md','Shard fusion'],['skills/enchanting/activities/experimentation-table.md','Experimentation Table'],['skills/alchemy/brewing.md','Brewing']].map(([source,label])=>{const g=all.find(x=>x.source===source);return g?<li key={source}><a href={g.path}>{label}</a></li>:null})}</ul></Panel>
 <Panel title="About"><p>Unofficial Hypixel SkyBlock wiki. Guide accuracy and training rates are still under review.</p><p><a href="/audits/">Project audit</a> </p></Panel>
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
 return <><h1>{title}</h1><div className="filter-bar"><div className="tabs" aria-label="Filter by profile">{['All','Standard','Ironman'].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}</div><span className="muted">{visible.length} articles</span></div>{Object.entries(groups).map(([name,list])=><section key={name}><h2>{name}</h2><GuideList guides={list}/></section>)}{!visible.length&&<p>No articles.</p>}</>;
}
function SearchResults({query}){
 const [state,setState]=useState({loading:true,results:[],error:null});
 useEffect(()=>{const c=new AbortController();setState({loading:true,results:[],error:null});getJSON('/api/search?q='+encodeURIComponent(query),c.signal).then(r=>setState({loading:false,results:r.results,error:null})).catch(e=>{if(e.name!=='AbortError')setState({loading:false,results:[],error:e.message})});return()=>c.abort()},[query]);
 return <><h1>Search results</h1><form action="/search/" method="get" className="search-form"><label className="sr-only" htmlFor="results-q">Search articles</label><input id="results-q" name="q" defaultValue={query} maxLength={200}/><button>Search</button></form>{state.loading?<p>Searching…</p>:state.error?<p className="notice">{state.error}</p>:<><p className="muted">{query.trim()?state.results.length+' results for “'+query+'”':'Enter a search term.'}</p><GuideList guides={state.results} empty={query.trim()?'No matching articles.':'Search results will appear here.'}/>{query.trim()&&<><ItemSearchResults query={query}/><WorldSearch query={query}/></>}</>}</>;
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
 <div className="article-layout"><div className="article-body">{!hasH1&&<h1>{guide.title}</h1>}<GuideProfileBanner guide={guide} pair={pair}/><ItemReferences html={guide.html}/>
 {related.length>0&&<details className="related"><summary>Related articles ({related.length})</summary><GuideList guides={related}/></details>}
 <div className="categories">Categories: <a href={'/'+guide.category+'/'}>{nice(guide.category)}</a>{guide.category==='skills'&&<> | <a href={'/skills/'+guide.section+'/'}>{nice(guide.section)}</a></>} | {guide.profile}</div>
 </div>{headings.length>0&&<aside className="contents"><details open><summary>Contents</summary><nav aria-label="Contents">{headings.map(h=><a key={h.id} className={h.level===3?'subheading':''} href={'#'+h.id}>{h.title}</a>)}</nav></details></aside>}</div>
 </>;
}
export default function GuideApp({path,initialQuery=''}){
 const [catalog,setCatalog]=useState(null),[guide,setGuide]=useState(null),[error,setError]=useState(null),[loading,setLoading]=useState(true),[menu,setMenu]=useState(false);
 useEffect(()=>{const c=new AbortController();setLoading(true);setError(null);setGuide(null);(async()=>{try{const data=await getJSON('/api/catalog',c.signal);setCatalog(data);if(path!=='/'&&path!=='/search/'){const direct=data.guides.find(g=>g.path===path||'/'+g.source+'/'===path);if(direct)setGuide(await getJSON('/api/guide?path='+encodeURIComponent(direct.path),c.signal))}setLoading(false)}catch(e){if(e.name!=='AbortError'){setError(e.message);setLoading(false)}}})();return()=>c.abort()},[path]);
 useEffect(()=>{if(!menu)return;const close=e=>{if(e.key==='Escape')setMenu(false)};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[menu]);
 const all=catalog?.guides||[],parts=path.split('/').filter(Boolean);
 const grouped=all.filter(g=>g.path.startsWith(path)||('/'+g.source).startsWith(path));
 const title=path==='/systems/'?'Account progression':path==='/audits/'?'Project audit':path==='/progression/'?'Profile progression':nice(parts.at(-1)||'Articles');
 return <div className="shell"><ItemArtwork/><ItemInspector/><WorldInspector/><Navigation path={path} open={menu} setOpen={setMenu} all={all}/><div className="workspace"><header className="topbar"><button className="menu-button" onClick={()=>setMenu(true)} aria-label="Open navigation" aria-expanded={menu}>☰</button><a className="header-title" href="/">SkyBlock Atlas</a><form className="top-search" action="/search/" method="get"><label className="sr-only" htmlFor="nav-search">Search wiki</label><input id="nav-search" name="q" placeholder="Search the wiki" maxLength={200}/><button>Search</button></form><a href="/profile/" className="header-profile">My profile <span aria-hidden="true">↗</span></a><ThemeControl/></header>
 <main className="main"><div className="breadcrumbs"><a href="/">Main page</a>{parts.map((p,i)=><span key={i}> / <a href={'/'+parts.slice(0,i+1).join('/')+'/'}>{nice(p)}</a></span>)}</div>
 <div className={'page'+(path==='/'?' home-page':path==='/profile/'?' profile-page':'')}>{loading?<p>Loading articles…</p>:error?<div className="notice"><h1>Unable to load the wiki</h1><p>{error}</p><button onClick={()=>location.reload()}>Retry</button></div>:path==='/'?<Home catalog={catalog}/>:path==='/search/'?<SearchResults query={initialQuery}/>:path==='/profile/'?<ProfileDashboard all={all}/>:path==='/planner/'?<UpgradePlanner/>:path.startsWith('/world/')?<WorldData path={path}/>:path.startsWith('/items/')||path.startsWith('/game-data/')?<GameData path={path}/>:guide?<GuideView guide={guide} all={all}/>:grouped.length?<Collection key={path} title={title} guides={grouped}/>:<><h1>Article not found</h1><p><a href="/search/">Search the wiki</a>.</p></>}</div>
 <footer><span>Unofficial Hypixel SkyBlock wiki. · Item images: <a href="https://hypixelskyblock.minecraft.wiki/">Hypixel SkyBlock Wiki</a></span>{catalog&&<span title={catalog.revision}>{catalog.guide_count} articles · Revision {catalog.revision?.slice(0,8)}</span>}</footer></main></div></div>;
}

