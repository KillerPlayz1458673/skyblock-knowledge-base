'use client';
import {useEffect,useState} from 'react';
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
function Status(){
 const state=useData('status');
 return <><h1>Game data</h1><p>Public Hypixel API data, cached locally.</p><p><a href="/items/">Items</a> · <a href="/game-data/skills/">Skills</a> · <a href="/game-data/collections/">Collections</a></p><State state={state}>{d=><div className="table-wrap"><table className="wikitable"><thead><tr><th>Resource</th><th>Records</th><th>Last sync</th><th>Refresh interval</th><th>Status</th></tr></thead><tbody>{d.resources.map(r=><tr key={r.resource}><td>{label(r.resource)}</td><td>{r.count}</td><td>{date(r.fetched_at)}</td><td>{r.refresh_seconds/60} min</td><td>{r.error?'Refresh failed: '+r.error:r.stale?'Awaiting data / stale':'Current'}</td></tr>)}</tbody></table></div>}</State><p>Source: <a href="https://api.hypixel.net/">Hypixel Public API</a>. Last successful data remains available when a refresh fails.</p></>;
}
function Items(){
 const [input,setInput]=useState(''),[q,setQ]=useState(''),[rarity,setRarity]=useState(''),[offset,setOffset]=useState(0);
 const state=useData('items?'+new URLSearchParams({q,rarity,offset:String(offset),limit:'50'}));
 return <><h1>Items</h1><form className="search-form" onSubmit={e=>{e.preventDefault();setOffset(0);setQ(input)}}><input aria-label="Item name or ID" value={input} onChange={e=>setInput(e.target.value)} placeholder="Item name or ID" maxLength={100}/><button>Search</button></form><label>Rarity: <select value={rarity} onChange={e=>{setOffset(0);setRarity(e.target.value)}}>{['','COMMON','UNCOMMON','RARE','EPIC','LEGENDARY','MYTHIC','DIVINE','SPECIAL','VERY_SPECIAL'].map(r=><option key={r} value={r}>{r?label(r):'All'}</option>)}</select></label><State state={state}>{d=><><p className="muted">{d.total} items</p><div className="table-wrap"><table className="wikitable index-table"><thead><tr><th>Item</th><th>Rarity</th><th>Category</th></tr></thead><tbody>{d.items.map(i=><tr key={i.id}><td><a href={'/items/'+encodeURIComponent(i.id)+'/'}>{i.name}</a></td><td className={'rarity rarity-'+(i.rarity||'').toLowerCase()}>{label(i.rarity)}</td><td>{label(i.category)}</td></tr>)}</tbody></table></div><button disabled={!offset} onClick={()=>setOffset(Math.max(0,offset-50))}>Previous</button> <button disabled={offset+50>=d.total} onClick={()=>setOffset(offset+50)}>Next</button>{!d.total&&<p>No items found. Check <a href="/game-data/">data status</a> if synchronization is pending.</p>}</>}</State></>;
}
function Item({id}){
 const state=useData('items/'+encodeURIComponent(id));
 return <State state={state}>{d=>{const i=d.item,b=d.bazaar;return <><h1>{i.name}</h1><p><a href="/items/">Items</a> / {i.id}</p><table className="wikitable"><tbody>{[['Rarity',label(i.tier)],['Category',label(i.category)],['Material',label(i.material)],['NPC sell price',num(i.npc_sell_price)]].map(([k,v])=><tr key={k}><th>{k}</th><td>{v||'—'}</td></tr>)}</tbody></table>{i.stats&&Object.keys(i.stats).length>0&&<><h2>Base stats</h2><table className="wikitable"><tbody>{Object.entries(i.stats).map(([k,v])=><tr key={k}><th>{label(k)}</th><td>{num(v)}</td></tr>)}</tbody></table></>}{Array.isArray(i.requirements)&&i.requirements.length>0&&<><h2>API requirements</h2><pre className="data-pre">{JSON.stringify(i.requirements,null,2)}</pre></>}{b&&<><h2>Bazaar</h2><table className="wikitable"><tbody><tr><th>Buy-side price (API buyPrice)</th><td>{num(b.quote.buyPrice)}</td></tr><tr><th>Sell-side price (API sellPrice)</th><td>{num(b.quote.sellPrice)}</td></tr></tbody></table><p className="muted">Snapshot: {date(b.fetched_at)}. These summary values are not guaranteed execution prices.</p></>}<p>API records may omit recipes, abilities and usage restrictions.</p></>}}</State>;
}
function Resource({name}){
 const state=useData(name);
 return <><h1>{label(name)}</h1><State state={state}>{d=><><p className="muted">Last sync: {date(d.fetched_at)}</p>{Object.entries(d[name]).map(([k,v])=><details className="related" key={k}><summary>{v?.name||label(k)}</summary><pre className="data-pre">{JSON.stringify(v,null,2)}</pre></details>)}</>}</State></>;
}
export default function GameData({path}){
 if(path==='/items/')return <Items/>;
 if(path.startsWith('/items/'))return <Item id={path.split('/').filter(Boolean)[1]}/>;
 if(path==='/game-data/skills/')return <Resource name="skills"/>;
 if(path==='/game-data/collections/')return <Resource name="collections"/>;
 return <Status/>;
}
