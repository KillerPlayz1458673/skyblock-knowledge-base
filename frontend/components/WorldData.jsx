'use client';
import {useEffect,useState} from 'react';
import {createPortal} from 'react-dom';
const title=s=>s==='npcs'?'NPCs':s.charAt(0).toUpperCase()+s.slice(1);
const pathFor=r=>'/world/'+r.kind+'/'+r.id+'/';
function useWorld(url){
 const [state,set]=useState({loading:true});
 useEffect(()=>{const c=new AbortController();set({loading:true});fetch(url,{signal:c.signal}).then(r=>{if(!r.ok)throw Error('Record unavailable');return r.json()}).then(data=>set({data})).catch(e=>{if(e.name!=='AbortError')set({error:e.message})});return()=>c.abort()},[url]);
 return state;
}
function Fields({record}){
 return <table className="wikitable"><tbody>{Object.entries(record.fields).map(([k,v])=><tr key={k}><th>{k}</th><td>{Array.isArray(v)?<ul>{v.map((i,j)=><li key={j}>{i.quantity} × <a href={'/items/?q='+encodeURIComponent(i.name)}>{i.name}</a></li>)}</ul>:k==='Output item ID'?<a data-item-id={v} href={'/items/'+encodeURIComponent(v)+'/'}>{v}</a>:String(v)}</td></tr>)}</tbody></table>;
}
function RecipeCalculator({record}){
 const [quantity,setQuantity]=useState('1');
 const [submitted,setSubmitted]=useState(1);
 const state=useWorld('/api/world/recipes/'+record.id+'/materials?quantity='+submitted);
 return <section><h2>Material requirements</h2><form className="search-form" onSubmit={e=>{e.preventDefault();setSubmitted(Number(quantity))}}><label>Quantity <input type="number" min="1" max="10000" required value={quantity} onChange={e=>setQuantity(e.target.value)}/></label><button>Calculate</button></form>{state.loading?<p>Calculating…</p>:state.error?<p>{state.error}</p>:<><table className="wikitable"><thead><tr><th>Material</th><th>Quantity</th></tr></thead><tbody>{state.data.materials.map(m=><tr key={m.name}><td><a href={'/items/?q='+encodeURIComponent(m.name)}>{m.name}</a></td><td>{m.quantity.toLocaleString()}</td></tr>)}</tbody></table><h3>Crafting steps</h3><table className="wikitable"><thead><tr><th>Recipe</th><th>Batches</th><th>Unlock</th></tr></thead><tbody>{[...state.data.crafts].reverse().map(c=><tr key={c.id}><td><a href={'/world/recipes/'+c.id+'/'}>{c.name}</a></td><td>{c.batches.toLocaleString()}</td><td>{c.unlock}</td></tr>)}</tbody></table><p className="muted">{state.data.note}</p></>}</section>
}
export function RelatedGuides({kind,id}){
 const state=useWorld('/api/related-guides?'+new URLSearchParams({kind,entity_id:id}));
 if(state.loading||state.error||state.data?.status!=='ready'||!state.data.guides.length)return null;
 return <section><h2>Related guides</h2><ul>{state.data.guides.map(g=><li key={g.path}><a href={g.path}>{g.title}</a>{g.profile&&g.profile!=='Shared'?' · '+g.profile:''}</li>)}</ul></section>;
}
function EntityLink({entry}){
 return <a data-world-id={entry.id} href={'/world/'+entry.id+'/'}>{entry.name}</a>;
}
function LocationTrail({record}){
 if(!record.ancestors?.length)return null;
 return <nav aria-label="Location hierarchy" className="muted">{record.ancestors.map(a=><span key={a.id}><EntityLink entry={a}/> / </span>)}{record.name}</nav>;
}
function RelatedEntries({record}){
 const children=record.children||[];
 const excluded=new Set([...(record.ancestors||[]),...children].map(e=>e.id));
 const groups=new Map();
 for(const entry of record.related_entries||[]){
  if(excluded.has(entry.id))continue;
  const kind=entry.id.split('/')[0];
  if(!groups.has(kind))groups.set(kind,[]);
  groups.get(kind).push(entry);
 }
 return <>{children.length>0&&<section><h2>Sub-locations</h2><ul>{children.map(e=><li key={e.id}><EntityLink entry={e}/></li>)}</ul></section>}{groups.size>0&&<section><h2>Related entries</h2>{[...groups].sort(([a],[b])=>a.localeCompare(b)).map(([kind,entries])=><div key={kind}><h3>{title(kind)}</h3><ul>{entries.map(e=><li key={e.id}><EntityLink entry={e}/></li>)}</ul></div>)}</section>}</>;
}
function Detail({kind,id}){
 const state=useWorld('/api/world/'+kind+'/'+id);
 if(state.loading)return <p>Loading…</p>;
 if(state.error)return <p>{state.error}</p>;
 const r=state.data;
 return <><LocationTrail record={r}/><h1>{r.name}</h1><p>{r.description}</p><Fields record={r}/>{kind==='recipes'&&Array.isArray(r.fields.Ingredients)&&<RecipeCalculator record={r}/>}{r.item_sources?.length>0&&<><h2>Items obtained here</h2><div className="table-wrap"><table className="wikitable"><thead><tr><th>Item</th><th>Method</th><th>Details / requirements</th><th>Cost</th></tr></thead><tbody>{r.item_sources.map((m,j)=><tr key={j}><td>{m.known?<a data-item-id={m.item_id} href={'/items/'+encodeURIComponent(m.item_id)+'/'}>{m.item_name}</a>:m.item_name}</td><td>{m.method}</td><td>{m.detail}{m.requirement&&<div>{m.requirement}</div>} <a href={m.source}>Source</a></td><td>{m.cost||'—'}</td></tr>)}</tbody></table></div></>}<RelatedEntries record={r}/><RelatedGuides kind="world" id={kind+'/'+id}/><h2>Source</h2><p><a href={r.source}>{r.source.startsWith("https://hypixel.net/")?"Hypixel patch notes":"Hypixel SkyBlock Wiki"}</a>{r.patch_source&&<> · <a href={r.patch_source}>Patch update</a></>} · Reviewed {r.reviewed}</p><p className="muted">Curated record; fields not shown have not been verified.</p></>;
}
function Directory({kind='',query=''}){
 const [input,setInput]=useState(query),[q,setQ]=useState(query);
 const state=useWorld('/api/world?'+new URLSearchParams({kind,q}));
 return <><h1>{kind?title(kind):'World reference'}</h1><p className="muted">Curated game information, separate from live Hypixel API data.</p><form className="search-form" onSubmit={e=>{e.preventDefault();setQ(input)}}><input aria-label="Search world records" value={input} onChange={e=>setInput(e.target.value)} maxLength={100}/><button>Search</button></form>{state.loading?<p>Loading…</p>:state.error?<p>{state.error}</p>:<><p>{state.data.kinds.map(k=><span key={k.kind} style={{display:'inline-block',marginRight:14}}><a href={'/world/'+k.kind+'/'}>{title(k.kind)}</a> ({k.count})</span>)}</p><table className="wikitable index-table"><thead><tr><th>Name</th><th>Type</th><th>Description</th></tr></thead><tbody>{state.data.records.map(r=><tr key={r.kind+'/'+r.id}><td><a data-world-id={r.kind+'/'+r.id} href={pathFor(r)}>{r.name}</a></td><td>{title(r.kind)}</td><td>{r.description}</td></tr>)}</tbody></table>{!state.data.records.length&&<p>No curated entries yet.</p>}</>}</>;
}
export function WorldSearch({query}){
 const state=useWorld('/api/world?'+new URLSearchParams({q:query.slice(0,100)}));
 return state.data?.records.length>0?<section><h2>World reference</h2><ul>{state.data.records.map(r=><li key={r.kind+'/'+r.id}><a data-world-id={r.kind+'/'+r.id} href={pathFor(r)}>{r.name}</a> — {r.description}</li>)}</ul></section>:null;
}
export function WorldInspector(){
 const [active,setActive]=useState(null),[record,setRecord]=useState(null);
 useEffect(()=>{
 let timer,controller,current;
 function clear(){clearTimeout(timer);controller?.abort();current=null;setActive(null);setRecord(null)}
 function show(a,x,y){
 clear();current=a;timer=setTimeout(()=>{
 const id=a.dataset.worldId;setActive({x,y});controller=new AbortController();
 fetch('/api/world/'+id.split('/').map(encodeURIComponent).join('/'),{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(r=>{if(current===a)setRecord(r)}).catch(()=>{});
 },180);
 }
 const find=e=>e.target instanceof Element?e.target.closest('a[data-world-id]'):null;
 function over(e){const a=find(e);if(a&&a!==current&&e.pointerType!=='touch')show(a,e.clientX,e.clientY)}
 function out(e){const a=find(e);if(a&&a===current&&!a.contains(e.relatedTarget))clear()}
 function focus(e){const a=find(e);if(a&&a!==current){const r=a.getBoundingClientRect();show(a,r.right,r.bottom)}}
 function blur(e){if(find(e)===current)clear()}
 function key(e){if(e.key==='Escape')clear()}
 const handlers={pointerover:over,pointerout:out,focusin:focus,focusout:blur,keydown:key};
 for(const [k,v] of Object.entries(handlers))document.addEventListener(k,v);
 window.addEventListener('scroll',clear,true);window.addEventListener('resize',clear);
 return()=>{clearTimeout(timer);controller?.abort();for(const [k,v] of Object.entries(handlers))document.removeEventListener(k,v);window.removeEventListener('scroll',clear,true);window.removeEventListener('resize',clear)};
 },[]);
 return active?createPortal(<div className="item-inspector world-inspector" role="tooltip" style={{left:Math.max(8,Math.min(active.x+16,window.innerWidth-330)),top:Math.max(8,Math.min(active.y+16,window.innerHeight-250))}}>{record?<><div className="inspect-name">{record.name}</div><div>{record.description}</div>{Object.entries(record.fields).filter(([,v])=>!Array.isArray(v)).slice(0,5).map(([k,v])=><div key={k} className="inspect-block">{k}: <span style={{color:'#fff'}}>{String(v)}</span></div>)}<div className="inspect-note">Curated {title(record.kind)} reference</div></>:<div>Loading…</div>}</div>,document.body):null;
}
export default function WorldData({path}){
 const [,kind,id]=path.split('/').filter(Boolean);
 return id?<Detail kind={kind} id={id}/>:<Directory key={kind||'all'} kind={kind}/>;
}

