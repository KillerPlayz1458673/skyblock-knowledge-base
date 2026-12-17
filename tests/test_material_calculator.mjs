import test from 'node:test';
import assert from 'node:assert/strict';
import {loadMaterialGraph,calculateMaterials,DIRECT} from '../frontend/components/materialMath.mjs';

const input=(id,quantity,known=true)=>({id,name:id,quantity,known});
const recipe=(output,ingredients,type='crafting',duration_seconds)=>({type,output_quantity:output,ingredients,duration_seconds});
const item=(id,recipes=[],price)=>({item:{id,name:id},supplement:{recipes},bazaar:price==null?null:{quote:{buyPrice:price}}});
const root=item('drill',[recipe(1,[input('motor',1),input('plate',1)])]);
const catalog=new Map([
 ['motor',item('motor',[recipe(1,[input('alloy',2)],'forge',60)])],
 ['plate',item('plate',[recipe(1,[input('alloy',2)],'forge',120)])],
 ['alloy',item('alloy',[recipe(4,[input('ore',10)])],50)],
 ['ore',item('ore',[],2)]
]);
const load=(choices=new Map(),options={})=>loadMaterialGraph(root,async id=>catalog.get(id),choices,options);
const byId=(rows,id)=>rows.find(r=>r.id===id);

test('combines both paths before rounding shared batches and sums forge slot time',async()=>{
 const plan=calculateMaterials(await load(),1);
 assert.equal(byId(plan.steps,'alloy').batches,1);
 assert.equal(byId(plan.steps,'alloy').needed,4);
 assert.equal(byId(plan.materials,'ore').remaining,10);
 assert.equal(plan.subtotal,20);
 assert.equal(plan.forgeSeconds,180);
 assert.equal(plan.unpriced,0);
});
test('inventory allocation is once per ID and reduces downstream needs',async()=>{
 const plan=calculateMaterials(await load(),2,new Map([['motor',1],['alloy',3],['ore',4]]));
 assert.equal(byId(plan.steps,'motor').batches,1);
 assert.equal(byId(plan.steps,'alloy').needed,6);
 assert.equal(byId(plan.steps,'alloy').owned,3);
 assert.equal(byId(plan.steps,'alloy').surplus,1);
 assert.equal(byId(plan.materials,'ore').remaining,6);
 assert.equal(plan.subtotal,12);
});
test('direct route stops expansion and quotes remaining intermediate',async()=>{
 const plan=calculateMaterials(await load(new Map([['alloy',DIRECT]])),1);
 assert.equal(plan.materials.length,1);
 assert.equal(byId(plan.materials,'alloy').remaining,4);
 assert.equal(plan.subtotal,200);
});
test('alternative recipe chosen explicitly',async()=>{
 const r=item('A',[recipe(1,[input('B',5)]),recipe(1,[input('C',3)])]);
 const g=await loadMaterialGraph(r,async id=>item(id),new Map([['A',1]]));
 assert.deepEqual(calculateMaterials(g,1).materials.map(x=>[x.id,x.needed]),[['C',3]]);
});
test('cycles stop a whole branch and expose the unresolved input',async()=>{
 const r=item('A',[recipe(1,[input('B',1)])]);
 const g=await loadMaterialGraph(r,async id=>item(id,[recipe(1,[input('A',1),input('other',99)])]));
 const p=calculateMaterials(g,1);
 assert.equal(p.unresolved,1);
 assert.equal(p.materials.length,1);
 assert.equal(p.materials[0].id,'B');
 assert.match(p.materials[0].reason,/Circular/);
});
test('unknown output, missing record and limits stay unresolved',async()=>{
 const r=item('A',[recipe(1,[input('B',2),input('C',3),input('D',4,false)])]);
 const g=await loadMaterialGraph(r,async id=>id==='B'?item(id,[recipe(null,[input('Z',9)])]):null);
 const p=calculateMaterials(g,1);
 assert.equal(p.unresolved,3);
 assert.equal(p.unpriced,3);
 assert.deepEqual(p.materials.map(x=>x.id).sort(),['B','C','D']);
 const limited=calculateMaterials(await load(new Map(),{maxNodes:1}),1);
 assert.equal(limited.unresolved,2);
});
test('unknown forge duration and no price do not become zero estimates',async()=>{
 const g=await loadMaterialGraph(item('A',[recipe(1,[input('B',4)],'forge')]),async id=>item(id));
 const p=calculateMaterials(g,1);
 assert.equal(p.unknownForge,1);
 assert.equal(p.unpriced,1);
 assert.equal(p.materials[0].cost,null);
});
test('fetches a shared ingredient only once',async()=>{
 const calls=[];
 const g=await loadMaterialGraph(root,async id=>{calls.push(id);return catalog.get(id)});
 assert.equal(calls.filter(id=>id==='alloy').length,1);
 assert.equal(g.nodes.size,5);
});
test('sufficient finished items need no downstream materials',async()=>{
 const p=calculateMaterials(await load(),3,new Map([['drill',3]]));
 assert.equal(p.materials.length,0);
 assert.equal(p.steps[0].batches,0);
 assert.equal(p.forgeSeconds,0);
});
