// Consolidate demand by item before rounding any shared intermediate batch.
const positive = n => Number.isSafeInteger(n) && n > 0;
const validRecipe = r => positive(r?.output_quantity) && Array.isArray(r.ingredients) &&
 r.ingredients.length > 0 && r.ingredients.every(i=>typeof i.id==='string' && i.id && positive(i.quantity));
export const DIRECT = 'direct';
export function selectedRoute(recipes, choice){
 if(choice===DIRECT)return DIRECT;
 if(Number.isInteger(choice)&&recipes[choice])return choice;
 const good=recipes.findIndex(validRecipe);
 return good>=0?good:recipes.length?0:DIRECT;
}

// Breadth-first discovery, deduplicated by exact item ID. Unknown/limited
// records remain visible as unresolved inputs rather than silently disappearing.
export async function loadMaterialGraph(root, fetchItem, choices=new Map(), options={}){
 const graph=await loadTargetGraph([{id:root.item.id,name:root.item.name}],id=>id===root.item.id?root:fetchItem(id),choices,options);
 return {...graph,rootId:root.item.id};
}

export async function loadTargetGraph(targets, fetchItem, choices=new Map(), {maxNodes=200,maxDepth=12,signal}={}){
 const rootIds=[...new Set(targets.map(t=>t.id))], nodes=new Map(), queue=[];
 function add(id,name,known,depth){
  if(nodes.has(id))return;
  const limited=nodes.size>=maxNodes || depth>maxDepth;
  const node={id,name,known,depth,recipes:[],route:DIRECT,recipe:null,price:null,
   reason:!known?'Item record unavailable':limited?'Expansion limit reached':null, unresolved:!known||limited};
  nodes.set(id,node);
  if(!node.reason)queue.push(node);
 }
 for(const t of targets)add(t.id,t.name||t.id,true,0);
 while(queue.length){
  if(signal?.aborted)throw new Error('Cancelled');
  const batch=queue.splice(0,4);
  const results=await Promise.all(batch.map(async node=>{
   try{return await fetchItem(node.id)}catch{return null}
  }));
  if(signal?.aborted)throw new Error('Cancelled');
  for(let n=0;n<batch.length;n++){
   const node=batch[n],data=results[n];
   if(!data?.item||data.item.id!==node.id){node.reason='Item data could not be loaded';node.unresolved=true;continue}
   node.name=data.item.name||node.name;
   node.recipes=Array.isArray(data.supplement?.recipes)?data.supplement.recipes:[];
   const price=data.bazaar?.quote?.buyPrice;
   node.price=typeof price==='number'&&Number.isFinite(price)&&price>0?price:null;
   node.priceAt=data.bazaar?.fetched_at||null;
   node.route=selectedRoute(node.recipes,choices.get(node.id));
   if(node.route===DIRECT){node.reason=node.recipes.length?'Obtain directly':'No recorded crafting / Forge recipe';continue}
   const recipe=node.recipes[node.route];
   if(!validRecipe(recipe)){node.reason='Incomplete recipe quantities';node.unresolved=true;continue}
   node.recipe=recipe;
   for(const i of recipe.ingredients)add(i.id,i.name||i.id,Boolean(i.known),node.depth+1);
  }
 }
 return {rootIds,nodes};
}

export function calculateMaterials(graph,target,inventory=new Map()){
 if(!positive(target))throw new Error('Invalid target quantity');
 return calculateTargetMaterials(graph,new Map([[graph.rootId,target]]),inventory);
}

export function calculateTargetMaterials(graph,targets,inventory=new Map()){
 const {nodes}=graph;
 for(const [id,quantity] of targets)if(!nodes.has(id)||!positive(quantity))throw new Error('Invalid target quantity or missing target');
 const roots=[...targets.keys()];
 // Reversible conversions can create cycles. Stop one entire recipe at the
 // back edge; leave that intermediate as an explicitly unresolved direct input.
 const blocked=new Set(),visited=new Set(),visiting=new Set();
 function detect(id){
  if(visited.has(id)||blocked.has(id))return;
  visiting.add(id);
  for(const i of nodes.get(id)?.recipe?.ingredients||[]){
   if(visiting.has(i.id)){blocked.add(id);break}
   detect(i.id);
  }
  visiting.delete(id);visited.add(id);
 }
 for(const id of roots)detect(id);
 const order=[],seen=new Set();
 function sort(id){
  if(seen.has(id))return;
  seen.add(id);
  if(!blocked.has(id))for(const i of nodes.get(id)?.recipe?.ingredients||[])sort(i.id);
  order.push(id);
 }
 for(const id of roots)sort(id);order.reverse();
 const demands=new Map(targets),materials=[],steps=[],rows=[];
 let forgeSeconds=0,unknownForge=0,subtotal=0,unpriced=0,unresolved=0;
 for(const id of order){
  const needed=demands.get(id)||0;
  if(!needed)continue;
  const node=nodes.get(id),held=inventory.get(id),owned=positive(held)?Math.min(needed,held):0,remaining=needed-owned;
  let reason=blocked.has(id)?'Circular recipe — obtain directly':node.reason;
  let incomplete=blocked.has(id)||node.unresolved;
  const row={...node,needed,owned,remaining,reason,incomplete};
  rows.push(row);
  if(node.recipe&&!blocked.has(id)){
   if(!remaining){steps.push({...row,batches:0,produced:0,surplus:0,seconds:0});continue}
   const r=node.recipe,batches=Math.ceil(remaining/r.output_quantity),produced=batches*r.output_quantity;
   const additions=new Map();
   for(const i of r.ingredients)additions.set(i.id,(additions.get(i.id)||0)+i.quantity*batches);
   if(Number.isSafeInteger(produced)&&[...additions].every(([key,q])=>Number.isSafeInteger(q)&&Number.isSafeInteger((demands.get(key)||0)+q))){
    for(const [key,q] of additions)demands.set(key,(demands.get(key)||0)+q);
    let seconds=0;
    if(r.type==='forge'){
     seconds=Number.isSafeInteger(r.duration_seconds)&&r.duration_seconds>=0?r.duration_seconds*batches:null;
     if(!Number.isSafeInteger(seconds)||!Number.isSafeInteger(forgeSeconds+seconds)){seconds=null;unknownForge++}
     else forgeSeconds+=seconds;
    }
    steps.push({...row,batches,produced,surplus:produced-remaining,seconds});continue;
   }
   reason='Quantity exceeds safe calculation range';incomplete=true;
  }
  const cost=remaining===0?0:node.price!==null&&Number.isFinite(remaining*node.price)?remaining*node.price:null;
  if(remaining){if(cost===null)unpriced++;else subtotal+=cost;if(incomplete)unresolved++}
  materials.push({...row,reason,incomplete,cost});
 }
 return {materials,steps,rows,forgeSeconds,unknownForge,subtotal,unpriced,unresolved};
}
