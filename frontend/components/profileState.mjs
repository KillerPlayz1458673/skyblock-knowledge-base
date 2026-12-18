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
