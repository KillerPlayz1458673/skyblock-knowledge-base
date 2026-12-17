import test from 'node:test';
import assert from 'node:assert/strict';
import {loadTargetGraph,calculateTargetMaterials,DIRECT} from '../frontend/components/materialMath.mjs';
import {addTarget,emptyPlanner,readPlanner,setTargetQuantity,setOwnedQuantity,MAX_TARGETS} from '../frontend/components/plannerState.mjs';

const input=(id,quantity)=>({id,name:id,quantity,known:true});
const recipe=(output_quantity,ingredients,type='crafting',duration_seconds)=>({output_quantity,ingredients,type,duration_seconds});
const item=(id,recipes=[],price)=>({item:{id,name:id},supplement:{recipes},bazaar:price==null?null:{quote:{buyPrice:price}}});
const data=new Map([
 ['drill',item('drill',[recipe(1,[input('plate',2)],'forge',120)])],
 ['armor',item('armor',[recipe(1,[input('plate',1)])])],
 ['plate',item('plate',[recipe(4,[input('ore',8)],'forge',60)],25)],
 ['ore',item('ore',[],5)],
]);
const graph=(ids,choices=new Map(),calls=[])=>loadTargetGraph(ids.map(id=>({id,name:id})),async id=>{calls.push(id);return data.get(id)},choices);
const get=(rows,id)=>rows.find(r=>r.id===id);

test('multiple targets share one rounded batch and one inventory allocation',async()=>{
 const calls=[],g=await graph(['drill','armor'],new Map(),calls);
 const p=calculateTargetMaterials(g,new Map([['drill',1],['armor',1]]),new Map([['plate',1],['ore',3]]));
 assert.equal(get(p.steps,'plate').needed,3);
 assert.equal(get(p.steps,'plate').owned,1);
 assert.equal(get(p.steps,'plate').batches,1);
 assert.equal(get(p.steps,'plate').surplus,2);
 assert.equal(get(p.materials,'ore').remaining,5);
 assert.equal(p.subtotal,25);
 assert.equal(p.forgeSeconds,180);
 assert.equal(calls.filter(id=>id==='plate').length,1);
});
test('an upgrade that is also an ingredient reserves its own requested quantity',async()=>{
 for(const ids of [['plate','drill'],['drill','plate']]){
  const g=await graph(ids);
  const p=calculateTargetMaterials(g,new Map(ids.map(id=>[id,id==='plate'?3:1])),new Map([['plate',1]]));
  assert.equal(get(p.steps,'plate').needed,5);
  assert.equal(get(p.steps,'plate').owned,1);
  assert.equal(get(p.steps,'plate').batches,1);
  assert.equal(get(p.materials,'ore').needed,8);
 }
});
test('owning a finished target still allocates shared inventory only once',async()=>{
 const g=await graph(['armor','drill']);
 const p=calculateTargetMaterials(g,new Map([['armor',1],['drill',1]]),new Map([['armor',1],['plate',2]]));
 assert.equal(get(p.steps,'armor').batches,0);
 assert.equal(get(p.steps,'plate').batches,0);
 assert.equal(p.materials.length,0);
 assert.equal(p.forgeSeconds,120);
});
test('direct target and shared ingredient route are possible',async()=>{
 const g=await graph(['drill','armor'],new Map([['drill',DIRECT],['plate',DIRECT]]));
 const p=calculateTargetMaterials(g,new Map([['drill',1],['armor',2]]));
 assert.equal(get(p.materials,'drill').remaining,1);
 assert.equal(get(p.materials,'plate').remaining,2);
 assert.equal(p.subtotal,50);
 assert.equal(p.unpriced,1);
});
test('missing target remains visible rather than dropping demand',async()=>{
 const g=await graph(['drill','missing']);
 const p=calculateTargetMaterials(g,new Map([['drill',1],['missing',3]]));
 assert.equal(get(p.materials,'missing').remaining,3);
 assert.equal(p.unresolved,1);
});
test('browser state round-trips and duplicate additions do not inflate targets',()=>{
 let s=addTarget(emptyPlanner(),'drill','Drill');
 s=setTargetQuantity(s,'drill',3);
 s=addTarget(s,'drill','Drill');
 s=setOwnedQuantity(s,'ore',12);
 s={...s,choices:[['plate',DIRECT]]};
 assert.deepEqual(readPlanner(JSON.stringify(s)),s);
 assert.equal(s.targets[0].quantity,3);
 assert.equal(s.targets.length,1);
 assert.equal(setOwnedQuantity(s,'ore',0).inventory.length,0);
});
test('local data validation rejects invalid quantities and limits target count',()=>{
 const malformed=readPlanner(JSON.stringify({targets:[{id:'x',quantity:0},{id:'y',quantity:2,name:'Y'},{id:'z',quantity:10001}],inventory:[['ore',-3],['plate',4]],choices:[['plate',DIRECT],['ore',-1]]}));
 assert.deepEqual(malformed.targets,[{id:'y',quantity:2,name:'Y'}]);
 assert.deepEqual(malformed.inventory,[['plate',4]]);
 assert.deepEqual(malformed.choices,[['plate',DIRECT]]);
 assert.deepEqual(readPlanner('{broken'),emptyPlanner());
 let s=emptyPlanner();for(let i=0;i<MAX_TARGETS+5;i++)s=addTarget(s,'item'+i,'Item '+i);
 assert.equal(s.targets.length,MAX_TARGETS);
});
