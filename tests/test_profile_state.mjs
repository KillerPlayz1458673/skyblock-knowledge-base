import assert from 'node:assert/strict';
import {activeProfile,skillLevel,observedInventory} from '../frontend/components/profileState.mjs';
const p={id:'a',inventory:{counts:{IRON:10,GOLD:3}}};
assert.equal(activeProfile({profiles:[p],activeId:'a'}),p);
assert.equal(activeProfile({profiles:[p],activeId:'b'}),null);
assert.deepEqual([...observedInventory(p,new Map([['IRON',0],['DIAMOND',2]]))],[['IRON',0],['GOLD',3],['DIAMOND',2]]);
assert.equal(skillLevel(null,{levels:[]}),null);
assert.equal(skillLevel(100,{levels:[{level:1,totalExpRequired:50},{level:2,totalExpRequired:200}]}),1);
console.log('profile state tests passed');
