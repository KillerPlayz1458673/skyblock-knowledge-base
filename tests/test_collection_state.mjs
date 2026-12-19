import test from 'node:test';
import assert from 'node:assert/strict';
import {collectionStatus,collectionRows,collectionPath} from '../frontend/components/collectionState.mjs';
const c={id:'LOG:2',name:'Birch Wood',thresholds_complete:true,tiers:[{tier:1,amountRequired:10,unlocks:[{label:'Birch Minion Recipes'}]},{tier:2,amountRequired:100,unlocks:[]}]};
test('exact variant paths and lifetime progress, including explicit zero',()=>{
 assert.equal(collectionPath(c.id),'/game-data/collections/LOG%3A2/');
 assert.equal(collectionStatus(c,{'LOG:2':0}).level,0);
 assert.equal(collectionStatus(c,{'LOG:2':0}).remaining,10);
 assert.equal(collectionStatus(c,{'LOG:2':10}).level,1);
 assert.equal(collectionStatus(c,{'LOG:2':50}).remaining,50);
 assert.equal(collectionStatus(c,{'LOG:2':500}).status,'complete');
 assert.equal(collectionStatus(c,{'LOG:2':500}).percent,100);
});
test('omitted, hidden, negative, nonnumeric and different variants remain unknown',()=>{
 for(const amounts of [null,{}, {'LOG':100},{'LOG:2':-1},{'LOG:2':'100'},{'LOG:2':Infinity}]){
  assert.equal(collectionStatus(c,amounts).status,'unknown');
  assert.equal(collectionStatus(c,amounts).amount,null);
 }
 assert.equal(collectionStatus({...c,thresholds_complete:false},{'LOG:2':500}).status,'review');
});
test('search combines exact labels, categories and profile filters',()=>{
 const groups=[{id:'FORAGING',name:'Foraging',collections:[c]}];
 assert.equal(collectionRows(groups,{}, {query:'birch minion'}).length,1);
 assert.equal(collectionRows(groups,{}, {category:'MINING'}).length,0);
 assert.equal(collectionRows(groups,{}, {status:'remaining'}).length,0);
 assert.equal(collectionRows(groups,{'LOG:2':0}, {status:'remaining'}).length,1);
});
