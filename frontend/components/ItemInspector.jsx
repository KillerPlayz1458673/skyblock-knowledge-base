'use client';
import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';

const label=s=>String(s??'').replaceAll('_',' ').toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
const number=n=>typeof n==='number'&&Number.isFinite(n)?n.toLocaleString(undefined,{maximumFractionDigits:2}):String(n??'');
const colors={'0':'#000000','1':'#0000aa','2':'#00aa00','3':'#00aaaa','4':'#aa0000','5':'#aa00aa','6':'#ffaa00','7':'#aaaaaa','8':'#555555','9':'#5555ff','a':'#55ff55','b':'#55ffff','c':'#ff5555','d':'#ff55ff','e':'#ffff55','f':'#ffffff'};
export function LoreLine({text}){
 const parts=String(text).split(/(§[0-9a-fk-or])/gi);let color='#aaaaaa',bold=false,italic=false,underline=false,strike=false;
 return <div>{parts.map((part,index)=>{
 if(/^§[0-9a-fk-or]$/i.test(part)){const c=part[1].toLowerCase();if(colors[c]||c==='r'){color=colors[c]||'#aaaaaa';bold=italic=underline=strike=false}else if(c==='l')bold=true;else if(c==='o')italic=true;else if(c==='n')underline=true;else if(c==='m')strike=true;return null}
 return <span key={index} style={{color,fontWeight:bold?'bold':'normal',fontStyle:italic?'italic':'normal',textDecoration:[underline?'underline':'',strike?'line-through':''].filter(Boolean).join(' ')}}>{part}</span>
 })}</div>;
}
const rarityColor={COMMON:'#ffffff',UNCOMMON:'#55ff55',RARE:'#5555ff',EPIC:'#aa00aa',LEGENDARY:'#ffaa00',MYTHIC:'#ff55ff',DIVINE:'#55ffff',SPECIAL:'#ff5555',VERY_SPECIAL:'#ff5555',SUPREME:'#aa0000'};
function Inspector({data,id,error}){
 const i=data?.item,b=data?.bazaar;
 if(error)return <div className="inspect-note">Item data unavailable.</div>;
 if(!i)return <div className="inspect-note">Loading item…</div>;
 const officialLore=Array.isArray(i.lore)?i.lore.filter(x=>typeof x==='string'):typeof i.lore==='string'?i.lore.split('\n'):[];
 const lore=officialLore.length?officialLore:(data.supplement?.lore||[]);
 const stats=Object.entries(i.stats||{}).filter(([,v])=>typeof v==='number'||typeof v==='string');
 return <>
 <div className="inspect-name artwork-tooltip" data-artwork-id={i.id||id} style={{color:rarityColor[i.tier]||'#ffffff'}}>{String(i.name||id).replace(/§[0-9a-fk-or]/gi,'')}</div>
 {lore.length?<div className="inspect-lore">{lore.map((line,j)=><LoreLine key={j} text={line}/>)}</div>:null}
 {(!officialLore.length)&&<>
 {stats.length>0&&<div className="inspect-block">{stats.map(([k,v])=><div key={k}>{label(k)}: <span className="inspect-stat">{typeof v==='number'&&v>0?'+':''}{number(v)}</span></div>)}</div>}
 {typeof i.description==='string'&&<div className="inspect-block">{i.description.split('\n').map((line,j)=><LoreLine key={j} text={line}/>)}</div>}
 </>}
 {Array.isArray(i.requirements)&&i.requirements.length>0&&<div className="inspect-requirements">{i.requirements.map((r,j)=><div key={j}>{typeof r==='object'&&r!==null?Object.entries(r).map(([k,v])=>label(k)+': '+(typeof v==='object'?JSON.stringify(v):String(v))).join(' · '):String(r)}</div>)}</div>}
 <div className="inspect-rarity" style={{color:rarityColor[i.tier]||'#aaaaaa'}}>{[i.tier,i.category].filter(Boolean).map(s=>s.replaceAll('_',' ')).join(' ')}</div>
 {b?.quote&&<div className="inspect-market"><div>Bazaar buyPrice: <span>{number(b.quote.buyPrice)}</span></div><div>Bazaar sellPrice: <span>{number(b.quote.sellPrice)}</span></div><small>{b.fetched_at?new Date(b.fetched_at).toLocaleString():''}</small></div>}
 <div className="inspect-note">{data.source==='neu'?'Community-only NEU record':officialLore.length?'Hypixel API':lore.length?'Official item · NEU lore snapshot':'Base item · Hypixel API'}</div>
 </>;
}
export default function ItemInspector(){
 const [active,setActive]=useState(null),[data,setData]=useState(null),[error,setError]=useState(false);
 const box=useRef(null),cache=useRef(new Map()),current=useRef(null),timer=useRef(null),request=useRef(null);
 useEffect(()=>{
  const find=e=>{const a=e.target instanceof Element?e.target.closest('a[data-item-id]'):null;return a?.dataset.itemId?a:null};
  function close(){clearTimeout(timer.current);request.current?.abort();current.current=null;setActive(null)}
  function show(a,x,y){
   close();const id=a.dataset.itemId;
   current.current=a;setData(null);setError(false);
   timer.current=setTimeout(()=>{
    if(current.current!==a)return;
    setActive({id,x,y});const hit=cache.current.get(id);
    if(hit&&Date.now()-hit.at<60000){setData(hit.data);return}
    const c=new AbortController();request.current=c;
    fetch('/api/game/items/'+encodeURIComponent(id),{signal:c.signal,cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Unavailable');return r.json()}).then(d=>{
     if(c.signal.aborted||current.current!==a)return;
     if(cache.current.size>=100)cache.current.delete(cache.current.keys().next().value);
     cache.current.set(id,{at:Date.now(),data:d});setData(d)
    }).catch(e=>{if(e.name!=='AbortError'&&current.current===a)setError(true)})
   },160);
  }
  function over(e){const a=find(e);if(a&&a!==current.current&&e.pointerType!=='touch')show(a,e.clientX,e.clientY)}
  function out(e){const a=find(e);if(a===current.current&&a&&!a.contains(e.relatedTarget))close()}
  function focus(e){const a=find(e);if(a&&a!==current.current){const r=a.getBoundingClientRect();show(a,r.right,r.bottom)}}
  function blur(e){if(find(e)===current.current)close()}
  function key(e){if(e.key==='Escape')close()}
  document.addEventListener('pointerover',over);document.addEventListener('pointerout',out);document.addEventListener('focusin',focus);document.addEventListener('focusout',blur);document.addEventListener('keydown',key);window.addEventListener('scroll',close,true);window.addEventListener('resize',close);
  return()=>{clearTimeout(timer.current);request.current?.abort();document.removeEventListener('pointerover',over);document.removeEventListener('pointerout',out);document.removeEventListener('focusin',focus);document.removeEventListener('focusout',blur);document.removeEventListener('keydown',key);window.removeEventListener('scroll',close,true);window.removeEventListener('resize',close)}
 },[]);
 useEffect(()=>{
  if(!active||!box.current)return;
  const el=box.current;
  function position(){const rect=el.getBoundingClientRect();
  const x=active.x+16+rect.width<=window.innerWidth-8?active.x+16:active.x-rect.width-12;
  const y=active.y+16+rect.height<=window.innerHeight-8?active.y+16:active.y-rect.height-12;
  el.style.left=Math.max(8,Math.min(x,window.innerWidth-rect.width-8))+'px';el.style.top=Math.max(8,Math.min(y,window.innerHeight-rect.height-8))+'px';}
  position();
  if(typeof ResizeObserver==='undefined')return;
  const resize=new ResizeObserver(position);resize.observe(el);return()=>resize.disconnect();
 },[active,data,error]);
 return active?createPortal(<div ref={box} className="item-inspector" role="tooltip"><Inspector data={data} id={active.id} error={error}/></div>,document.body):null;
}

