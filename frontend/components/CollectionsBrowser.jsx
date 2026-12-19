'use client';
import {useEffect,useMemo,useState} from 'react';
import {useProfile} from './ProfileDashboard';
import {collectionRows,collectionStatus,collectionPath} from './collectionState.mjs';

const num=n=>Number.isFinite(n)?n.toLocaleString():'—';
const date=s=>s?new Date(s).toLocaleString():'Not synchronized';
const statusLabel={complete:'Maxed',remaining:'In progress',unknown:'Unknown',review:'Threshold review'};
function Item({item}){
 return <><a data-item-id={item.id} href={'/items/'+encodeURIComponent(item.id)+'/'}>{item.name}</a>{item.source==='neu'&&<small className="muted"> · NEU only</small>}</>;
}
function CollectionLink({collection}){
 return <a href={collectionPath(collection.id)} data-artwork-id={collection.item?.id}>{collection.name}</a>;
}
function ProfileScope({profile,snapshot}){
 return <p className="muted">{profile?<>Selected profile: <a href="/profile/">{profile.name}</a> · {date(snapshot?.fetched_at)}. {profile.collections===null?'Collection API data unavailable. ':''}Counts are those reported for the selected member; co-op totals may differ.</>:<>No profile selected. <a href="/profile/">Look up your profile</a> to compare reported collection progress.</>} Collection counts are lifetime totals, not crafting inventory.</p>;
}
function Unlock({reward}){
 return <div className="collection-unlock">{reward.item?<><Item item={reward.item}/>{reward.label.toLowerCase()!==reward.item.name.toLowerCase()&&<small className="muted"> · {reward.label}</small>}</>:<>{reward.label}{reward.status==='ambiguous'&&<small className="muted"> · ambiguous item name</small>}{reward.status==='unlinked'&&/recipes?$/i.test(reward.label)&&<small className="muted"> · no exact item link</small>}</>}</div>;
}
function Progress({value}){
 return value.percent===null?<span className="muted">{statusLabel[value.status]}</span>:<div className="collection-progress"><progress value={value.percent} max="100" aria-label="Collection progress"/> <span>{value.percent.toFixed(1)}%</span></div>;
}
function SourceNote({data}){
 return <p className="muted">Collection thresholds and reward labels: <a href={data.source}>Hypixel public API</a> · Cached {date(data.fetched_at)}. Item links use exact catalog IDs and unique display-name matches; unmatched rewards retain their original text.</p>;
}
function BrowserIndex({groups,profile,snapshot,data}){
 const [q,setQ]=useState(''),[category,setCategory]=useState(''),[status,setStatus]=useState('all');
 useEffect(()=>{setQ(new URLSearchParams(location.search).get('q')||'')},[]);
 const all=useMemo(()=>collectionRows(groups,profile?.collections),[groups,profile?.collections]);
 const shown=useMemo(()=>collectionRows(groups,profile?.collections,{query:q,category,status}),[groups,profile?.collections,q,category,status]);
 const done=all.filter(c=>c.progress.status==='complete').length,unknown=all.filter(c=>c.progress.amount===null).length;
 return <><h1>Collections</h1><ProfileScope profile={profile} snapshot={snapshot}/>
 <div className="profile-metrics"><div><span>Collections in cache</span><strong>{all.length}</strong></div>{profile&&<><div><span>Maxed from reported counts</span><strong>{done} / {all.length}</strong></div><div><span>Unknown collection amounts</span><strong>{unknown}</strong></div></>}</div>
 <div className="collection-toolbar"><label>Search collections or unlocks<input value={q} maxLength={120} onChange={e=>setQ(e.target.value)} placeholder="e.g. Super Compactor"/></label><label>Category<select value={category} onChange={e=>setCategory(e.target.value)}><option value="">All categories</option>{groups.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label><label>Progress<select value={status} onChange={e=>setStatus(e.target.value)}><option value="all">All</option>{Object.entries(statusLabel).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label></div>
 <p className="muted">{shown.length} of {all.length} collections</p>
 {groups.map(g=>{const rows=shown.filter(c=>c.category===g.id);return rows.length>0&&<section key={g.id}><h2>{g.name}</h2><div className="table-wrap"><table className="wikitable profile-table collection-table"><thead><tr><th>Collection</th><th>Max tier</th><th>Max requirement</th>{profile&&<><th>Collected</th><th>Current tier</th><th>Next milestone</th><th>Progress</th></>}</tr></thead><tbody>{rows.map(c=><tr key={c.id}><td><CollectionLink collection={c}/></td><td>{c.max_tiers??'—'}{!c.thresholds_complete&&<small className="muted"> · Review</small>}</td><td>{c.thresholds_complete?num(c.tiers.at(-1)?.amountRequired):'—'}</td>{profile&&<><td>{num(c.progress.amount)}</td><td>{c.progress.level===null?'—':c.progress.level}</td><td>{c.progress.status==='complete'?'Maxed':c.progress.next?num(c.progress.remaining)+' to tier '+c.progress.next.tier:statusLabel[c.progress.status]}</td><td><Progress value={c.progress}/></td></>}</tr>)}</tbody></table></div></section>})}
 {!shown.length&&<p>No matching collections.</p>}<SourceNote data={data}/><p><a href="/systems/collections/">Collection progression guide</a></p></>;
}
function Detail({collection,profile,snapshot,data}){
 const p=collectionStatus(collection,profile?.collections);
 return <><h1 className="artwork-title" data-artwork-id={collection.item?.id}>{collection.name} Collection</h1><p><a href="/game-data/collections/">All collections</a> / {collection.categoryName} · {collection.id}</p>
 <ProfileScope profile={profile} snapshot={snapshot}/>
 <div className="profile-metrics"><div><span>Maximum tier</span><strong>{collection.max_tiers??'—'}</strong></div><div><span>Reported collected</span><strong>{num(p.amount)}</strong></div><div><span>Estimated tier</span><strong>{p.level??'—'}</strong></div><div><span>Next milestone</span><strong>{p.status==='complete'?'Maxed':p.next?num(p.remaining)+' to '+p.next.tier:'—'}</strong></div></div>
 {p.percent!==null&&<Progress value={p}/>}
 {!collection.thresholds_complete&&<p className="notice">The cache does not contain a complete, consistent threshold sequence. Displayed milestones are available for review; overall completion is not inferred.</p>}
 {collection.item&&<p>Collection resource: <Item item={collection.item}/> · <a href={'/planner/?add='+encodeURIComponent(collection.item.id)}>Plan material requirements</a></p>}
 <h2>Collection milestones</h2>{collection.tiers.length?<div className="table-wrap"><table className="wikitable profile-table collection-table"><thead><tr><th>Tier</th><th>Lifetime collected</th><th>Unlocks</th><th>Reported progress</th></tr></thead><tbody>{collection.tiers.map(t=><tr key={t.tier} className={p.next?.tier===t.tier?'collection-next':''}><td>{t.tier}</td><td>{num(t.amountRequired)}</td><td>{t.unlocks.length?t.unlocks.map((u,i)=><Unlock key={i} reward={u}/>):'No unlock text returned'}</td><td>{p.amount===null?'Unknown':p.amount>=t.amountRequired?'Threshold met':num(t.amountRequired-p.amount)+' remaining'}</td></tr>)}</tbody></table></div>:<p>No tiers returned by the API.</p>}
 <h2>Associated minions</h2>{collection.minions.length?collection.minions.map(f=><div key={f.family}><div className="collection-minions">{f.items.map(m=><div key={m.id}><Item item={m}/></div>)}</div><p className="muted">Catalog tiers associated with the minion recipe unlock. Higher tier upgrades may have separate requirements or purchase routes.</p></div>):<p>No uniquely linked minion family in the cached unlocks.</p>}
 <h2>Resource acquisition</h2>{collection.sources.length?<div className="table-wrap"><table className="wikitable"><thead><tr><th>Location / entity</th><th>Method</th><th>Reference</th></tr></thead><tbody>{collection.sources.map((r,i)=><tr key={i}><td><a data-world-id={r.id} href={'/world/'+r.id+'/'}>{r.name}</a></td><td>{r.method}{r.detail&&<small className="muted"> · {r.detail}</small>}</td><td><a href={r.source}>Source</a> · {r.reviewed}</td></tr>)}</tbody></table></div>:<p>No curated gathering location linked yet. See the resource item page or skill guide.</p>}
 <p className="muted">Acquisition routes are not automatically collection credit: purchases and some rewards may not advance collections.</p>
 <h2>Related guides</h2><ul>{collection.guides.map(g=><li key={g.path}><a href={g.path}>{g.label}</a></li>)}</ul><SourceNote data={data}/></>;
}
export default function CollectionsBrowser({id=null}){
 const {profile,snapshot}=useProfile();
 const [state,setState]=useState({loading:true});
 useEffect(()=>{const controller=new AbortController();fetch('/api/game/collection-browser',{signal:controller.signal,cache:'no-store'}).then(r=>{if(!r.ok)throw Error(r.status===503?'Awaiting collection synchronization':'Unable to load collections');return r.json()}).then(data=>setState({data,loading:false})).catch(e=>{if(e.name!=='AbortError')setState({error:e.message,loading:false})});return()=>controller.abort()},[]);
 if(state.loading)return <p>Loading collections…</p>;
 if(state.error)return <p className="notice">{state.error}. <a href="/game-data/">Data status</a>.</p>;
 const data=state.data;
 if(id!==null){
  const collection=collectionRows(data.groups,profile?.collections).find(c=>c.id===id);
  return collection?<Detail collection={collection} profile={profile} snapshot={snapshot} data={data}/>:<><h1>Collection unavailable</h1><p>No collection with this ID in the current snapshot. <a href="/game-data/collections/">Browse collections</a>.</p></>;
 }
 return <BrowserIndex groups={data.groups} profile={profile} snapshot={snapshot} data={data}/>;
}
