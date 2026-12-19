// Pure calculations; no persistence, network fetches, or assumptions about hidden items.
export const HOTM_THRESHOLDS=[0,3000,12000,37000,97000,197000,347000,557000,847000,1247000];
export function hotmLevel(xp){
 if(!Number.isFinite(xp)||xp<0)return null;
 return HOTM_THRESHOLDS.filter(n=>xp>=n).length;
}
export function ownedItems(profile){
 const found=new Map();
 for(const [scope,container] of Object.entries(profile?.inventory?.compartments||{})){
  if(scope.startsWith('rift_'))continue;
  for(const item of container?.items||[]){
   if(!found.has(item.id))found.set(item.id,[]);
   if(!found.get(item.id).includes(scope))found.get(item.id).push(scope);
  }
 }
 return found;
}
export function collectionProgress(collections,definitions){
 const groups=[];
 for(const [category,group] of Object.entries(definitions||{})){
  const rows=[];
  for(const [id,item] of Object.entries(group?.items||{})){
   const tiers=(Array.isArray(item.tiers)?item.tiers:[]).filter(t=>Number.isSafeInteger(t.tier)&&Number.isFinite(t.amountRequired)&&t.amountRequired>0).sort((a,b)=>a.tier-b.tier);
   if(!tiers.length)continue;
   // An explicitly returned amount is evidence. Omitted IDs aren't assumed zero.
   const amount=Number.isFinite(collections?.[id])?collections[id]:null;
   const level=amount===null?null:tiers.filter(t=>amount>=t.amountRequired).at(-1)?.tier||0;
   const next=amount===null?null:tiers.find(t=>amount<t.amountRequired);
   const max=tiers.at(-1).tier, goal=tiers.at(-1).amountRequired;
   rows.push({id,name:item.name||id,amount,level,max,goal,next:next?.amountRequired??null,nextTier:next?.tier??null,remaining:next?next.amountRequired-amount:null,percent:amount===null?null:Math.min(100,amount/goal*100),complete:level===max});
  }
  if(rows.length)groups.push({category,name:group.name||category,rows});
 }
 return groups;
}
export function normalizeMinion(id){
 if(typeof id!=='string')return null;
 const match=/^([A-Z0-9_]+?)_(?:GENERATOR_)?([1-9][0-9]?)$/.exec(id.toUpperCase());
 return match?match[1]+'_GENERATOR_'+Number(match[2]):null;
}
export function minionProgress(crafted,catalog){
 const known=Array.isArray(crafted)?new Set(crafted.map(normalizeMinion).filter(Boolean)):null;
 const groups=new Map();
 for(const item of catalog||[]){
  const id=normalizeMinion(item.id);
  if(!id||id!==item.id)continue;
  const m=/^(.+)_GENERATOR_(\d+)$/.exec(id);
  if(!groups.has(m[1]))groups.set(m[1],[]);
  groups.get(m[1]).push({...item,tier:Number(m[2]),status:known===null?'unknown':known.has(id)?'crafted':'not recorded'});
 }
 return [...groups].sort(([a],[b])=>a.localeCompare(b)).map(([family,rows])=>({family,rows:rows.sort((a,b)=>a.tier-b.tier)}));
}
// Curated families verified against the NEU item IDs; do not infer families by suffix.
// All other official accessory records are presented separately as individual items.
export const ACCESSORY_FAMILIES=[
 ['Speed',['SPEED_TALISMAN','SPEED_RING','SPEED_ARTIFACT']],
 ['Personal Compactor',['PERSONAL_COMPACTOR_4000','PERSONAL_COMPACTOR_5000','PERSONAL_COMPACTOR_6000','PERSONAL_COMPACTOR_7000']],
 ['Potion Affinity',['POTION_AFFINITY_TALISMAN','RING_POTION_AFFINITY','ARTIFACT_POTION_AFFINITY']],
 ['Feather',['FEATHER_TALISMAN','FEATHER_RING','FEATHER_ARTIFACT']],
 ['Vaccine',['VACCINE_TALISMAN','VACCINE_RING','VACCINE_ARTIFACT']],
 ['Red Claw',['RED_CLAW_TALISMAN','RED_CLAW_RING','RED_CLAW_ARTIFACT']],
 ['Wolf',['WOLF_TALISMAN','WOLF_RING']],
 ['Zombie',['ZOMBIE_TALISMAN','ZOMBIE_RING','ZOMBIE_ARTIFACT']],
 ['Spider',['SPIDER_TALISMAN','SPIDER_RING','SPIDER_ARTIFACT']],
 ['Bat',['BAT_TALISMAN','BAT_RING','BAT_ARTIFACT']],
 ['Sea Creature',['SEA_CREATURE_TALISMAN','SEA_CREATURE_RING','SEA_CREATURE_ARTIFACT']],
 ['Intimidation',['INTIMIDATION_TALISMAN','INTIMIDATION_RING','INTIMIDATION_ARTIFACT','INTIMIDATION_RELIC']],
 ['Farming',['FARMING_TALISMAN']],['Mine Affinity',['MINE_TALISMAN']],['Scavenger',['SCAVENGER_TALISMAN','SCAVENGER_RING','SCAVENGER_ARTIFACT']],
 ["Healing",["HEALING_TALISMAN","HEALING_RING"]],
 ["Candy",["CANDY_TALISMAN","CANDY_RING","CANDY_ARTIFACT","CANDY_RELIC"]],
 ["Hunter",["HUNTER_TALISMAN","HUNTER_RING"]],
 ["Personal Deletor",["PERSONAL_DELETOR_4000","PERSONAL_DELETOR_5000","PERSONAL_DELETOR_6000","PERSONAL_DELETOR_7000"]],
 ["Scarf",["SCARF_STUDIES","SCARF_THESIS","SCARF_GRIMOIRE"]],
 ["Race",["CAT_TALISMAN","LYNX_TALISMAN","CHEETAH_TALISMAN"]],
 ["Seal of the Family",["SHADY_RING","CROOKED_ARTIFACT","SEAL_OF_THE_FAMILY"]],
 ["Treasure",["TREASURE_TALISMAN","TREASURE_RING","TREASURE_ARTIFACT"]],
 ["Beastmaster Crest",["BEASTMASTER_CREST_COMMON","BEASTMASTER_CREST_UNCOMMON","BEASTMASTER_CREST_RARE","BEASTMASTER_CREST_EPIC","BEASTMASTER_CREST_LEGENDARY"]],
 ["Shark Tooth",["RAGGEDY_SHARK_TOOTH_NECKLACE","DULL_SHARK_TOOTH_NECKLACE","HONED_SHARK_TOOTH_NECKLACE","SHARP_SHARK_TOOTH_NECKLACE","RAZOR_SHARP_SHARK_TOOTH_NECKLACE"]],
 ["Bat Person",["BAT_PERSON_TALISMAN","BAT_PERSON_RING","BAT_PERSON_ARTIFACT"]],
 ["Hoof",["LUCKY_HOOF","ETERNAL_HOOF"]],
 ["Wither",["WITHER_ARTIFACT","WITHER_RELIC"]],
 ["Jerry",["JERRY_TALISMAN_GREEN","JERRY_TALISMAN_BLUE","JERRY_TALISMAN_PURPLE","JERRY_TALISMAN_GOLDEN"]],
 ["Titanium",["TITANIUM_TALISMAN","TITANIUM_RING","TITANIUM_ARTIFACT","TITANIUM_RELIC"]],
 ["Bait",["BAIT_RING","SPIKED_ATROCITY"]],
 ["Master Skull",["MASTER_SKULL_TIER_1","MASTER_SKULL_TIER_2","MASTER_SKULL_TIER_3","MASTER_SKULL_TIER_4","MASTER_SKULL_TIER_5","MASTER_SKULL_TIER_6","MASTER_SKULL_TIER_7"]],
 ["Soulflow",["SOULFLOW_PILE","SOULFLOW_BATTERY","SOULFLOW_SUPERCELL"]],
 ["Ender",["ENDER_ARTIFACT","ENDER_RELIC"]],
 ["Power",["POWER_TALISMAN","POWER_RING","POWER_ARTIFACT","POWER_RELIC"]],
 ["Bingo",["BINGO_TALISMAN","BINGO_RING","BINGO_ARTIFACT","BINGO_RELIC"]],
 ["Burststopper",["BURSTSTOPPER_TALISMAN","BURSTSTOPPER_ARTIFACT"]],
 ["Odger's Tooth",["ODGERS_BRONZE_TOOTH","ODGERS_SILVER_TOOTH","ODGERS_GOLD_TOOTH","ODGERS_DIAMOND_TOOTH"]],
 ["Great Spook",["GREAT_SPOOK_TALISMAN","GREAT_SPOOK_RING","GREAT_SPOOK_ARTIFACT"]],
 ["Draconic",["DRACONIC_TALISMAN","DRACONIC_RING","DRACONIC_ARTIFACT"]],
 ["Kuudra Core",["BURNING_KUUDRA_CORE","FIERY_KUUDRA_CORE","INFERNAL_KUUDRA_CORE"]],
 ["Gift",["WHITE_GIFT_TALISMAN","GREEN_GIFT_TALISMAN","BLUE_GIFT_TALISMAN","PURPLE_GIFT_TALISMAN","GOLD_GIFT_TALISMAN"]],
 ["Glacial",["GLACIAL_TALISMAN","GLACIAL_RING","GLACIAL_ARTIFACT"]],
 ["Farming crop",["CROPIE_TALISMAN","SQUASH_RING","FERMENTO_ARTIFACT"]],
 ["Kuudra Follower",["KUUDRA_FOLLOWER_ARTIFACT","KUUDRA_FOLLOWER_RELIC"]],
 ["Agarimoo",["AGARIMOO_TALISMAN","AGARIMOO_RING","AGARIMOO_ARTIFACT"]],
 ["Blood Donor",["BLOOD_DONOR_TALISMAN","BLOOD_DONOR_RING","BLOOD_DONOR_ARTIFACT"]],
 ["Lush",["LUSH_TALISMAN","LUSH_RING","LUSH_ARTIFACT"]],
 ["Anita",["ANITA_TALISMAN","ANITA_RING","ANITA_ARTIFACT"]],
 ["Pesthunter",["PESTHUNTER_BADGE","PESTHUNTER_RING","PESTHUNTER_ARTIFACT"]],
 ["Chocolate",["NIBBLE_CHOCOLATE_STICK","SMOOTH_CHOCOLATE_BAR","RICH_CHOCOLATE_CHUNK","GANACHE_CHOCOLATE_SLAB","PRESTIGE_CHOCOLATE_REALM"]],
 ["Coins",["COIN_TALISMAN","RING_OF_COINS","ARTIFACT_OF_COINS","RELIC_OF_COINS"]],
 ["Emerald",["EMERALD_RING","EMERALD_ARTIFACT"]],
 ["Mineral",["MINERAL_TALISMAN","GLOSSY_MINERAL_TALISMAN"]],
 ["Haste",["HASTE_RING","HASTE_ARTIFACT"]],
];
export function accessoryProgress(profile,catalog){
 const items=new Map((catalog||[]).map(x=>[x.id,x])),owned=ownedItems(profile);
 const familyIds=new Set(ACCESSORY_FAMILIES.flatMap(([,ids])=>ids));
 const rows=ACCESSORY_FAMILIES.map(([name,allIds])=>{
  const ids=allIds.filter(id=>items.has(id)||owned.has(id));
  if(!ids.length)return null;
  const present=ids.map((id,i)=>owned.has(id)?i:-1).filter(i=>i>=0).at(-1)??-1;
  const next=ids[present+1];
  return {name,highest:present<0?null:items.get(ids[present])||{id:ids[present]},next:next?items.get(next)||{id:next}:null,owned:present>=0};
 }).filter(Boolean);
 return {families:rows,individual:(catalog||[]).filter(i=>!familyIds.has(i.id)).map(i=>({...i,locations:owned.get(i.id)||[]})),owned};
}
const armor=(prefix)=>['HELMET','CHESTPLATE','LEGGINGS','BOOTS'].map(part=>prefix+'_'+part);
const tier=(name,...ids)=>({name,ids});
export const GEAR_PATHS=[
 {skill:'mining',name:'Mining drills',tiers:[tier('Mithril Drill R226','MITHRIL_DRILL_1'),tier('Mithril Drill R326','MITHRIL_DRILL_2'),tier('Titanium Drill X355','TITANIUM_DRILL_1'),tier('Titanium Drill X455','TITANIUM_DRILL_2'),tier('Titanium Drill X555','TITANIUM_DRILL_3'),tier('Titanium Drill X655','TITANIUM_DRILL_4'),tier("Divan’s Drill",'DIVAN_DRILL')]},
 {skill:'mining',name:'Mining armor',tiers:[tier('Glacite',...armor('GLACITE')),tier('Sorrow',...armor('SORROW')),tier('Divan',...armor('DIVAN'))]},
 {skill:'farming',name:'Farming armor',tiers:[tier('Tater',...armor('MELON')),tier('Cropie',...armor('CROPIE')),tier('Squash',...armor('SQUASH')),tier('Fermento',...armor('FERMENTO'))]},
 {skill:'fishing',name:'Water rods',tiers:[tier('Challenging Rod','CHALLENGE_ROD'),tier('Rod of Champions','CHAMP_ROD'),tier('Rod of Legends','LEGEND_ROD'),tier('Rod of the Sea','ROD_OF_THE_SEA')]},
 {skill:'fishing',name:'Lava rods',tiers:[tier('Magma Rod','MAGMA_ROD'),tier('Inferno Rod','INFERNO_ROD'),tier('Hellfire Rod','HELLFIRE_ROD')]},
 {skill:'fishing',name:'Water fishing armor',tiers:[tier('Angler',...armor('ANGLER')),tier('Salmon',...armor('SALMON')),tier('Diver',...armor('DIVER')),tier('Shark Scale',...armor('SHARK_SCALE'))]},
 {skill:'combat',name:'Cleaver route',tiers:[tier('Hyper Cleaver','HYPER_CLEAVER'),tier('Giant Cleaver','GIANT_CLEAVER')]},
 {skill:'combat',name:'Mobility',tiers:[tier('Aspect of the End','ASPECT_OF_THE_END'),tier('Aspect of the Void','ASPECT_OF_THE_VOID')]},
 {skill:'combat',name:'Healing wands',tiers:[tier('Wand of Healing','WAND_OF_HEALING'),tier('Wand of Mending','WAND_OF_MENDING'),tier('Wand of Restoration','WAND_OF_RESTORATION'),tier('Wand of Atonement','WAND_OF_ATONEMENT')]},
];
const namedRoutes=[
 {skill:'foraging',name:'Foraging axes',tiers:[['Decent Axe'],['Fig Hew'],['Figstone Splitter'],['Helix Chopper']]},
 {skill:'foraging',name:'Foraging armor',tiers:['Canopy','Fig','Helix'].map(prefix=>['Helmet','Chestplate','Leggings','Boots'].map(part=>prefix+' '+part))},
 {skill:'hunting',name:'Lassos',tiers:[['Abysmal Lasso'],['Vinerip Lasso'],['Entangler Lasso'],['Everstretch Lasso']]},
 {skill:'hunting',name:'Nets',tiers:[['Basic Net'],['Medium Net'],['Turbo Net'],['Gigantic Net']]},
];
export function gearProgress(profile,catalog=[]){
 const owned=ownedItems(profile);
 const index=new Map();
 for(const item of catalog){const k=item.name.toLowerCase();index.set(k,[...(index.get(k)||[]),item.id]);}
 const dynamic=namedRoutes.map(path=>({...path,tiers:path.tiers.map(names=>{
   const ids=names.map(n=>index.get(n.toLowerCase())).filter(matches=>matches?.length===1).map(matches=>matches[0]);
   return {name:names.length===1?names[0]:names[0].split(' ')[0],ids,unresolved:names.length-ids.length};
 })}));
 return [...GEAR_PATHS,...dynamic].map(path=>{
  const tiers=path.tiers.map(t=>({...t,found:t.ids.filter(id=>owned.has(id)),complete:t.ids.length>0&&!t.unresolved&&t.ids.every(id=>owned.has(id))}));
  const highest=tiers.map((t,i)=>t.complete?i:-1).filter(i=>i>=0).at(-1)??-1;
  return {...path,tiers,highest,next:tiers[highest+1]||null};
 });
}
export const MINION_SLOT_CRAFTS = [5,15,30,50,75,100,125,150,175,200,225,250,275,300,350,400,450,500,550,600,650,700];
export function checkpoints(profile,skills,collections){
 const crafts=Number.isInteger(profile.unique_minion_tiers)&&profile.unique_minion_tiers>=0?profile.unique_minion_tiers:null;
 const level=(key)=>skills?.[key]??null;
 const hotm=hotmLevel(profile.mining?.hotm_xp);
 const collection=(id)=>collections.flatMap(g=>g.rows).find(r=>r.id===id)?.level??null;
 const list=[
  ['combat','Enter The End',level('combat'),12,'Combat level only; finish the local quests.'],
  ['combat','Crimson Isle access',level('combat'),22,'Combat level only; check island and activity requirements.'],
  ['enchanting','Experimentation Table',level('enchanting'),10,'Craft the table and use daily experiments.'],
  ['farming','Visit the Garden',Number.isFinite(profile.skyblock_xp)?Math.floor(profile.skyblock_xp/100):null,5,'SkyBlock level gate; complete Sam’s introduction.'],
  ['farming','Cropie armor level',level('farming'),30,'Check materials and armor requirements.'],
  ['farming','Squash armor level',level('farming'),35,'Check materials and armor requirements.'],
  ['farming','Fermento armor level',level('farming'),40,'Check materials and armor requirements.'],
  ['mining','Forge access',hotm,2,'Complete mining chapters and commissions.'],
  ['mining','Crystal Hollows access',hotm,4,'Check access requirements in the guide.'],
  ['mining','Powder foundation',hotm,7,'Prioritize powder and the next tool after the tier gate.'],
  ['mining','Full HOTM tier access',hotm,10,'Continue Glacite progression and commissions.'],
  ['collections','Super Compactor 3000 recipe',collection('COBBLESTONE'),9,'Reserve recipe materials rather than assuming collection count is stock.'],
  ['collections','Enchanted Lava Bucket recipe',collection('COAL'),7,'Collection unlock is not the same as available materials.'],
  ['minions',crafts!==null&&crafts>=700?'Final crafted-slot threshold':'Next crafted-slot threshold',crafts, MINION_SLOT_CRAFTS.find(n=>n>(crafts??-1))??700,'Recorded member tiers only; check the co-op crafted-minion menu for actual slots. Elizabeth adds separate slots.'],
 ];
 return list.map(([section,name,current,target,why])=>({section,name,current,target,why,status:current===null?'unknown':current>=target?'met':'remaining'}));
}
