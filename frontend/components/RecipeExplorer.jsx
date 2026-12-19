'use client';
import {Fragment,useEffect,useRef,useState} from 'react';
import MaterialCalculator from './MaterialCalculator.jsx';
import {recipePlan,expansionReason,formatForgeDuration} from './recipeMath.mjs';

const number=n=>typeof n==='number'?n.toLocaleString():'—';
const itemUrl=id=>'/items/'+encodeURIComponent(id)+'/';
// Reviewed Dec 19: verify these gates in the Forge rather than treating either
// community source as authoritative until live evidence is available.
const gateReview={
 GOLDEN_PLATE:{wiki:3,url:'https://hypixelskyblock.minecraft.wiki/w/Golden_Plate'},
 DRILL_ENGINE:{wiki:2,url:'https://hypixelskyblock.minecraft.wiki/w/Drill_Motor'},
};

function IngredientDetails({ingredient,ancestors,cache}){
 const id=ingredient.id;
 const [attempt,setAttempt]=useState(0);
 const [state,setState]=useState(()=>cache.current.has(id)?{data:cache.current.get(id)}:{loading:true});
 useEffect(()=>{
  const existing=cache.current.get(id);
  if(existing){setState({data:existing});return}
  const c=new AbortController();
  setState({loading:true});
  fetch('/api/game/items/'+encodeURIComponent(id),{signal:c.signal,cache:'no-store'})
   .then(r=>{if(!r.ok)throw Error(r.status===404?'Item record unavailable':'Unable to load ingredient data');return r.json()})
   .then(data=>{if(!c.signal.aborted){cache.current.set(id,data);setState({data})}})
   .catch(e=>{if(e.name!=='AbortError'&&!c.signal.aborted)setState({error:e.message})});
  return()=>c.abort();
 },[id,attempt,cache]);
 if(state.loading)return <p role="status" className="recipe-status">Loading {ingredient.name}…</p>;
 if(state.error)return <p className="recipe-status">{state.error}. <button type="button" onClick={()=>setAttempt(n=>n+1)}>Retry</button> · <a href={itemUrl(id)}>Open item</a></p>;
 const d=state.data,s=d.supplement,recipes=s?.recipes||[];
 return <div className="ingredient-details">
  <div className="ingredient-detail-header"><strong>{number(ingredient.quantity)} × {d.item?.name||ingredient.name}</strong><a href={itemUrl(id)}>Item page ↗</a></div>
  {d.acquisition?.length>0&&<ul className="recipe-sources">{d.acquisition.map((a,j)=><li key={j}><strong>{a.method}</strong> — <a data-world-id={a.world_id} href={'/world/'+a.world_id+'/'}>{a.world_name}</a>{a.detail?' · '+a.detail:''}{a.requirement?' · '+a.requirement:''}{a.cost?' · '+a.cost:''} <a href={a.source}>Source</a></li>)}</ul>}
  {d.recipes?.length>0&&<ul className="recipe-sources">{d.recipes.map(r=><li key={r.id}><a href={'/world/recipes/'+r.id+'/'}>{r.name}</a> — material calculator</li>)}</ul>}
  {recipes.length>0?<RecipeList recipes={recipes} required={ingredient.quantity} ancestors={[...ancestors,id]} cache={cache} crafttext={s?.crafttext}/>:<p className="recipe-status">{d.acquisition?.length||d.recipes?.length?'No expandable crafting or Forge recipe recorded.':'No crafting, Forge or acquisition route recorded for this ingredient.'}</p>}
 </div>;
}

function IngredientTable({ingredients,ancestors,cache}){
 const [opened,setOpened]=useState(()=>new Set());
 function toggle(id){setOpened(previous=>{const next=new Set(previous);if(next.has(id))next.delete(id);else next.add(id);return next})}
 return <div className="recipe-table-wrap"><table className="wikitable recipe-table"><thead><tr><th>Ingredient</th><th>Quantity</th></tr></thead>
 <tbody>{ingredients.map(m=>{
  const reason=expansionReason(m.id,m.known,ancestors),open=!reason&&opened.has(m.id);
  return <Fragment key={m.id}>
   <tr><td><div className="recipe-ingredient">{!reason?<button type="button" className="recipe-toggle" aria-expanded={open} aria-label={(open?'Collapse ':'Expand ')+m.name} title={(open?'Collapse ':'Expand ')+m.name} onClick={()=>toggle(m.id)}>{open?'−':'+'}</button>:<span className="recipe-toggle-placeholder" title={reason}>·</span>}
    {m.known?<a data-item-id={m.id} href={itemUrl(m.id)}>{m.name}</a>:m.name}
   </div>{reason&&m.known&&<small className="recipe-limit">{reason}</small>}</td><td className="recipe-quantity">{number(m.quantity)}</td></tr>
   {open&&<tr className="recipe-expanded-row"><td colSpan={2}><IngredientDetails ingredient={m} ancestors={ancestors} cache={cache}/></td></tr>}
  </Fragment>
 })}</tbody></table></div>;
}

function RecipeList({recipes,required,ancestors,cache,crafttext}){
 const gate=gateReview[ancestors.at(-1)];
 return <div className="recipe-list">{recipes.length>1&&<p className="muted">Alternative recorded recipes — choose one route, rather than adding them together.</p>}{recipes.map((r,j)=>{
  const plan=recipePlan(r,required),duration=formatForgeDuration(r.duration_seconds);
  return <section className="recipe-variant" key={j}>
   <h3>{r.type==='forge'?'Forge':'Crafting'}{recipes.length>1?' · '+(j+1):''}</h3>
   <div className="recipe-meta">
    <span>{r.output_quantity!=null?'Output: '+number(r.output_quantity)+' per batch':'Output quantity not recorded'}{r.output_quantity_basis?' ('+r.output_quantity_basis+')':''}</span>
    {plan.batches!==null?<span>{number(plan.batches)} {plan.batches===1?'batch':'batches'} · produces {number(plan.produced)}</span>:<span>Ingredient quantities per recorded batch (not scaled)</span>}
    {duration&&<span>Forge time: {duration} per batch</span>}
    {crafttext&&<span>Recorded: {crafttext}</span>}
   </div>
   {gate&&r.type==='forge'&&<p className="muted">Unlock gate needs in-game confirmation: <a href={gate.url}>wiki</a> lists HOTM {gate.wiki}; compare with the recorded community requirement above.</p>}
   <IngredientTable ingredients={plan.ingredients} ancestors={ancestors} cache={cache}/>
  </section>
 })}</div>;
}

export default function RecipeExplorer({data}){
 const recipes=data.supplement?.recipes||[];
 const [quantity,setQuantity]=useState('1');
 const cache=useRef(new Map());
 const n=Number(quantity),valid=quantity!==''&&Number.isSafeInteger(n)&&n>=1&&n<=10000;
 if(!recipes.length)return null;
 return <section className="recipe-explorer">
  <div className="recipe-controls"><label>Target quantity <input type="number" min="1" max="10000" step="1" value={quantity} onChange={e=>setQuantity(e.target.value)}/></label><span className="muted">Select + beside an ingredient to see its own recipe.</span></div>
  <MaterialCalculator data={data} target={valid?n:null}/>
  {!valid?<p role="status">Enter a whole quantity from 1 to 10,000.</p>:<RecipeList recipes={recipes} required={n} ancestors={[data.item.id]} cache={cache} crafttext={data.supplement?.crafttext}/>}
  <p className="muted">Community recipe snapshot; verify requirements, output and duration in game. Individual recipe branches are calculated independently; use the total materials calculator to consolidate shared inputs.</p>
 </section>;
}
