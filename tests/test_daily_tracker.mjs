import test from 'node:test';
import assert from 'node:assert/strict';
import {DAILY_TASKS} from '../frontend/components/dailyTasks.mjs';
import {dayKey,nextMidnight,normalizeState,clampCount,dailyProgress,countdown} from '../frontend/components/dailyTrackerState.mjs';

test('catalog IDs unique and every default has an explicit target and source',()=>{
 assert.equal(new Set(DAILY_TASKS.map(t=>t.id)).size,DAILY_TASKS.length);
 assert.ok(DAILY_TASKS.length>=60);
 for(const t of DAILY_TASKS){
  assert.ok(Number.isSafeInteger(t.target)&&t.target>0);
  assert.ok(t.source.startsWith('https://hypixelskyblock.minecraft.wiki/w/'));
  assert.ok(['daily','routine'].includes(t.kind));
 }
});
test('keeps completion during the same date and resets at midnight',()=>{
 const before=new Date(2026,11,16,23,59,59);
 const stored={day:dayKey(before),counts:{commissions:3,fetchur:1},hidden:['kaus'],custom:[{id:'custom-1',name:'My own task'}]};
 assert.deepEqual(normalizeState(stored,before).counts,stored.counts);
 const after=new Date(2026,11,17,0,0,0);
 const rolled=normalizeState(stored,after);
 assert.deepEqual(rolled.counts,{});
 assert.deepEqual(rolled.hidden,['kaus']);
 assert.equal(rolled.custom[0].name,'My own task');
 assert.equal(rolled.day,'2026-12-17');
 assert.equal(countdown(before),'00:00:01');
 assert.equal(countdown(after),'24:00:00');
});
test('midnight uses calendar time, including daylight saving transitions',()=>{
 const spring=new Date(2026,2,8,0,0,0);
 const fall=new Date(2026,10,1,0,0,0);
 assert.equal(nextMidnight(spring).getHours(),0);
 assert.equal(nextMidnight(fall).getHours(),0);
 assert.equal(dayKey(nextMidnight(spring)),'2026-03-09');
 assert.equal(dayKey(nextMidnight(fall)),'2026-11-02');
 if(Intl.DateTimeFormat().resolvedOptions().timeZone==='America/New_York'){
  assert.equal((nextMidnight(spring)-spring)/3600000,23);
  assert.equal((nextMidnight(fall)-fall)/3600000,25);
 }
});
test('hidden tasks do not count against completion',()=>{
 const tasks=[{id:'a',target:4},{id:'b',target:1},{id:'c',target:3}];
 assert.deepEqual(dailyProgress(tasks,{counts:{a:4,b:0,c:1},hidden:['b']}),{completed:1,total:2});
});
test('invalid and out-of-range counts are safely clamped',()=>{
 assert.equal(clampCount('8',4),4);
 assert.equal(clampCount('-3',4),0);
 assert.equal(clampCount('1.5',4),0);
 assert.equal(clampCount(undefined,4),0);
 assert.equal(clampCount('2',4),2);
});
