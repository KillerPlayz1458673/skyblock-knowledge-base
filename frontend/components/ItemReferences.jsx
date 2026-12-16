'use client';
import {useEffect,useRef} from 'react';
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
    a.dataset.itemId=data.id;
    el.replaceChildren(a);
   }
  }).catch(()=>{});
  return()=>c.abort();
 },[html]);
 return <article ref={root} className="markdown" dangerouslySetInnerHTML={{__html:html}}/>;
}
