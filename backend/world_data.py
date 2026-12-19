"""Curated world facts, separate from Hypixel API snapshots."""
import json
import re
from pathlib import Path
from fastapi import APIRouter, HTTPException, Query
from game_data import connect, ITEM_CATALOG
from psycopg.types.json import Jsonb

router=APIRouter(prefix="/api/world")
KINDS=("locations","npcs","mobs","bosses","recipes","activities","events","perks","shops","quests")
SOURCE_PREFIXES=("https://hypixelskyblock.minecraft.wiki/w/","https://hypixel.net/threads/")
def load_records():
    rows=json.loads(Path(__file__).with_name("world_records.json").read_text())
    seen=set()
    for r in rows:
        key=(r["kind"],r["id"])
        if key in seen or r["kind"] not in KINDS or not re.fullmatch(r"[a-z0-9-]+",r["id"]):
            raise ValueError("Invalid world record key")
        if not r["source"].startswith(SOURCE_PREFIXES):
            raise ValueError("Missing source")
        seen.add(key)
    for r in rows:
        keys=set()
        for entry in r.get("item_sources",[]):
            if not re.fullmatch(r"[A-Z0-9_:\-;.]{1,150}",entry["item_id"]):
                raise ValueError("Invalid acquisition item ID")
            if not entry.get("item_name") or not entry.get("method") or not entry.get("detail") or not entry.get("reviewed") or not entry.get("source","").startswith(SOURCE_PREFIXES):
                raise ValueError("Incomplete acquisition entry")
            key=(entry["item_id"],entry["method"],entry["detail"])
            if key in keys:
                raise ValueError("Duplicate acquisition entry")
            keys.add(key)
        for link in r["related"]:
            if tuple(link.split("/")) not in seen:
                raise ValueError("Invalid related entity "+link)
    validate_hierarchy(rows)
    return rows

def initialize():
    rows=load_records()
    with connect() as conn:
        conn.execute("""CREATE TABLE IF NOT EXISTS world_records(
          kind text NOT NULL,id text NOT NULL,name text NOT NULL,
          data jsonb NOT NULL,PRIMARY KEY(kind,id))""")
        # Curated release snapshot, independent of live API data.
        conn.execute("DELETE FROM world_records")
        with conn.cursor() as cur:
            cur.executemany("INSERT INTO world_records VALUES (%s,%s,%s,%s)",
                [(r["kind"],r["id"],r["name"],Jsonb(r)) for r in rows])

def key_for(record):
    return record["kind"]+"/"+record["id"]

def validate_hierarchy(records):
    lookup={key_for(r):r for r in records}
    for r in records:
        key=key_for(r)
        if "auto_link" in r and not isinstance(r["auto_link"],bool):
            raise ValueError("Invalid automatic linking flag: "+key)
        if "guide_paths" in r:
            paths=r["guide_paths"]
            if not isinstance(paths,list) or any(not isinstance(p,str) or not re.fullmatch(r"/(?:skills|systems|progression)/(?:[a-z0-9-]+/)*",p) for p in paths) or len(paths)!=len(set(paths)):
                raise ValueError("Invalid guide paths: "+key)
        if "parent" in r:
            if r["kind"]!="locations" or not isinstance(r["parent"],str) or not r["parent"].startswith("locations/") or r["parent"] not in lookup:
                raise ValueError("Invalid location parent: "+key)
    for r in records:
        seen={key_for(r)}
        parent=r.get("parent")
        while parent:
            if parent in seen:
                raise ValueError("Location hierarchy cycle: "+parent)
            seen.add(parent)
            parent=lookup[parent].get("parent")

def location_context(records,record):
    lookup={key_for(r):r for r in records}
    def summary(r):
        return {"id":key_for(r),"name":r["name"]}
    ancestors=[]
    parent=record.get("parent")
    while parent:
        r=lookup[parent]
        ancestors.append(summary(r))
        parent=r.get("parent")
    children=sorted((summary(r) for r in records if r.get("parent")==key_for(record)),key=lambda r:r["name"].casefold())
    return {"ancestors":list(reversed(ancestors)),"children":children}

def acquisition_for(records,item_id):
    """Only exact curated internal-ID matches; never infer a drop from prose."""
    return [{**entry,"world_id":key_for(r),"world_name":r["name"]}
            for r in records for entry in r.get("item_sources",[]) if entry["item_id"]==item_id]

