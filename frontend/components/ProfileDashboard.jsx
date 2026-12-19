'use client';
import {useEffect,useState} from 'react';
import {PROFILE_KEY,activeProfile,skillLevel,skillProgress,observedInventory} from './profileState.mjs';
import ProfileProgress from './ProfileProgress';
import {gearProgress} from './progressionState.mjs';
const EVENT='atlas-profile-change';
const num=n=>Number.isFinite(n)?n.toLocaleString(undefined,{maximumFractionDigits:2}):'Unknown';
const label=s=>String(s||'').replaceAll('_',' ').toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
function readSession(){try{return JSON.parse(sessionStorage.getItem(PROFILE_KEY))}catch{return null}}
function storeSession(value){try{if(value)sessionStorage.setItem(PROFILE_KEY,JSON.stringify(value));else sessionStorage.removeItem(PROFILE_KEY)}catch{};window.dispatchEvent(new CustomEvent(EVENT,{detail:value}));}
export function useProfile(){
 const [snapshot,setSnapshot]=useState(null);
 useEffect(()=>{setSnapshot(readSession());const update=e=>setSnapshot(e.detail);window.addEventListener(EVENT,update);return()=>window.removeEventListener(EVENT,update)},[]);
 return {snapshot,profile:activeProfile(snapshot)};
}
async function api(path,body){
 const r=await fetch('/api/profile/'+path,{cache:'no-store',...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
 const d=await r.json();if(!r.ok)throw Error(typeof d.detail==='string'?d.detail:'Profile request failed.');return d;
}
function useSkillDefinitions(enabled=true){
 const [skills,setSkills]=useState({});
 useEffect(()=>{if(!enabled)return;const c=new AbortController();fetch('/api/game/skills',{signal:c.signal,cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{if(d)setSkills(d.skills||{})}).catch(()=>{});return()=>c.abort()},[enabled]);
 return skills;
}
function definition(skills,key){return skills[key.toUpperCase()]||skills[key]||skills['SKILL_'+key.toUpperCase()]}
function ItemLink({id,name}){return <a href={'/items/'+encodeURIComponent(id)+'/'} data-item-id={id}>{name||label(id)}</a>}
function Rows({rows}){return <table className="wikitable"><tbody>{rows.map(([k,v])=><tr key={k}><th>{k}</th><td>{v??'Unknown'}</td></tr>)}</tbody></table>}
function ItemTable({items}){
 return items.length?<ul className="inventory-grid">{items.map((i,j)=><li key={i.id+'-'+j}><a className="inventory-tile" data-item-id={i.id} href={'/items/'+encodeURIComponent(i.id)+'/'} title={i.name||label(i.id)}><span className="inventory-item-title">{i.name||label(i.id)}</span><span className="inventory-count">×{num(i.count)}</span></a></li>)}</ul>:<p className="muted">No identified items returned.</p>
}
function ProfileStat({caption,value,detail}){return <div className="atlas-stat"><span>{caption}</span><strong>{value}</strong>{detail&&<small>{detail}</small>}</div>}
export function ProfileSummary(){
 const {snapshot,profile}=useProfile();
 return <section className="profile-summary-card"><div className="profile-summary-main"><span className="profile-emblem" aria-hidden="true">{(snapshot?.player||'A').slice(0,1).toUpperCase()}</span><div>{profile?<><h2>{snapshot.player}</h2><p>{profile.name} <span className={'mode-pill mode-'+profile.mode}>{label(profile.mode)}</span></p></>:<><h2>My SkyBlock profile</h2><p>Look up your account to see personal progression and materials.</p></>}</div></div>{profile&&<div className="summary-level"><span>SkyBlock level</span><strong>{num(profile.skyblock_xp==null?null:Math.floor(profile.skyblock_xp/100))}</strong></div>}<a className="secondary-action" href="/profile/">{profile?'Open dashboard':'Look up profile'} <span aria-hidden="true">→</span></a></section>
}
function ProfileSkillCards({profile,skills,guide}){
 const keys=['mining','farming','fishing','foraging','hunting','combat','enchanting','alchemy','taming','carpentry','runecrafting','social'];
 return <div className="atlas-skills">{keys.map(k=>{const xp=profile.skills?.[k],p=skillProgress(xp,definition(skills,k));return <section className={'atlas-skill skill-'+k} key={k}><div><a href={['taming','carpentry','runecrafting','social'].includes(k)?'/game-data/skills/':guide(k)}>{label(k)}</a><strong>{p?'Lv. '+p.level:'Unknown'}</strong></div>{p?<progress value={p.percent} max="100" aria-label={label(k)+' progress to next recorded level'}/>:<div className="unknown-progress"/>}<small>{num(xp)} XP{p?.remaining!=null?' · '+num(p.remaining)+' to '+p.next:p?' · Catalog threshold reached':''}</small></section>})}</div>
}
export function GuideProfileBanner({guide,pair}){
 const {snapshot,profile}=useProfile();
 const skills=useSkillDefinitions(Boolean(profile));
 if(!profile||!['skills','systems','progression'].includes(guide.category))return null;
 const xp=profile.skills?.[guide.section],level=skillLevel(xp,definition(skills,guide.section||''));
 const equipment=gearProgress(profile).filter(p=>p.skill===guide.section&&p.highest>=0);
 const mismatch=profile.mode==='ironman'&&guide.profile==='Standard'||profile.mode==='normal'&&guide.profile==='Ironman';
 return <div className="notice"><strong>{snapshot.player} · {profile.name}</strong>{Number.isFinite(xp)&&<> · {label(guide.section)} {level===null?'XP '+num(xp):'level '+level+' ('+num(xp)+' XP)'}</>}{mismatch&&<> · This guide is for {guide.profile}.{pair&&<> <a href={pair.path}>Switch to {pair.profile}</a>.</>}</>} · <a href="/profile/">Profile dashboard</a>{equipment.length>0&&<div className="muted">{equipment.map(p=>p.name+': '+p.tiers[p.highest].name+' observed').join(' · ')} · <a href={'/profile/?tab=Gear&skill='+encodeURIComponent(guide.section)}>Review gear targets</a></div>}</div>
}
export function ProfileInventoryControl({enabled,onChange}){
 const {profile,snapshot}=useProfile();
 if(!profile)return <p className="muted"><a href="/profile/">Connect a profile</a> to use observed owned materials.</p>;
 const available=profile.inventory?.compartments?.main?.status==='observed'||profile.inventory?.compartments?.main?.status==='partial'||profile.inventory?.sacks_status==='observed';
 return <div className="notice"><label><input type="checkbox" checked={enabled&&available} disabled={!available} onChange={e=>onChange(e.target.checked)}/> Use observed materials from {profile.name}</label><p className="muted">Main inventory and sacks only; manual entries take precedence. Missing items may be in other storage or hidden by API settings. Snapshot: {new Date(snapshot.fetched_at).toLocaleString()}.</p></div>
}
export default function ProfileDashboard({all=[]}){
 const {snapshot,profile}=useProfile();
 const [player,setPlayer]=useState(''),[status,setStatus]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[museum,setMuseum]=useState(null),[museumBusy,setMuseumBusy]=useState(false),[museumError,setMuseumError]=useState('');
 const skills=useSkillDefinitions();
 useEffect(()=>{api('status').then(setStatus).catch(e=>setError(e.message))},[]);
 async function lookup(e){e.preventDefault();setBusy(true);setError('');setMuseum(null);setMuseumError('');try{const result=await api('lookup',{player:player.trim()||snapshot?.player});const activeId=result.profiles.find(p=>p.id===snapshot?.activeId)?.id||result.profiles.find(p=>p.selected)?.id||result.profiles[0]?.id;storeSession({...result,activeId});if(!activeId)setError('No SkyBlock profiles returned.')}catch(e){setError(e.message)}finally{setBusy(false)}}
 async function loadMuseum(){setMuseumBusy(true);setMuseumError('');try{const data=await api('museum',{uuid:snapshot.uuid,profile_id:profile.id});setMuseum(data)}catch(e){setMuseumError(e.message)}finally{setMuseumBusy(false)}}
 const skillGuide=key=>all.find(g=>g.category==='skills'&&g.section===key&&g.profile===(profile.mode==='ironman'?'Ironman':'Standard')&&!g.source.includes('/activities/')&&!g.source.includes('/slayers/')&&!g.source.includes('/dungeons/'))?.path||'/skills/'+key+'/';
 return <><div className="section-heading profile-page-heading"><h1>My SkyBlock profile</h1></div><p className="muted">Read-only Minecraft Java account lookup. No Microsoft sign-in required.</p>
 {status&&!status.configured&&<div className="notice">Profile lookups are disabled until your administrator configures a Hypixel API key on the server. Manual tools remain available.</div>}
 <form className="search-form" onSubmit={lookup}><input aria-label="Minecraft username or UUID" placeholder={snapshot?.player||'Minecraft username or UUID'} value={player} onChange={e=>setPlayer(e.target.value)} maxLength={36}/><button disabled={busy||status?.configured!==true||!(player.trim()||snapshot?.player)}>{busy?'Looking up…':'Look up / refresh'}</button></form>
 {error&&<p role="alert" className="notice">{error}{profile?' Previous snapshot retained.':''}</p>}
 {snapshot&&<><p className="muted">Snapshot: {new Date(snapshot.fetched_at).toLocaleString()} · Requests cached for {status?.cache_seconds/60||60} minutes. No automatic polling. <button disabled={busy||museumBusy} onClick={()=>{storeSession(null);setPlayer('');setMuseum(null);setError('');setMuseumError('')}}>Clear session</button></p>{profile&&<>
 <section className="profile-hero">
 <div className="profile-identity"><span className="profile-emblem" aria-hidden="true">{snapshot.player.slice(0,1).toUpperCase()}</span><div><h2>{snapshot.player}</h2><div className="profile-identity-meta"><span className={'mode-pill mode-'+profile.mode}>{label(profile.mode)}</span>{profile.selected&&<span className="active-profile"><i/> Selected in game</span>}</div></div></div>
 <label className="profile-select">Profile <select disabled={busy||museumBusy} value={profile.id} onChange={e=>{storeSession({...snapshot,activeId:e.target.value});setMuseum(null);setMuseumError('')}}>{snapshot.profiles.map(p=><option key={p.id} value={p.id}>{p.name} ({label(p.mode)}){p.selected?' · Selected in game':''}</option>)}</select></label>
 <div className="atlas-stat-grid"><ProfileStat caption="SkyBlock level" value={num(profile.skyblock_xp==null?null:Math.floor(profile.skyblock_xp/100))} detail={Number.isFinite(profile.skyblock_xp)?num(profile.skyblock_xp)+' XP':null}/><ProfileStat caption="Purse" value={num(profile.purse)} detail="Coins"/><ProfileStat caption="Highest recorded Magical Power" value={num(profile.highest_magical_power)} detail={profile.selected_power?'Power: '+label(profile.selected_power):null}/><ProfileStat caption="Unique minion tiers" value={num(profile.unique_minion_tiers)} /></div>
 </section>
 <h2 className="atlas-section-title">Skills</h2><ProfileSkillCards profile={profile} skills={skills} guide={skillGuide}/><p className="muted">Levels and progress use public XP thresholds; individual caps or unlock requirements may differ. <a href="/game-data/skills/">XP calculator</a>.</p>
 <ProfileProgress key={profile.id+'-'+snapshot.fetched_at} profile={profile} snapshot={snapshot} skills={skills} skillLevel={skillLevel} guideFor={skillGuide}/>
 <h2>Combat and mining</h2><Rows rows={[['Catacombs XP',num(profile.catacombs.xp)],...Object.entries(profile.catacombs.completions).map(([k,v])=>[k==='total'?'Recorded total completions':k==='0'?'Entrance completions':'Floor '+k+' completions',num(v)]),...Object.entries(profile.catacombs.classes).map(([k,v])=>[label(k)+' class XP',num(v)]),...['zombie','spider','wolf','enderman','blaze','vampire'].map(k=>[label(k)+' Slayer XP',num(profile.slayers[k]?.xp)]),['Heart of the Mountain XP',num(profile.mining.hotm_xp)],['Total Mithril Powder',num(profile.mining.powder_mithril_total)],['Total Gemstone Powder',num(profile.mining.powder_gemstone_total)],['Total Glacite Powder',num(profile.mining.powder_glacite_total)]]}/><p><a href="/skills/combat/slayers/">Slayer guides</a> · <a href="/skills/combat/dungeons/">Catacombs guides</a> · <a href="/skills/mining/">Mining guides</a></p>
 <h2>Gear and inventory</h2><div className="equipped-grid">{['armor','equipment'].map(k=><section key={k} className="equipped-panel"><h3>{label(k)} <small className="muted">{label(profile.inventory?.compartments?.[k]?.status||'unavailable')}</small></h3><ItemTable items={profile.inventory?.compartments?.[k]?.items||[]}/></section>)}</div><p>API data may be disabled or incomplete. No item absence is proof you do not own it. Backpack, wardrobe and vault records are decoded when supplied; nested containers may be missing. Crafting stock remains main inventory and sacks only.</p>{Object.entries(profile.inventory.compartments).filter(([k])=>!['armor','equipment'].includes(k)).map(([k,v])=><details key={k} className="related"><summary>{label(k)} · {label(v.status)} ({v.items.length} identified stacks{v.unresolved?', '+v.unresolved+' unresolved':''})</summary><ItemTable items={v.items}/></details>)}
 <details className="related"><summary>Main inventory + sacks · sacks {profile.inventory.sacks_status}</summary><ItemTable items={Array.from(observedInventory(profile),([id,count])=>({id,count}))}/></details><p><a href="/planner/">Use observed materials in upgrade planner</a></p>
 <h2>Pets</h2>{profile.pets===null?<p>Pet data unavailable.</p>:profile.pets.length?<div className="pet-grid">{profile.pets.map((p,i)=><section key={p.type+'-'+i} className={'pet-card rarity-'+String(p.tier||'').toLowerCase()}><span className="pet-symbol" aria-hidden="true">◆</span><div><strong>{label(p.type)}</strong><small>{label(p.tier)} · {num(p.xp)} XP</small></div>{p.active&&<span className="mode-pill">Active</span>}</section>)}</div>:<p>No pets returned.</p>}
 <details className="related"><summary>Collections</summary>{profile.collections===null?<p>Collection data unavailable.</p>:<Rows rows={Object.entries(profile.collections).map(([k,v])=>[label(k),num(v)])}/>}</details>
 <h2>Museum</h2><button disabled={museumBusy||busy} onClick={loadMuseum}>{museumBusy?'Loading…':'Load museum donations'}</button>{museumError&&<p role="alert">{museumError}</p>}{museum&&<>{museum.status==='observed'?<><Rows rows={[['Recorded donation item IDs',num(museum.donations.length)],['Appraised value',num(museum.value)],['Special donations',num(museum.special_count)],['Borrowed items',num(museum.borrowed_count)]]}/><ul>{museum.donations.map(id=><li key={id}><ItemLink id={id}/></li>)}</ul></>:<p>Museum data unavailable.</p>}</>}
 </>}</>}
 <p className="muted">The selected snapshot is stored in this browser tab for the session. The server keeps a short-lived memory cache, not a player database. Daily tracker and manual planner storage are unchanged.</p></>
}
