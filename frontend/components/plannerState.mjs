import {DIRECT} from './materialMath.mjs';
export const STORAGE_KEY='atlas-upgrade-planner-v1';
export const MAX_TARGETS=30;
export const MAX_QUANTITY=10000;
const validId=id=>typeof id==='string'&&id.length>0&&id.length<=180;
const positive=n=>Number.isSafeInteger(n)&&n>0;
export const emptyPlanner=()=>({targets:[],inventory:[],choices:[]});
export function readPlanner(raw){
 try{
  const data=JSON.parse(raw||'null');
  if(!data||typeof data!=='object')return emptyPlanner();
  const targets=new Map(),inventory=new Map(),choices=new Map();
  for(const t of Array.isArray(data.targets)?data.targets:[]){
   if(validId(t?.id)&&positive(t.quantity)&&t.quantity<=MAX_QUANTITY&&targets.size<MAX_TARGETS)
    targets.set(t.id,{id:t.id,name:typeof t.name==='string'?t.name.slice(0,180):t.id,quantity:t.quantity});
  }
  for(const e of Array.isArray(data.inventory)?data.inventory:[]){
   if(Array.isArray(e)&&validId(e[0])&&positive(e[1])&&inventory.size<2000)inventory.set(e[0],e[1]);
  }
  for(const e of Array.isArray(data.choices)?data.choices:[]){
   if(Array.isArray(e)&&validId(e[0])&&(e[1]===DIRECT||(Number.isSafeInteger(e[1])&&e[1]>=0))&&choices.size<2000)choices.set(e[0],e[1]);
  }
  return {targets:[...targets.values()],inventory:[...inventory],choices:[...choices]};
 }catch{return emptyPlanner()}
}
export function addTarget(state,id,name){
 if(!validId(id)||state.targets.some(t=>t.id===id)||state.targets.length>=MAX_TARGETS)return state;
 return {...state,targets:[...state.targets,{id,name:typeof name==='string'?name.slice(0,180):id,quantity:1}]};
}
export function setTargetQuantity(state,id,quantity){
 if(!positive(quantity)||quantity>MAX_QUANTITY)return state;
 return {...state,targets:state.targets.map(t=>t.id===id?{...t,quantity}:t)};
}
export function setOwnedQuantity(state,id,quantity){
 if(!validId(id)||!Number.isSafeInteger(quantity)||quantity<0)return state;
 const owned=new Map(state.inventory);
 if(quantity===0)owned.delete(id);else owned.set(id,quantity);
 return {...state,inventory:[...owned]};
}