def search_records(records,query="",kind=""):
    terms=re.findall(r"[\w]+",query.casefold())[:12]
    text=" ".join(terms)
    matches=[]
    lookup={key_for(r):r for r in records}
    for r in records:
        if kind and r["kind"]!=kind:
            continue
        names=[r["name"],*r.get("aliases",[])]
        norm_names=[" ".join(re.findall(r"[\w]+",n.casefold())) for n in names]
        haystack=" ".join(norm_names+[r["description"].casefold(),r["id"],json.dumps(r["fields"],ensure_ascii=False).casefold(),
            " ".join(e["item_name"]+" "+e["item_id"]+" "+e["detail"] for e in r.get("item_sources",[])).casefold()])
        parent=r.get("parent")
        visited=set()
        while parent in lookup and parent not in visited:
            visited.add(parent)
            ancestor=lookup[parent]
            haystack+=" "+ancestor["name"].casefold()
            parent=ancestor.get("parent")
        if not all(t in haystack for t in terms):
            continue
        score=100*(text in norm_names)+30*any(n.startswith(text) for n in norm_names)+sum(8 for t in terms if any(t in n for n in norm_names)) if text else 0
        matches.append((score,r))
    return [r for _,r in sorted(matches,key=lambda m:(-m[0],m[1]["name"].casefold(),key_for(m[1])))]

@router.get("")
def index(q:str=Query("",max_length=100),kind:str=Query("",max_length=30)):
    with connect() as conn:
        rows=conn.execute("SELECT data FROM world_records ORDER BY kind,name").fetchall()
    all_rows=[r["data"] for r in rows]
    return {"kinds":[{"kind":k,"count":sum(r["kind"]==k for r in all_rows)} for k in KINDS],
            "records":search_records(all_rows,q,kind)}

@router.get("/{kind}/{entity_id}")
def detail(kind:str,entity_id:str):
    with connect() as conn:
        row=conn.execute("SELECT data FROM world_records WHERE kind=%s AND id=%s",(kind,entity_id)).fetchone()
        if not row:
            raise HTTPException(404,"World record not found")
        record=row["data"]
        refs=conn.execute("SELECT data FROM world_records WHERE data->'related' ? %s",(kind+"/"+entity_id,)).fetchall()
        ids=[e["item_id"] for e in record.get("item_sources",[])]
        known=conn.execute("SELECT id,name FROM "+ITEM_CATALOG+" WHERE id=ANY(%s)",(ids,)).fetchall() if ids else []
    known_ids={r["id"] for r in known}
    record["item_sources"]=[{**e,"known":e["item_id"] in known_ids} for e in record.get("item_sources",[])]
    records=load_records()
    lookup={key_for(r):r["name"] for r in records}
    keys=list(dict.fromkeys([*record["related"],*(key_for(r["data"]) for r in refs)]))
    record["related_entries"]=[{"id":k,"name":lookup.get(k,k)} for k in keys]
    if kind=="locations":
        record.update(location_context(records,record))
    return record


def expand_recipe(records, entity_id, quantity):
    """Expand known crafting paths only; unknown ingredients remain terminal."""
    import math
    from collections import Counter
    recipes={r["id"]:r for r in records if r["kind"]=="recipes"}
    def key(name):
        return re.sub(r"[^a-z0-9]+","-",name.lower()).strip("-")
    by_name={key(r["name"].removesuffix(" recipe")):r for r in recipes.values()}
    if entity_id not in recipes:
        raise ValueError("Unknown recipe")
    leaves=Counter()
    crafts=Counter()
    unlocks={}
    surplus=Counter()
    def visit(r, amount, stack):
        rid=r["id"]
        f=r["fields"]
        name=r["name"].removesuffix(" recipe")
        if rid in stack:
            raise ValueError("Recipe cycle")
        ingredients=f.get("Ingredients")
        if not ingredients:
            leaves[name]+=amount
            return
        output=f.get("Output",1)
        if not isinstance(output,int) or output<1:
            raise ValueError("Invalid recipe output")
        used=min(amount,surplus[rid])
        surplus[rid]-=used
        amount-=used
        if not amount:
            return
        batches=math.ceil(amount/output)
        crafts[rid]+=batches
        surplus[rid]+=batches*output-amount
        unlocks[rid]=f.get("Unlock","Not recorded")
        for ingredient in ingredients:
            n=ingredient["quantity"]*batches
            if not isinstance(n,int) or n<1:
                raise ValueError("Invalid ingredient count")
            child=by_name.get(key(ingredient["name"]))
            if child:
                visit(child,n,stack|{rid})
            else:
                leaves[ingredient["name"]]+=n
    visit(recipes[entity_id],quantity,set())
    return {"recipe":entity_id,"quantity":quantity,
            "materials":[{"name":n,"quantity":q} for n,q in sorted(leaves.items())],
            "crafts":[{"id":i,"name":recipes[i]["name"],"batches":q,"unlock":unlocks[i]} for i,q in crafts.items()],
            "complete":False,"note":"Terminal materials may have recipes not yet recorded. No inventory, alternative recipes or coin costs are assumed."}

@router.get("/recipes/{entity_id}/materials")
def materials(entity_id:str,quantity:int=Query(1,ge=1,le=10000)):
    try:
        return expand_recipe(load_records(),entity_id,quantity)
    except ValueError as exc:
        raise HTTPException(400,str(exc))
