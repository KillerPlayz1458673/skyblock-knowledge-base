// Pure collection-browser math. Amounts represent observed lifetime collection,
// not inventory and not necessarily the total for every co-op member.
export function collectionStatus(collection, amounts){
 const raw=amounts && Object.hasOwn(amounts,collection.id)?amounts[collection.id]:null;
 const amount=Number.isSafeInteger(raw)&&raw>=0?raw:null;
 const tiers=collection.tiers||[];
 if(!collection.thresholds_complete||!tiers.length)return {amount,status:'review',level:null,next:null,remaining:null,percent:null};
 if(amount===null)return {amount,status:'unknown',level:null,next:null,remaining:null,percent:null};
 const level=tiers.filter(t=>t.amountRequired<=amount).at(-1)?.tier??0;
 const next=tiers.find(t=>t.amountRequired>amount)??null;
 const goal=tiers.at(-1).amountRequired;
 return {amount,level,next,remaining:next?next.amountRequired-amount:0,percent:Math.min(100,amount/goal*100),status:next?'remaining':'complete'};
}
export function collectionRows(groups,amounts,{query='',category='',status='all'}={}){
 const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return groups.flatMap(group=>group.collections.map(c=>({...c,category:group.id,categoryName:group.name,progress:collectionStatus(c,amounts)})))
 .filter(c=>{
  const text=[c.name,c.id,c.categoryName,...c.tiers.flatMap(t=>t.unlocks.map(u=>u.label))].join(' ').toLowerCase();
  return (!category||c.category===category)&&(status==='all'||c.progress.status===status)&&terms.every(t=>text.includes(t));
 });
}
export const collectionPath=id=>'/game-data/collections/'+encodeURIComponent(id)+'/';
