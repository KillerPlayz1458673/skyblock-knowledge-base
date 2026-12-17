// A recipe describes one recorded batch. Do not assume missing output counts.
export function recipePlan(recipe, required){
 const output=recipe.output_quantity;
 const valid=Number.isSafeInteger(required)&&required>0&&Number.isSafeInteger(output)&&output>0;
 const batches=valid?Math.ceil(required/output):null;
 const safe=batches!==null&&Number.isSafeInteger(batches*output)&&
  (recipe.ingredients||[]).every(i=>Number.isSafeInteger(i.quantity)&&i.quantity>0&&Number.isSafeInteger(i.quantity*batches));
 const count=safe?batches:null;
 return {batches:count,produced:count===null?null:count*output,
  ingredients:(recipe.ingredients||[]).map(i=>({...i,quantity:count===null?i.quantity:i.quantity*count}))};
}

export const MAX_RECIPE_DEPTH=8;
export function expansionReason(id,known,ancestors){
 if(!known||!id)return 'Item record unavailable';
 if(ancestors.includes(id))return 'Already in this recipe branch';
 if(ancestors.length>=MAX_RECIPE_DEPTH)return 'Open the item page to continue';
 return null;
}

export function formatForgeDuration(seconds){
 if(!Number.isSafeInteger(seconds)||seconds<0)return null;
 let rest=seconds;
 const parts=[];
 for(const [unit,divisor] of [['d',86400],['h',3600],['m',60],['s',1]]){
  const v=Math.floor(rest/divisor);
  if(v)parts.push(v+unit);
  rest%=divisor;
 }
 return parts.join(' ')||'0s';
}
