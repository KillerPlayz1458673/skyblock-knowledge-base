'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {loadTargetGraph,calculateTargetMaterials,DIRECT} from './materialMath.mjs';
import {MaterialPlanResults,MaterialItem} from './MaterialCalculator.jsx';
import {useProfile,ProfileInventoryControl} from './ProfileDashboard';
import {observedInventory} from './profileState.mjs';
import {STORAGE_KEY,MAX_TARGETS,MAX_QUANTITY,emptyPlanner,readPlanner,addTarget,setTargetQuantity,setOwnedQuantity} from './plannerState.mjs';

const num=n=>n.toLocaleString();
async function getJSON(url,signal){
 const r=await fetch(url,{signal,cache:'no-store'});
 if(!r.ok)throw Error('Request failed ('+r.status+')');
 return r.json();
}
export default function UpgradePlanner(){
 const [model,setModel]=useState(emptyPlanner),[ready,setReady]=useState(false),[storageError,setStorageError]=useState(false);
 const [query,setQuery]=useState(''),[search,setSearch]=useState({}),[submitted,setSubmitted]=useState(''),[searchAttempt,setSearchAttempt]=useState(0);
 const [state,setState]=useState({}),[retry,setRetry]=useState(0);
 const initialized=useRef(false);
 useEffect(()=>{
  if(initialized.current)return;
  initialized.current=true;
  let next=emptyPlanner();
  try{next=readPlanner(localStorage.getItem(STORAGE_KEY))}catch{setStorageError(true)}
  const url=new URL(location.href),id=url.searchParams.get('add');
  if(id){next=addTarget(next,id,url.searchParams.get('name')||id);url.searchParams.delete('add');url.searchParams.delete('name');history.replaceState(history.state,'',url)}
  setModel(next);setReady(true);
 },[]);
 useEffect(()=>{
  if(!ready)return;
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify(model));setStorageError(false)}catch{setStorageError(true)}
 },[model,ready]);
 useEffect(()=>{
  if(!submitted)return;
  const c=new AbortController();setSearch({loading:true});
  getJSON('/api/game/items?q='+encodeURIComponent(submitted)+'&limit=30',c.signal).then(result=>{
   if(!c.signal.aborted)setSearch({items:result.items||[],total:result.total||0})
  }).catch(()=>{if(!c.signal.aborted)setSearch({error:true})});
  return()=>c.abort();
 },[submitted,searchAttempt]);
 // Quantities and owned counts do not require another network fetch. Only
 // changes to the selected item IDs or recipe routes reload the shared graph.
 const targetKey=JSON.stringify(model.targets.map(({id,name})=>({id,name}))),choiceKey=JSON.stringify(model.choices);
 useEffect(()=>{
  if(!ready)return;
  const targets=JSON.parse(targetKey);
  if(!targets.length){setState({});return}
  const c=new AbortController();setState({loading:true});
  loadTargetGraph(targets,id=>getJSON('/api/game/items/'+encodeURIComponent(id),c.signal),new Map(JSON.parse(choiceKey)),{maxNodes:400,signal:c.signal})
   .then(graph=>{if(!c.signal.aborted)setState({graph,targetKey,choiceKey,retry})})
   .catch(()=>{if(!c.signal.aborted)setState({error:true})});
  return()=>c.abort();
 },[ready,targetKey,choiceKey,retry]);
 const graph=state.targetKey===targetKey&&state.choiceKey===choiceKey&&state.retry===retry?state.graph:null;
 const {profile}=useProfile();
 const [profileEnabled,setProfileEnabled]=useState(false),[zeroOverrides,setZeroOverrides]=useState(()=>new Set());
 const inventory=useMemo(()=>{const manual=new Map(model.inventory);if(!profileEnabled)return manual;for(const id of zeroOverrides)manual.set(id,0);return observedInventory(profile,manual)},[model.inventory,profileEnabled,profile,zeroOverrides]);
 const plan=useMemo(()=>graph&&model.targets.length?calculateTargetMaterials(graph,new Map(model.targets.map(t=>[t.id,t.quantity])),inventory):null,[graph,model.targets,inventory]);
 function setOwned(id,value){
  if(value!==''&&!/^\d+$/.test(value))return;
  setZeroOverrides(prev=>{const next=new Set(prev);if(value!==''&&Number(value)===0)next.add(id);else next.delete(id);return next});
  setModel(prev=>setOwnedQuantity(prev,id,Number(value)));
 }
 function owned(row){return <input type="number" min="0" step="1" aria-label={'Owned '+row.name} value={inventory.get(row.id)??''} placeholder="0" onChange={e=>setOwned(row.id,e.target.value)}/>;}
 function choose(id,value){
  setModel(prev=>({...prev,choices:[...new Map(prev.choices).set(id,value===DIRECT?DIRECT:Number(value))]}));
 }
 const targetCount=model.targets.reduce((n,t)=>n+t.quantity,0);
 const remainingTypes=plan?.materials.filter(r=>r.remaining>0).length;
 return <>
  <h1>Upgrade planner</h1>
  <p>Plan several upgrades together. Shared ingredients and owned materials are counted once across all targets.</p>
  {!ready?<p role="status">Loading saved planner…</p>:<>
   {storageError&&<p role="alert" className="notice">Browser storage is unavailable. Changes may be lost when you leave this page.</p>}
   <ProfileInventoryControl enabled={profileEnabled} onChange={setProfileEnabled}/><section className="wiki-panel"><h2>Target items</h2><div className="panel-body">
    <form className="search-form" onSubmit={e=>{e.preventDefault();if(query.trim()){setSubmitted(query.trim());setSearchAttempt(n=>n+1)}else{setSubmitted('');setSearch({})}}}>
     <input aria-label="Search for target items" maxLength={100} placeholder="Search items (e.g. Titanium Drill)" value={query} onChange={e=>setQuery(e.target.value)}/><button disabled={!query.trim()}>Search</button>
    </form>
    {submitted&&<div className="planner-search"><div className="planner-search-heading"><strong>Search results</strong><button type="button" onClick={()=>{setSubmitted('');setSearch({})}}>Close</button></div>
     {search.loading?<p role="status">Searching…</p>:search.error?<p role="alert">Could not search items. Please try again.</p>:search.items?.length?<><ul>{search.items.map(item=><li key={item.id}><MaterialItem row={{...item,known:true}}/><button type="button" disabled={model.targets.some(t=>t.id===item.id)||model.targets.length>=MAX_TARGETS} onClick={()=>setModel(prev=>addTarget(prev,item.id,item.name))}>{model.targets.some(t=>t.id===item.id)?'Added':'Add'}</button></li>)}</ul>{search.total>30&&<p className="muted">Showing 30 of {num(search.total)} matches. Refine the search for other items.</p>}</>:<p>No matching items.</p>}
    </div>}
    {model.targets.length?<div className="recipe-table-wrap"><table className="wikitable planner-targets"><thead><tr><th>Item</th><th>Target quantity</th><th>Owned</th><th></th></tr></thead><tbody>{model.targets.map(t=><tr key={t.id}><td><MaterialItem row={{...t,known:true}}/></td><td><input type="number" min="1" max={MAX_QUANTITY} step="1" aria-label={'Target quantity for '+t.name} value={t.quantity} onChange={e=>setModel(prev=>setTargetQuantity(prev,t.id,Number(e.target.value)))}/></td><td>{owned(t)}</td><td><button type="button" aria-label={'Remove '+t.name} onClick={()=>setModel(prev=>({...prev,targets:prev.targets.filter(x=>x.id!==t.id)}))}>Remove</button></td></tr>)}</tbody></table></div>:<p className="muted">Search for an item to start your plan, or open an item page and select Add to planner.</p>}
    <p className="muted">{model.targets.length} / {MAX_TARGETS} target items · Saved in this browser, not on the server.</p>
   </div></section>
   {model.targets.length>0&&<section className="material-calculator">
    <div className="material-heading"><h3>Combined upgrade requirements</h3>{plan&&<span>{plan.materials.length-remainingTypes} / {plan.materials.length} material types collected</span>}</div>
    {state.error?<p role="alert">Could not calculate the plan. <button type="button" onClick={()=>setRetry(n=>n+1)}>Retry</button></p>:!plan?<p role="status">Loading shared ingredient recipes…</p>:<>
     {model.choices.length>0&&<p><button type="button" onClick={()=>setModel(prev=>({...prev,choices:[]}))}>Reset recipe choices</button></p>}
     <MaterialPlanResults graph={graph} plan={plan} targetLabel={num(targetCount)+' items across '+model.targets.length+' targets'} owned={owned} choose={choose} refresh={()=>setRetry(n=>n+1)} clearInventory={()=>{setModel(prev=>({...prev,inventory:[]}));setProfileEnabled(false);setZeroOverrides(new Set())}} markOwned={row=>setOwned(row.id,String(Math.max(inventory.get(row.id)||0,row.needed)))} allowDirectTargets storageNote="Target items, owned quantities and recipe choices are saved in this browser. Update owned quantities after crafting or consuming materials; the planner does not change your inventory automatically."/>
    </>}
   </section>}
  </>}
 </>;
}
