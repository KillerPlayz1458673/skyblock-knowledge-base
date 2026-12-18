'use client';
import {useEffect,useMemo,useState} from 'react';
import {calculateMaterials,loadMaterialGraph,DIRECT} from './materialMath.mjs';
import {formatForgeDuration} from './recipeMath.mjs';
import {useProfile,ProfileInventoryControl} from './ProfileDashboard';
import {observedInventory} from './profileState.mjs';

const num=n=>n==null?'—':n.toLocaleString(undefined,{maximumFractionDigits:2});
const label=(r,i)=> (r.type==='forge'?'Forge':'Crafting')+' '+(i+1)+' (output: '+num(r.output_quantity)+')';
export function MaterialItem({row}){
 return row.known?<a data-item-id={row.id} href={'/items/'+encodeURIComponent(row.id)+'/'}>{row.name}</a>:row.name;
}
export default function MaterialCalculator({data,target}){
 const [active,setActive]=useState(false),[choices,setChoices]=useState(()=>new Map()),[inventory,setInventory]=useState(()=>new Map());
 const {profile}=useProfile();
 const [profileEnabled,setProfileEnabled]=useState(false);
 const effective=useMemo(()=>profileEnabled?observedInventory(profile,inventory):inventory,[profileEnabled,profile,inventory]);
 const [state,setState]=useState({}),[retry,setRetry]=useState(0);
 // Cache only for one graph load; reloading explicitly refreshes the market snapshot.
 useEffect(()=>{
  if(!active)return;
  const c=new AbortController();
  setState({loading:true});
  loadMaterialGraph(data,async id=>{
   const response=await fetch('/api/game/items/'+encodeURIComponent(id),{signal:c.signal,cache:'no-store'});
   if(!response.ok)throw new Error('Item unavailable');
   return response.json();
  },choices,{signal:c.signal}).then(graph=>{if(!c.signal.aborted)setState({graph})})
   .catch(()=>{if(!c.signal.aborted)setState({error:true})});
  return()=>c.abort();
 },[active,data,choices,retry]);
 const plan=useMemo(()=>state.graph&&target?calculateMaterials(state.graph,target,effective):null,[state.graph,target,effective]);
 function setOwned(id,value){
  if(value!==''&&(!/^\d+$/.test(value)||!Number.isSafeInteger(Number(value))))return;
  setInventory(prev=>{const next=new Map(prev);if(value==='')next.delete(id);else next.set(id,Number(value));return next});
 }
 function owned(row){return <input type="number" min="0" step="1" aria-label={'Owned '+row.name} value={effective.get(row.id)??''} placeholder="0" onChange={e=>setOwned(row.id,e.target.value)}/>;}
 function choose(id,value){setChoices(prev=>new Map(prev).set(id,value===DIRECT?DIRECT:Number(value)));}
 return <section className="material-calculator">
  <div className="material-heading"><h3>Total materials calculator</h3><button type="button" disabled={!target} onClick={()=>setActive(v=>!v)}>{active?'Hide calculator':'Calculate total materials'}</button></div>
  {active&&<>
   {state.loading&&<p role="status">Loading ingredient recipes…</p>}
   {state.error&&<p role="alert">Unable to calculate materials. <button type="button" onClick={()=>setRetry(n=>n+1)}>Retry</button></p>}
   {!target&&<p role="status">Enter a valid target quantity above.</p>}
   {plan&&<>
    <ProfileInventoryControl enabled={profileEnabled} onChange={setProfileEnabled}/><MaterialPlanResults graph={state.graph} plan={plan} targetLabel={num(target)+' × '+data.item.name} owned={owned} choose={choose} refresh={()=>setRetry(n=>n+1)} clearInventory={()=>{setInventory(new Map());setProfileEnabled(false)}} storageNote="Owned quantities and route choices are temporary."/>
   </>}
  </>}
 </section>;
}

export function MaterialPlanResults({graph,plan,targetLabel,owned,choose,refresh,clearInventory,storageNote,allowDirectTargets=false,markOwned}){
 return <>
    <div className="material-summary">
     <div><span>Target</span><strong>{targetLabel}</strong></div>
     <div><span>Priced Bazaar subtotal</span><strong>{num(plan.subtotal)} coins</strong><small>{plan.unpriced} unpriced material types</small></div>
     <div><span>Total Forge slot time</span><strong>{formatForgeDuration(plan.forgeSeconds)}</strong>{plan.unknownForge>0&&<small>{plan.unknownForge} steps have unknown duration</small>}</div>
    </div>
    {plan.unresolved>0&&<p className="notice">{plan.unresolved} material types have unresolved recipe branches. Obtain these directly or choose a different route; the breakdown is incomplete.</p>}
    <div className="material-actions"><button type="button" onClick={refresh}>Refresh ingredient data</button><button type="button" onClick={clearInventory}>Clear owned quantities</button></div>
    <details className="material-routes"><summary>Choose recipe routes</summary>
     <p className="muted">Defaults to the first usable recorded recipe. Select Obtain directly to stop expanding an ingredient; no automatic cheapest-route optimization.</p>
     {[...graph.nodes.values()].filter(n=>n.recipes.length).map(n=><label key={n.id}><MaterialItem row={n}/><select aria-label={'Recipe route for '+n.name} value={n.route} onChange={e=>choose(n.id,e.target.value)}>{n.recipes.map((r,i)=><option key={i} value={i}>{label(r,i)}</option>)}{(allowDirectTargets||n.id!==graph.rootId)&&<option value={DIRECT}>Obtain directly</option>}</select></label>)}
    </details>
    <h4>Materials to obtain</h4>
    {plan.materials.length===0?<p>No additional materials required.</p>:<div className="recipe-table-wrap"><table className="wikitable material-table"><thead><tr><th>Material</th><th>Required</th><th>Owned</th><th>Remaining</th><th>API buyPrice</th><th>Est. coins</th><th>Route</th></tr></thead><tbody>
     {plan.materials.map(r=><tr key={r.id}><td><MaterialItem row={r}/></td><td>{num(r.needed)}</td><td>{owned(r)}{markOwned&&<button className="material-mark" type="button" disabled={!r.remaining} onClick={()=>markOwned(r)}>{r.remaining?'Mark owned':'✓'}</button>}</td><td><strong>{num(r.remaining)}</strong></td><td title={r.priceAt?'Snapshot: '+r.priceAt:undefined}>{num(r.price)}</td><td>{num(r.cost)}</td><td>{r.reason}</td></tr>)}
    </tbody></table></div>}
    {plan.steps.length>0&&<><h4>Crafting and Forge steps</h4><div className="recipe-table-wrap"><table className="wikitable material-table"><thead><tr><th>Item</th><th>Required</th><th>Owned</th><th>Batches</th><th>Produced</th><th>Surplus</th><th>Forge time</th></tr></thead><tbody>
     {[...plan.steps].reverse().map(r=><tr key={r.id}><td><MaterialItem row={r}/><small className="material-method">{r.recipe.type==='forge'?'Forge':'Crafting'}</small></td><td>{num(r.needed)}</td><td>{owned(r)}</td><td>{num(r.batches)}</td><td>{num(r.produced)}</td><td>{num(r.surplus)}</td><td>{r.recipe.type==='forge'?formatForgeDuration(r.seconds)||'Unknown':'—'}</td></tr>)}
    </tbody></table></div></>}
    <p className="muted">Shared inputs and inventory are counted once. Bazaar estimates use the API buyPrice snapshot, excluding fees, price movement and unpriced materials. Forge time sums all recorded batches; parallel slots and prerequisite unlocks are not modeled. {storageNote}</p>
 </>;
}
