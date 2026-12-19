'use client';
import {useEffect,useState} from 'react';
import {LoreLine} from './ItemInspector';
import {RelatedGuides} from './WorldData';
import RecipeExplorer from './RecipeExplorer';
import CollectionsBrowser from './CollectionsBrowser';
import {collectionPath} from './collectionState.mjs';
import {useProfile} from './ProfileDashboard';
const label=s=>String(s??'').replaceAll('_',' ').toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
const date=s=>s?new Date(s).toLocaleString():'Not synchronized';
const num=n=>typeof n==='number'?n.toLocaleString(undefined,{maximumFractionDigits:2}):'—';
async function read(path,signal){const r=await fetch('/api/game/'+path,{signal,cache:'no-store'});if(!r.ok)throw Error(r.status===503?'Awaiting first synchronization':'Request failed ('+r.status+')');return r.json()}
function useData(path){
 const [state,set]=useState({data:null,error:null,loading:true});
 useEffect(()=>{const c=new AbortController();set({data:null,error:null,loading:true});read(path,c.signal).then(data=>set({data,error:null,loading:false})).catch(e=>{if(e.name!=='AbortError')set({data:null,error:e.message,loading:false})});return()=>c.abort()},[path]);
 return state;
}
function State({state,children}){return state.loading?<p>Loading…</p>:state.error?<p className="notice">{state.error}. <a href="/game-data/">Data status</a>.</p>:children(state.data)}
function SupplementStatus(){
 const state=useData('supplement-status');
 return <section><h2>Community item data</h2><State state={state}>{d=><><p>{d.count||0} records · Last import: {date(d.fetched_at)}{d.error?' · '+d.error:''} · <a href={d.source}>NEU repository (MIT)</a></p>{d.coverage&&<table className="wikitable"><tbody>{Object.entries(d.coverage).map(([k,v])=><tr key={k}><th>{label(k)}</th><td>{num(v)}</td></tr>)}</tbody></table>}</>}</State></section>;
}
function Status(){
 const state=useData('status');
 return <><h1>Game data</h1><p>Public Hypixel API data, cached locally.</p><p><a href="/items/">Items</a> · <a href="/game-data/skills/">Skills</a> · <a href="/game-data/collections/">Collections</a></p><State state={state}>{d=><div className="table-wrap"><table className="wikitable"><thead><tr><th>Resource</th><th>Records</th><th>Last sync</th><th>Refresh interval</th><th>Status</th></tr></thead><tbody>{d.resources.map(r=><tr key={r.resource}><td>{label(r.resource)}</td><td>{r.count}</td><td>{date(r.fetched_at)}</td><td>{r.refresh_seconds/60} min</td><td>{r.error?'Refresh failed: '+r.error:r.stale?'Awaiting data / stale':'Current'}</td></tr>)}</tbody></table></div>}</State><p>Source: <a href="https://api.hypixel.net/">Hypixel Public API</a>. Last successful data remains available when a refresh fails.</p><SupplementStatus/></>;
}
function Items(){
 const initial=typeof window==='undefined'?'':new URLSearchParams(window.location.search).get('q')||'';
 const [input,setInput]=useState(initial),[q,setQ]=useState(initial),[rarity,setRarity]=useState(''),[offset,setOffset]=useState(0),[source,setSource]=useState('all');
 const state=useData('items?'+new URLSearchParams({q,rarity,source,offset:String(offset),limit:'50'}));
 return <><h1>Items</h1><form className="search-form" onSubmit={e=>{e.preventDefault();setOffset(0);setQ(input)}}><input aria-label="Item name or ID" value={input} onChange={e=>setInput(e.target.value)} placeholder="Item name or ID" maxLength={100}/><button>Search</button></form><label>Rarity: <select value={rarity} onChange={e=>{setOffset(0);setRarity(e.target.value)}}>{['','COMMON','UNCOMMON','RARE','EPIC','LEGENDARY','MYTHIC','DIVINE','SPECIAL','VERY_SPECIAL'].map(r=><option key={r} value={r}>{r?label(r):'All'}</option>)}</select></label> <label>Source: <select value={source} onChange={e=>{setOffset(0);setSource(e.target.value)}}><option value="all">All records</option><option value="hypixel">Hypixel API</option><option value="neu">NEU only</option></select></label><State state={state}>{d=><><p className="muted">{d.total} items</p><div className="table-wrap"><table className="wikitable index-table"><thead><tr><th>Item</th><th>Rarity</th><th>Category</th><th>Source</th></tr></thead><tbody>{d.items.map(i=><tr key={i.id}><td><a data-item-id={i.id} href={'/items/'+encodeURIComponent(i.id)+'/'}>{i.name}</a></td><td className={'rarity rarity-'+(i.rarity||'').toLowerCase()}>{label(i.rarity)}</td><td>{label(i.category)}</td><td>{i.source==='neu'?'NEU only':'Hypixel'}</td></tr>)}</tbody></table></div><button disabled={!offset} onClick={()=>setOffset(Math.max(0,offset-50))}>Previous</button> <button disabled={offset+50>=d.total} onClick={()=>setOffset(offset+50)}>Next</button>{!d.total&&<p>No items found. Check <a href="/game-data/">data status</a> if synchronization is pending.</p>}</>}</State></>;
}
function Acquisition({data}){
 const s=data.supplement;
 return <>{s?.lore?.length>0&&<><h2>Item lore</h2><div className="item-lore-panel">{s.lore.map((line,j)=><LoreLine key={j} text={line}/>)}</div><p className="muted">Community snapshot: {date(s.fetched_at)}. <a href={s.source}>NotEnoughUpdates repository (MIT)</a>. May differ from live item stats.</p></>}
 <h2>Acquisition</h2>{data.acquisition?.length>0&&<div className="table-wrap"><table className="wikitable"><thead><tr><th>Source</th><th>Method</th><th>Details / requirements</th><th>Cost</th></tr></thead><tbody>{data.acquisition.map((a,j)=><tr key={j}><td><a data-world-id={a.world_id} href={'/world/'+a.world_id+'/'}>{a.world_name}</a></td><td>{a.method}</td><td>{a.detail}{a.requirement&&<div>{a.requirement}</div>} <a href={a.source}>Source</a></td><td>{a.cost||'—'}</td></tr>)}</tbody></table></div>}{data.recipes?.length>0&&<ul>{data.recipes.map(r=><li key={r.id}><a href={'/world/recipes/'+r.id+'/'}>{r.name}</a> — material calculator</li>)}</ul>}
 <RecipeExplorer key={data.item.id} data={data}/>
 {!data.recipes?.length&&!s?.recipes?.length&&!data.acquisition?.length&&<p>No acquisition route recorded yet.</p>}</>;
}
function Item({id}){
 const state=useData('items/'+encodeURIComponent(id));
 return <State state={state}>{d=>{const i=d.item,b=d.bazaar;return <><h1 data-artwork-id={i.id} className="artwork-title">{i.name}</h1><p><a className="planner-add-link" href={'/planner/?add='+encodeURIComponent(i.id)+'&name='+encodeURIComponent(i.name)}>+ Add to upgrade planner</a></p>{d.source==='neu'&&<p className="notice">Community-only record. May represent a variant, template or historical item; availability and requirements are not confirmed by the Hypixel API.</p>}<p><a href="/items/">Items</a> / {i.id}</p><table className="wikitable"><tbody>{[['Rarity',label(i.tier)],['Category',label(i.category)],['Material',label(i.material)],['NPC sell price',num(i.npc_sell_price)]].map(([k,v])=><tr key={k}><th>{k}</th><td>{v||'—'}</td></tr>)}</tbody></table>{i.stats&&Object.keys(i.stats).length>0&&<><h2>Base stats</h2><table className="wikitable"><tbody>{Object.entries(i.stats).map(([k,v])=><tr key={k}><th>{label(k)}</th><td>{num(v)}</td></tr>)}</tbody></table></>}{Array.isArray(i.requirements)&&i.requirements.length>0&&<><h2>API requirements</h2><pre className="data-pre">{JSON.stringify(i.requirements,null,2)}</pre></>}{b&&<><h2>Bazaar</h2><table className="wikitable"><tbody><tr><th>Buy-side price (API buyPrice)</th><td>{num(b.quote.buyPrice)}</td></tr><tr><th>Sell-side price (API sellPrice)</th><td>{num(b.quote.sellPrice)}</td></tr></tbody></table><p className="muted">Snapshot: {date(b.fetched_at)}. These summary values are not guaranteed execution prices.</p></>}{d.collection_id&&<p><a href={collectionPath(d.collection_id)}>View collection milestones and progress</a></p>}<Acquisition data={d}/><RelatedGuides kind="item" id={i.id}/><p>API records may omit recipes, abilities and usage restrictions.</p></>}}</State>;
}
function XPTable({skill,skillKey}){
 const {profile}=useProfile();
 const profileXP=profile?.skills?.[skillKey.replace(/^SKILL_/i,'').toLowerCase()];
 const levels=Array.isArray(skill.levels)?skill.levels.filter(l=>Number.isFinite(l.level)&&Number.isFinite(l.totalExpRequired)).sort((a,b)=>a.level-b.level):[];
 const [xp,setXP]=useState('0'),[target,setTarget]=useState(''),[rate,setRate]=useState('');
 const goal=levels.find(l=>String(l.level)===target)||levels.at(-1);
 const remaining=goal&&xp!==''&&Number.isFinite(Number(xp))&&Number(xp)>=0?Math.max(0,goal.totalExpRequired-Number(xp)):null;
 return <>{levels.length>0?<><form className="xp-form" onSubmit={e=>e.preventDefault()}><label>Current cumulative XP <input type="number" min="0" step="any" value={xp} onChange={e=>setXP(e.target.value)}/></label><label>Target level <select value={goal?String(goal.level):''} onChange={e=>setTarget(e.target.value)}>{levels.map(l=><option key={l.level} value={l.level}>{l.level}</option>)}</select></label><label>XP/hour (optional) <input type="number" min="0" step="any" value={rate} onChange={e=>setRate(e.target.value)}/></label></form>{Number.isFinite(profileXP)&&<p><button type="button" onClick={()=>setXP(String(profileXP))}>Use profile XP ({num(profileXP)})</button></p>}<p>Remaining XP: <strong>{num(remaining)}</strong>{remaining!==null&&Number(rate)>0&&Number.isFinite(Number(rate))&&<> · Estimated hours: <strong>{num(remaining/Number(rate))}</strong></>}</p><div className="table-wrap"><table className="wikitable"><thead><tr><th>Level</th><th>XP to level</th><th>Cumulative XP</th><th>Unlocks</th></tr></thead><tbody>{levels.map((l,i)=><tr key={l.level}><td>{l.level}</td><td>{i||l.level===1?num(l.totalExpRequired-(levels[i-1]?.totalExpRequired||0)):'—'}</td><td>{num(l.totalExpRequired)}</td><td>{Array.isArray(l.unlocks)?l.unlocks.map((u,j)=><div key={j}>{String(u)}</div>):'—'}</td></tr>)}</tbody></table></div></>:<p>No level thresholds supplied.</p>}</>;
}
function Resource({name}){
 const state=useData(name);
 return <><h1>{label(name)}</h1><State state={state}>{d=><><p className="muted">Last sync: {date(d.fetched_at)}</p>{Object.entries(d[name]).map(([k,v])=><details className="related" key={k}><summary>{v?.name||label(k)}</summary><div className="resource-content">{name==='skills'?<XPTable skill={v} skillKey={k}/>:Object.entries(v.items||{}).map(([id,item])=><details key={id}><summary>{item.name||label(id)}</summary><div className="table-wrap"><table className="wikitable"><thead><tr><th>Tier</th><th>Collection required</th><th>Unlocks</th></tr></thead><tbody>{(Array.isArray(item.tiers)?item.tiers:[]).map((t,j)=><tr key={j}><td>{t.tier}</td><td>{num(t.amountRequired)}</td><td>{Array.isArray(t.unlocks)?t.unlocks.map((u,i)=><div key={i}>{String(u)}</div>):'—'}</td></tr>)}</tbody></table></div></details>)}</div></details>)}</>}</State></>;
}
export function ItemSearchResults({query}){
 const state=useData('items?'+new URLSearchParams({q:query.slice(0,100),limit:'20'}));
 return <section><h2>Items</h2><State state={state}>{d=><>{d.items.length?<table className="wikitable"><thead><tr><th>Item</th><th>Rarity</th></tr></thead><tbody>{d.items.map(i=><tr key={i.id}><td><a className={'rarity-'+(i.rarity||'').toLowerCase()} data-item-id={i.id} href={'/items/'+encodeURIComponent(i.id)+'/'}>{i.name}</a>{i.source==='neu'&&<small> (NEU)</small>}</td><td>{label(i.rarity)}</td></tr>)}</tbody></table>:<p>No matching items.</p>}<p>{d.total} matching items. <a href="/items/">Browse all items</a></p></>}</State></section>;
}
function ReferenceAudit(){
 const [data,setData]=useState(null),[error,setError]=useState(null);
 useEffect(()=>{const c=new AbortController();fetch('/api/item-reference-audit',{signal:c.signal,cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Unable to load report');return r.json()}).then(setData).catch(e=>{if(e.name!=='AbortError')setError(e.message)});return()=>c.abort()},[]);
 return <><h1>Item reference audit</h1>{error?<p>{error}</p>:!data?<p>Scanning articles…</p>:<><p>{data.pages_scanned} / {data.pages_expected||0} pages scanned · {data.mentions||0} references · {data.unique_items||0} unique items</p>{data.unresolved_by_reason&&<p>Review candidates: {Object.entries(data.unresolved_by_reason).map(([k,v])=>k+': '+v).join(' · ')}</p>}{data.error&&<p>Index error: {data.error}</p>}{data.status!=='ready'&&<p>Awaiting item data.</p>}{(data.pages||[]).map(p=><details className="related" key={p.path}><summary>{p.source} — {p.mentions} references, {p.unresolved.length} review candidates</summary><div className="resource-content"><p><a href={p.path}>Open article</a></p><p>{p.unique_items} unique items</p>{p.unresolved.length>0&&<table className="wikitable"><thead><tr><th>Text</th><th>Reason</th><th>Candidate IDs</th><th>Count</th></tr></thead><tbody>{p.unresolved.map((u,j)=><tr key={j}><td>{u.name}</td><td>{u.reason}</td><td>{u.candidate_ids.map(id=><div key={id}>{id.startsWith('world:')?<a href={'/world/'+id.slice(6)+'/'}>{id}</a>:<a data-item-id={id} href={'/items/'+encodeURIComponent(id)+'/'}>{id}</a>}</div>)}</td><td>{u.occurrences}</td></tr>)}</tbody></table>}</div></details>)}</>}</>;
}
export default function GameData({path}){
 if(path==='/game-data/item-references/')return <ReferenceAudit/>;
 if(path==='/items/')return <Items/>;
 if(path.startsWith('/items/'))return <Item id={path.split('/').filter(Boolean)[1]}/>;
 if(path==='/game-data/skills/')return <Resource name="skills"/>;
 if(path==='/game-data/collections/')return <CollectionsBrowser/>;
 if(path.startsWith('/game-data/collections/')){
  const part=path.split('/').filter(Boolean)[2];
  let id=part;try{id=decodeURIComponent(part)}catch{}
  return <CollectionsBrowser key={id} id={id}/>;
 }
 return <Status/>;
}

