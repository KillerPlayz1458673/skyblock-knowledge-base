"""Read-only collection reference derived from the cached Hypixel definitions.

Never infer a minion family from a collection ID, a recipe from an item name
fragment, or a lifetime count from inventory. Keep upstream unlock text.
"""
from collections import defaultdict
import re

API_SOURCE="https://api.hypixel.net/v2/resources/skyblock/collections"
# Exact collection IDs only. This is a bounded set of gathering locations
# reviewed in the world database; it is not a complete acquisition catalogue.
GATHERING={
    "WHEAT":("locations/farm","locations/barn"),
    "CARROT_ITEM":("locations/barn",),
    "POTATO_ITEM":("locations/barn",),
    "MELON":("locations/barn",),
    "PUMPKIN":("locations/barn",),
    "CACTUS":("locations/mushroom-desert",),
    "SUGAR_CANE":("locations/mushroom-desert",),
    "SAND":("locations/desert-settlement",),
    "INK_SACK:3":("locations/mushroom-desert",),
    "COBBLESTONE":("locations/coal-mine","locations/royal-mines"),
    "COAL":("locations/coal-mine","locations/royal-mines"),
    "IRON_INGOT":("locations/iron-mine","locations/royal-mines"),
    "GOLD_INGOT":("locations/gold-mine","locations/royal-mines"),
    "COPPER_INGOT":("locations/copper-mine",),
    "INK_SACK:4":("locations/lapis-quarry","locations/royal-mines"),
    "REDSTONE":("locations/redstone-caverns","locations/royal-mines"),
    "EMERALD":("locations/royal-mines","locations/great-ice-wall"),
    "DIAMOND":("locations/diamond-reserve","locations/royal-mines"),
    "MITHRIL_ORE":("locations/royal-mines","locations/cliffside-veins"),
    "TITANIUM_ORE":("locations/royal-mines","locations/cliffside-veins"),
    "GLACITE":("locations/glacite-tunnels",),
    "UMBER":("locations/glacite-tunnels",),
    "TUNGSTEN":("locations/glacite-tunnels",),
    "LOG:1":("locations/spruce-woods",),
    "LOG:2":("locations/birch-park",),
    "LOG:3":("locations/jungle-island",),
    "LOG_2":("locations/savanna-woodland",),
    "LOG_2:1":("locations/dark-thicket",),
    "FIG_LOG":("locations/evergreen-plateau","locations/south-reaches"),
    "MANGROVE_LOG":("locations/murkwater-loch","locations/south-wetlands"),
    "HELIX_LOG":("locations/torrhus-heights",),
    "ENDER_PEARL":("mobs/enderman",),
    "END_STONE":("locations/the-end",),
    "OBSIDIAN":("locations/the-end",),
    "MYCEL":("locations/mystic-marsh",),
    "SAND:1":("locations/burning-desert",),
    "LOTUS":("locations/lotus-atoll",),
    "MAGMA_FISH":("locations/crimson-isle",),
}
# Individually checked NEU internal names. No general punctuation substitution.
COLLECTION_ITEM_ALIASES={
    "LOG:1":"LOG-1","LOG:2":"LOG-2","LOG:3":"LOG-3","LOG_2:1":"LOG_2-1",
    "INK_SACK:3":"INK_SACK-3","INK_SACK:4":"INK_SACK-4","SAND:1":"SAND-1",
    "RAW_FISH:1":"RAW_FISH-1","RAW_FISH:2":"RAW_FISH-2","RAW_FISH:3":"RAW_FISH-3",
}
GUIDE_SKILLS={"FARMING":"farming","MINING":"mining","COMBAT":"combat","FORAGING":"foraging","FISHING":"fishing","HUNTING":"hunting"}
MINION=re.compile(r"^([A-Z0-9_]+)_GENERATOR_([1-9][0-9]?)$")
ITEM_ID=re.compile(r"^[A-Z0-9_:\-;.]{1,150}$")
def mapping(value):
    return value if isinstance(value,dict) else {}

def positive_int(value):
    return type(value) is int and value>0

def normal(value):
    return " ".join(re.sub(r"§[0-9a-fk-or]","",value,flags=re.I).split()).casefold()

def collection_keys(definitions):
    return {key for group in mapping(definitions).values() for key in mapping(mapping(group).get("items"))}

def collection_key_for_item(definitions,item_id):
    keys=collection_keys(definitions)
    if item_id in keys:
        return item_id
    # A known NEU variant can link back to its upstream collection ID.
    candidates=[key for key,alias in COLLECTION_ITEM_ALIASES.items() if alias==item_id and key in keys]
    return candidates[0] if len(candidates)==1 else None

