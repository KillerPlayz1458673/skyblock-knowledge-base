export const STORAGE_KEY='skyblock-atlas.daily-tracker.v1';
export function dayKey(now=new Date()){
 const d=new Date(now);
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
export function nextMidnight(now=new Date()){
 const d=new Date(now);d.setHours(24,0,0,0);return d;
}
export function clampCount(value,target){
 const n=Number(value);
 return Number.isSafeInteger(n)?Math.min(target,Math.max(0,n)):0;
}
export function normalizeState(raw,now=new Date()){
 const day=dayKey(now),obj=raw&&typeof raw==='object'?raw:{};
 const hidden=Array.isArray(obj.hidden)?[...new Set(obj.hidden.filter(x=>typeof x==='string'))]:[];
 const custom=Array.isArray(obj.custom)?obj.custom.filter(t=>t&&typeof t.id==='string'&&t.id.startsWith('custom-')&&typeof t.name==='string'&&t.name.trim()&&t.name.length<=100).slice(0,100).map(t=>({id:t.id,name:t.name,group:'Personal',note:'',target:1,kind:'daily'})):[];
 const counts=obj.day===day&&obj.counts&&typeof obj.counts==='object'&&!Array.isArray(obj.counts)?Object.fromEntries(Object.entries(obj.counts).filter(([id,n])=>typeof id==='string'&&Number.isSafeInteger(n)&&n>0)):{};
 return {day,counts,hidden,custom};
}
export function dailyProgress(tasks,state){
 const active=tasks.filter(t=>!state.hidden.includes(t.id));
 return {total:active.length,completed:active.filter(t=>clampCount(state.counts[t.id],t.target)===t.target).length};
}
export function countdown(now=new Date()){
 const remaining=Math.max(0,Math.ceil((nextMidnight(now)-new Date(now))/1000));
 return [Math.floor(remaining/3600),Math.floor(remaining/60)%60,remaining%60].map(v=>String(v).padStart(2,'0')).join(':');
}
