'use client';
import {useEffect,useRef,useState} from 'react';
import {DAILY_TASKS,CATALOG_REVIEWED} from './dailyTasks.mjs';
import {STORAGE_KEY,dayKey,normalizeState,clampCount,dailyProgress,countdown} from './dailyTrackerState.mjs';

function readSaved(fallback,now){
 try{const raw=localStorage.getItem(STORAGE_KEY);return normalizeState(raw?JSON.parse(raw):fallback,now)}
 catch{return normalizeState(fallback,now)}
}
function TaskRow({task,state,update,editing,onHide,onRemove}){
 const count=clampCount(state.counts[task.id],task.target),done=count===task.target;
 return <li className={'daily-task'+(done?' daily-done':'')}>
  <label className="daily-task-label"><input type="checkbox" checked={done} onChange={e=>update(task,e.target.checked?task.target:0)}/><span className="daily-task-copy"><span className="daily-task-name">{task.name}</span>{task.note&&<small>{task.note}</small>}</span></label>
  {task.target>1&&<div className="daily-counter"><input type="number" min="0" max={task.target} step="1" aria-label={task.name+' progress'} value={count} onChange={e=>update(task,e.target.value)}/><span>/ {task.target.toLocaleString()}</span></div>}
  <div className="daily-task-actions">{task.source&&<a href={task.source} target="_blank" rel="noreferrer" title={'Wiki source: '+task.name}>Wiki</a>}{editing&&(task.id.startsWith('custom-')?<button type="button" onClick={()=>onRemove(task.id)}>Remove</button>:<button type="button" onClick={()=>onHide(task.id)}>Hide</button>)}</div>
 </li>;
}
function TaskGroup({group,kind,active,state,filter,update,editing,onHide,onRemove}){
 const entries=active.filter(t=>t.group===group&&t.kind===kind);
 const isDone=t=>clampCount(state.counts[t.id],t.target)===t.target;
 const shown=entries.filter(t=>filter==='all'||(filter==='done'?isDone(t):!isDone(t)));
 const done=entries.filter(isDone).length;
 if(!shown.length)return null;
 return <details className="daily-group" open={group!=='Maintenance'}><summary><span>{group}</span><span className="daily-group-count">{done}/{entries.length}</span></summary><ul>{shown.map(t=><TaskRow key={t.id} task={t} state={state} update={update} editing={editing} onHide={onHide} onRemove={onRemove}/>)}</ul></details>;
}
export default function DailyTracker(){
 const [state,setState]=useState(null),[clock,setClock]=useState(null),[editing,setEditing]=useState(false),[filter,setFilter]=useState('all'),[name,setName]=useState(''),[saveError,setSaveError]=useState(false);
 const current=useRef(null);
 function apply(s){current.current=s;setState(s)}
 function save(s){apply(s);try{localStorage.setItem(STORAGE_KEY,JSON.stringify(s));setSaveError(false)}catch{setSaveError(true)}}
 function mutate(transform){const now=new Date(),fresh=readSaved(current.current,now);save(normalizeState(transform(fresh),now))}
 useEffect(()=>{
  function refresh(){
   const now=new Date();setClock(now);
   if(!current.current){const saved=readSaved(null,now);save(saved)}
   else if(current.current.day!==dayKey(now)){const saved=readSaved(current.current,now);save(saved)}
  }
  function storage(e){if(e.key===STORAGE_KEY||e.key===null){const now=new Date();apply(readSaved(null,now));setClock(now)}}
  refresh();const timer=setInterval(refresh,1000);
  window.addEventListener('storage',storage);window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);
  return()=>{clearInterval(timer);window.removeEventListener('storage',storage);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh)}
 },[]);
 if(!state)return <section className="daily-tracker"><h2>Daily tracker</h2><p>Loading checklist…</p></section>;
 const tasks=[...DAILY_TASKS,...state.custom],active=tasks.filter(t=>!state.hidden.includes(t.id));
 const progress=dailyProgress(tasks,state),percent=progress.total?Math.round(progress.completed/progress.total*100):0;
 const groups=[...new Set(active.map(t=>t.group))];
 function update(task,value){mutate(s=>({...s,counts:{...s.counts,[task.id]:clampCount(value,task.target)}}))}
 function hide(id){mutate(s=>({...s,hidden:[...new Set([...s.hidden,id])]}))}
 function restore(id){mutate(s=>({...s,hidden:s.hidden.filter(x=>x!==id)}))}
 function remove(id){mutate(s=>({...s,custom:s.custom.filter(t=>t.id!==id),hidden:s.hidden.filter(x=>x!==id),counts:Object.fromEntries(Object.entries(s.counts).filter(([k])=>k!==id))}))}
 function add(e){e.preventDefault();const label=name.trim();if(!label||state.custom.length>=100)return;const id='custom-'+(globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2));mutate(s=>({...s,custom:[...s.custom,{id,name:label}]}));setName('')}
 function visible(t){const done=clampCount(state.counts[t.id],t.target)===t.target;return filter==='all'||(filter==='done'?done:!done)}
 const dailyGroups=groups.filter(g=>active.some(t=>t.group===g&&t.kind==='daily'&&visible(t)));
 const routineGroups=groups.filter(g=>active.some(t=>t.group===g&&t.kind==='routine'&&visible(t)));
 return <section id="daily-tracker" className="daily-tracker" aria-label="Daily tracker">
  <div className="daily-header"><div><h2>Daily tracker</h2><p className="muted">Resets at local midnight · {state.day}</p></div><div className="daily-reset"><span>Next reset</span><strong>{clock?countdown(clock):'--:--:--'}</strong></div></div>
  <div className="daily-progress"><progress max={100} value={percent} aria-label="Daily completion"/><span>{progress.completed} / {progress.total} complete</span></div>
  <div className="daily-toolbar"><div className="daily-filters" aria-label="Filter tasks">{[['all','All'],['remaining','Remaining'],['done','Completed']].map(([value,label])=><button type="button" key={value} aria-pressed={filter===value} onClick={()=>setFilter(value)}>{label}</button>)}</div><button type="button" aria-expanded={editing} onClick={()=>setEditing(v=>!v)}>{editing?'Finish editing':'Customize'}</button></div>
  {editing&&<div className="daily-customize"><p>Hide tasks you have not unlocked or do not need. Hidden tasks are excluded from progress.</p><form onSubmit={add}><label className="sr-only" htmlFor="daily-custom-task">New daily task</label><input id="daily-custom-task" value={name} onChange={e=>setName(e.target.value)} maxLength={100} placeholder="Add your own task"/><button disabled={!name.trim()||state.custom.length>=100}>Add</button></form>{state.hidden.length>0&&<div className="daily-hidden"><strong>Hidden tasks</strong>{tasks.filter(t=>state.hidden.includes(t.id)).map(t=><button type="button" key={t.id} onClick={()=>restore(t.id)}>+ {t.name}</button>)}</div>}</div>}
  {dailyGroups.length>0&&<div className="daily-grid">{dailyGroups.map(g=><TaskGroup key={g} group={g} kind="daily" active={active} state={state} filter={filter} update={update} editing={editing} onHide={hide} onRemove={remove}/>)}</div>}
  {routineGroups.length>0&&<details className="daily-routine" open><summary>Cooldowns and regular check-ins <span>({active.filter(t=>t.kind==='routine'&&clampCount(state.counts[t.id],t.target)===t.target).length}/{active.filter(t=>t.kind==='routine').length})</span></summary><p className="muted">Checklist only. These activities have their own game timers, or are optional maintenance.</p><div className="daily-grid">{routineGroups.map(g=><TaskGroup key={g} group={g} kind="routine" active={active} state={state} filter={filter} update={update} editing={editing} onHide={hide} onRemove={remove}/>)}</div></details>}
  {!dailyGroups.length&&!routineGroups.length&&<p className="daily-empty">{filter==='remaining'?'All visible tasks are complete.':filter==='done'?'No completed tasks yet.':'No enabled tasks. Use Customize to restore or add tasks.'}</p>}
  <p className="muted daily-footnote">{saveError?'Browser storage is unavailable; checks may be lost on reload. ':'Saved in this browser. '}Game reset times may differ from your local midnight. <a href="/systems/daily-weekly/">Daily activity guide</a> · <a href="https://hypixelskyblock.minecraft.wiki/w/Tutorial:Periodic_Tasks" target="_blank" rel="noreferrer">Sources</a> · Reviewed {CATALOG_REVIEWED}</p>
 </section>;
}
