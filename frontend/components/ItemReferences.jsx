'use client';
import {useEffect,useRef} from 'react';
const fmt=n=>typeof n==='number'?n.toLocaleString(undefined,{maximumFractionDigits:2}):'—';
const label=s=>String(s??'').replaceAll('_',' ').toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
export default function ItemReferences({html}){
 const root=useRef(null);
 useEffect(()=>{
  const c=new AbortController();
  const article=root.current;
  if(!article)return;
  // Only complete emphasized labels and complete table cells; no fuzzy prose matching.
  const nodes=Array.from(article.querySelectorAll('strong, td')).filter(el=>!el.closest('a,code,pre')&&!el.querySelector('a,code,pre')&&el.children.length===0);
  const names=[...new Set(nodes.map(el=>el.textContent.trim()).filter(s=>s.length>=3&&s.length<=100))].slice(0,250);
  if(names.length)fetch('/api/game/match-items',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({names}),signal:c.signal}).then(r=>{if(!r.ok)throw Error('match unavailable');return r.json()}).then(({matches})=>{
   if(c.signal.aborted)return;
   for(const el of nodes){
    const data=matches[el.textContent.trim().toLowerCase()];
    if(!data||el.querySelector('a'))continue;
    const a=document.createElement('a');
    a.href='/items/'+encodeURIComponent(data.id)+'/';
    a.className='item-reference rarity-'+(data.rarity||'').toLowerCase();
    a.textContent=el.textContent;
    const lines=[data.name,label(data.rarity),...Object.entries(data.stats||{}).slice(0,12).map(([k,v])=>label(k)+': '+fmt(v))];
    if(data.bazaar){lines.push('Bazaar buyPrice: '+fmt(data.bazaar.buyPrice),'Bazaar sellPrice: '+fmt(data.bazaar.sellPrice),'Snapshot: '+new Date(data.fetched_at).toLocaleString())}
    a.title=lines.join('\n');
    el.replaceChildren(a);
   }
  }).catch(()=>{});
  return()=>c.abort();
 },[html]);
 return <article ref={root} className="markdown" dangerouslySetInnerHTML={{__html:html}}/>;
}