def build_browser(definitions,items,world):
    by_id={r["id"]:r for r in items if isinstance(r.get("id"),str) and ITEM_ID.fullmatch(r["id"]) and isinstance(r.get("name"),str) and r["name"].strip()}
    names=defaultdict(list)
    families=defaultdict(list)
    for r in by_id.values():
        names[normal(r["name"])].append(r)
        match=MINION.fullmatch(r["id"])
        if match:families[match[1]].append({**r,"tier":int(match[2])})
    world_lookup={r["kind"]+"/"+r["id"]:r for r in world}
    groups=[]
    def item_ref(r):
        return {"id":r["id"],"name":r["name"],"source":r.get("source","hypixel")}
    def resolve(text):
        label=normal(text)
        if label.startswith("+"):
            return {"label":text,"status":"bonus"}
        if label.endswith((" minion recipes"," minion recipe")):
            name=re.sub(r" recipes?$","",label)+" i"
            candidates=[r for r in names.get(name,[]) if MINION.fullmatch(r["id"]) and MINION.fullmatch(r["id"])[2]=="1"]
            if len(candidates)==1:
                r=candidates[0]
                return {"label":text,"status":"minion","item":item_ref(r),"family":MINION.fullmatch(r["id"])[1]}
            return {"label":text,"status":"ambiguous" if len(candidates)>1 else "unlinked"}
        # Full display names only, optionally removing a single recipe suffix.
        # Plural set labels are not silently resolved to an arbitrary piece.
        exact=names.get(label,[])
        candidates=exact or names.get(label.removesuffix(" recipe"),[])
        if len(candidates)==1:
            return {"label":text,"status":"item","item":item_ref(candidates[0])}
        return {"label":text,"status":"ambiguous" if len(candidates)>1 else "unlinked"}

    for category,raw_group in mapping(definitions).items():
        group=mapping(raw_group)
        collections=[]
        for key,raw_collection in mapping(group.get("items")).items():
            c=mapping(raw_collection)
            raw_tiers=c.get("tiers")
            raw_tiers=raw_tiers if isinstance(raw_tiers,list) else []
            tiers=[]
            tier_numbers=set()
            invalid=False
            linked_families=set()
            for raw in raw_tiers:
                t=mapping(raw)
                if not positive_int(t.get("tier")) or not positive_int(t.get("amountRequired")) or t["tier"] in tier_numbers:
                    invalid=True
                    continue
                tier_numbers.add(t["tier"])
                unlocks=t.get("unlocks")
                if not isinstance(unlocks,list) or any(not isinstance(u,str) for u in unlocks):
                    invalid=True
                rewards=[resolve(u) for u in unlocks if isinstance(u,str)] if isinstance(unlocks,list) else []
                linked_families.update(u["family"] for u in rewards if u["status"]=="minion")
                tiers.append({"tier":t["tier"],"amountRequired":t["amountRequired"],"unlocks":rewards})
            tiers.sort(key=lambda t:t["tier"])
            declared=c.get("maxTiers")
            complete=bool(tiers) and not invalid and positive_int(declared) and declared==len(tiers) and [t["tier"] for t in tiers]==list(range(1,len(tiers)+1)) and all(a["amountRequired"]<b["amountRequired"] for a,b in zip(tiers,tiers[1:]))
            resource_id=key if key in by_id else COLLECTION_ITEM_ALIASES.get(key)
            resource=item_ref(by_id[resource_id]) if resource_id in by_id else None
            if resource and resource_id!=key:
                resource["match_basis"]="reviewed NEU ID alias"
            sources=[]
            for ref in GATHERING.get(key,()):
                if ref in world_lookup:
                    r=world_lookup[ref]
                    sources.append({"id":ref,"name":r["name"],"source":r["source"],"reviewed":r["reviewed"],"method":"Gathering location"})
            for ref,r in world_lookup.items():
                for entry in r.get("item_sources",[]):
                    if entry["item_id"]==key or (resource_id and entry["item_id"]==resource_id):
                        sources.append({"id":ref,"name":r["name"],"source":entry["source"],"reviewed":entry["reviewed"],"method":entry["method"],"detail":entry["detail"]})
            skill=GUIDE_SKILLS.get(category.upper())
            guides=[{"path":"/systems/collections/","label":"Collection progression guide"}]
            if skill:
                guides+=[{"path":f"/skills/{skill}/","label":f"{skill.title()} guides"}]
            if linked_families:
                guides.append({"path":"/systems/minions/","label":"Minion progression guide"})
            if key=="REDSTONE":
                guides.append({"path":"/systems/accessories/","label":"Accessory progression guide"})
            if key=="MAGMA_FISH":
                guides.append({"path":"/skills/fishing/activities/lava-fishing/","label":"Lava fishing guide"})
            if key in ("FIG_LOG","MANGROVE_LOG","HELIX_LOG"):
                guides.append({"path":"/skills/foraging/tree-cutting/","label":"Tree cutting guide"})
            collections.append({"id":key,"name":c.get("name") if isinstance(c.get("name"),str) else key,
                "max_tiers":declared if positive_int(declared) else None,"thresholds_complete":complete,
                "tiers":tiers,"item":resource,"sources":sources,
                "minions":[{"family":f,"items":[{**item_ref(r),"tier":r["tier"]} for r in sorted(families[f],key=lambda r:r["tier"])]} for f in sorted(linked_families)],
                "guides":guides})
        groups.append({"id":category,"name":group.get("name") if isinstance(group.get("name"),str) else category,"collections":sorted(collections,key=lambda c:(c["name"].casefold(),c["id"]))})
    return groups
