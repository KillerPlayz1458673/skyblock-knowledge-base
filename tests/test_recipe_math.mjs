import test from 'node:test';
import assert from 'node:assert/strict';
import {recipePlan,expansionReason,formatForgeDuration,MAX_RECIPE_DEPTH} from '../frontend/components/recipeMath.mjs';

test('scales a nested six-part recipe independently',()=>{
 const root=recipePlan({output_quantity:1,ingredients:[{id:'GOLDEN_PLATE',quantity:6}]},1);
 assert.equal(root.ingredients[0].quantity,6);
 const child=recipePlan({output_quantity:1,ingredients:[{id:'MATERIAL',quantity:2}]},root.ingredients[0].quantity);
 assert.equal(child.batches,6);
 assert.equal(child.ingredients[0].quantity,12);
});
test('rounds up to whole batches, preserving surplus',()=>{
 const plan=recipePlan({output_quantity:4,ingredients:[{id:'A',quantity:3}]},6);
 assert.equal(plan.batches,2);
 assert.equal(plan.produced,8);
 assert.equal(plan.ingredients[0].quantity,6);
});
test('does not invent an output when unrecorded',()=>{
 const plan=recipePlan({output_quantity:null,ingredients:[{id:'A',quantity:3}]},6);
 assert.equal(plan.batches,null);
 assert.equal(plan.produced,null);
 assert.equal(plan.ingredients[0].quantity,3);
});
test('invalid or overflowing quantities remain unscaled',()=>{
 const plan=recipePlan({output_quantity:1,ingredients:[{id:'A',quantity:Number.MAX_SAFE_INTEGER}]},2);
 assert.equal(plan.batches,null);
 assert.equal(plan.ingredients[0].quantity,Number.MAX_SAFE_INTEGER);
});
test('guards only cycles in the current branch and limits depth',()=>{
 assert.equal(expansionReason('A',true,['ROOT','A']),'Already in this recipe branch');
 assert.equal(expansionReason('A',true,['ROOT','B']),null);
 assert.equal(expansionReason('UNKNOWN',false,['ROOT']),'Item record unavailable');
 assert.equal(expansionReason('A',true,Array.from({length:MAX_RECIPE_DEPTH},(_,i)=>String(i))),'Open the item page to continue');
});
test('displays Forge duration in readable units',()=>{
 assert.equal(formatForgeDuration(14400),'4h');
 assert.equal(formatForgeDuration(90061),'1d 1h 1m 1s');
 assert.equal(formatForgeDuration(null),null);
 assert.equal(formatForgeDuration(0),'0s');
});
