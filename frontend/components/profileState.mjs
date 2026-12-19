export const PROFILE_KEY='atlas-profile-session-v1';
export function activeProfile(snapshot){
 return snapshot?.profiles?.find(p=>p.id===snapshot.activeId)||null;
}
export function skillLevel(xp,definition){
 if(!Number.isFinite(xp)||!Array.isArray(definition?.levels)||!definition.levels.length)return null;
 return definition.levels.reduce((level,row)=>Number.isFinite(row.level)&&Number.isFinite(row.totalExpRequired)&&row.totalExpRequired<=xp?Math.max(level,row.level):level,0);
}
export function observedInventory(profile,manual=new Map()){
 const counts=new Map(Object.entries(profile?.inventory?.counts||{}).filter(([,n])=>Number.isSafeInteger(n)&&n>0));
 for(const [id,n] of manual)counts.set(id,n);
 return counts;
}

export function skillProgress(xp,definition){
 if(!Number.isFinite(xp)||xp<0||!Array.isArray(definition?.levels))return null;
 const levels=definition.levels.filter(l=>Number.isSafeInteger(l.level)&&Number.isFinite(l.totalExpRequired)&&l.totalExpRequired>=0).sort((a,b)=>a.totalExpRequired-b.totalExpRequired);
 if(!levels.length)return null;
 const current=levels.filter(l=>l.totalExpRequired<=xp).at(-1),next=levels.find(l=>l.totalExpRequired>xp);
 if(!next)return {level:current?.level??0,percent:100,remaining:null,next:null};
 const start=current?.totalExpRequired??0;
 return {level:current?.level??0,percent:Math.max(0,Math.min(100,(xp-start)/(next.totalExpRequired-start)*100)),remaining:next.totalExpRequired-xp,next:next.level};
}
