'use client';
import {useEffect} from 'react';

// Covers server-rendered Markdown references and React item links without
// replacing their text, anchor target or tooltip listeners.
export default function ItemArtwork(){
 useEffect(()=>{
  const selector='a[data-item-id], [data-artwork-id]';
  const seen=new WeakMap(), observed=new Set(), waiting=new Map(), cache=new Map();
  let stopped=false,timer=null,busy=false;
  const idFor=el=>el.dataset.artworkId||el.dataset.itemId;
  function eligible(el){
   // Avoid distracting repeated inline artwork, but retain every equipment row.
   return !el.matches('a.item-repeat')||Boolean(el.closest('td,th,li'));
  }
  function show(el,id,url){
   if(!stopped&&el.isConnected&&idFor(el)===id&&url){
    el.style.setProperty('--item-artwork','url('+JSON.stringify(url)+')');
    el.classList.add('has-item-artwork');
   }
  }
  function verify(url){
   if(typeof url!=='string')return Promise.resolve(null);
   try{const u=new URL(url);if(u.origin!=='https://hypixelskyblock.minecraft.wiki'||!u.pathname.startsWith('/images/'))return Promise.resolve(null)}catch{return Promise.resolve(null)}
   return new Promise(resolve=>{
    const image=new Image();
    const timeout=setTimeout(()=>resolve(null),10000);
    image.referrerPolicy='no-referrer';
    image.onload=()=>{clearTimeout(timeout);resolve(url)};
    image.onerror=()=>{clearTimeout(timeout);resolve(null)};
    image.src=url;
   });
  }
  function schedule(){
   if(!stopped&&!busy&&!timer&&waiting.size)timer=setTimeout(flush,65);
  }
  async function flush(){
   timer=null;if(stopped||busy||!waiting.size)return;
   busy=true;
   const ids=[...waiting.keys()].slice(0,20);
   try{
    const query=new URLSearchParams();
    ids.forEach(id=>query.append('ids',id));
    const response=await fetch('/api/item-artwork?'+query);
    if(!response.ok)throw Error('Artwork unavailable');
    const {images={}}=await response.json();
    // Verification is asynchronous; text remains fully usable even if an image fails.
    for(const id of ids){
     const targets=waiting.get(id)||new Set();waiting.delete(id);
     const promise=verify(images[id]);
     cache.set(id,promise);
     promise.then(url=>targets.forEach(el=>show(el,id,url)));
    }
   }catch{
    for(const id of ids)waiting.delete(id);
   }finally{busy=false;schedule()}
  }
  function enqueue(el){
   const id=idFor(el);if(!id||!eligible(el))return;
   if(cache.has(id)){cache.get(id).then(url=>show(el,id,url));return}
   if(!waiting.has(id))waiting.set(id,new Set());
   waiting.get(id).add(el);schedule();
  }
  const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
    observer.unobserve(entry.target);observed.delete(entry.target);enqueue(entry.target);
   }
  },{rootMargin:'250px'}):null;
  function register(el){
   const id=idFor(el);if(!id||!eligible(el)||seen.get(el)===id)return;
   seen.set(el,id);el.classList.remove('has-item-artwork');el.style.removeProperty('--item-artwork');
   if(observer){observed.add(el);observer.observe(el)}else enqueue(el);
  }
  function scan(root){
   if(root instanceof Element&&root.matches(selector))register(root);
   root.querySelectorAll?.(selector).forEach(register);
  }
  const mutations=new MutationObserver(records=>{
   for(const record of records){
    if(record.type==='attributes')register(record.target);
    else for(const node of record.addedNodes)if(node instanceof Element)scan(node);
   }
   for(const el of observed)if(!el.isConnected){observer?.unobserve(el);observed.delete(el)}
  });
  scan(document.body);
  mutations.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-item-id','data-artwork-id']});
  return()=>{stopped=true;clearTimeout(timer);observer?.disconnect();mutations.disconnect();waiting.clear();cache.clear()};
 },[]);
 return null;
}
