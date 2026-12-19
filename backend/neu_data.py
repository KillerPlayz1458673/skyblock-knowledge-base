"""Daily bounded import of supplementary NEU item records."""
import io,json,logging,re,zipfile
from collections import Counter
from urllib.request import Request,urlopen
from psycopg.types.json import Jsonb
from game_data import connect
SOURCE="https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO"
log=logging.getLogger(__name__)
ID=re.compile(r"^[A-Za-z0-9_:\-;.]{1,150}$")
CELL=re.compile(r"^[ABC][123]$")
MAX_ARCHIVE=80*1024*1024

COLOR=re.compile(r"§[0-9a-fk-or]",re.I)
RARITY=re.compile(r"^(VERY SPECIAL|COMMON|UNCOMMON|RARE|EPIC|LEGENDARY|MYTHIC|DIVINE|SPECIAL|SUPREME)(?: |$)")
PARSER_VERSION=2

def clean_name(value):
    return COLOR.sub("",value).strip() if isinstance(value,str) else ""

def rarity_from_lore(lore):
    for line in reversed(lore):
        m=RARITY.match(clean_name(line))
        if m:
            return m.group(1).replace(" ","_")
    return None

def parse_ingredients(values):
    ingredients=Counter()
    if not isinstance(values,list) or len(values)>100:
        return None
    for v in values:
        if v=="":
            continue
        if not isinstance(v,str) or ":" not in v:
            return None
        item,count=v.rsplit(":",1)
        if not ID.fullmatch(item) or not re.fullmatch(r"[0-9]{1,6}",count) or not 1<=int(count)<=100000:
            return None
        ingredients[item]+=int(count)
    return [{"id":k,"quantity":v} for k,v in sorted(ingredients.items())] or None

def parse_recipes(raw,item_id):
    candidates=[]
    legacy=raw.get("recipe")
    if isinstance(legacy,dict) and legacy and all(CELL.fullmatch(k) for k in legacy):
        candidates.append({**legacy,"type":"crafting"})
    modern=raw.get("recipes")
    if isinstance(modern,list):
        candidates=modern[:100]+candidates
    result=[]
    for recipe in candidates:
        if not isinstance(recipe,dict) or recipe.get("overrideOutputId",item_id)!=item_id:
            continue
        kind=recipe.get("type")
        output=recipe.get("count")
        if output is not None and (type(output) is not int or not 1<=output<=100000):
            continue
        if kind=="crafting":
            values=[v for k,v in recipe.items() if CELL.fullmatch(k)]
        elif kind=="forge":
            values=recipe.get("inputs")
        else:
            continue
        ingredients=parse_ingredients(values)
        if not ingredients:
            continue
        duration=recipe.get("duration")
        entry={"type":kind,"ingredients":ingredients,"output_quantity":output}
        if kind=="forge" and type(duration) is int and duration>=0:
            entry["duration_seconds"]=duration
        if output is None and any(r["type"]==kind and r["ingredients"]==ingredients for r in result):
            continue
        if entry not in result:
            result.append(entry)
    return result

def normalize(raw):
    if not isinstance(raw,dict) or not isinstance(raw.get("internalname"),str) or not ID.fullmatch(raw["internalname"]):
        return None
    lore=raw.get("lore",[])
    lore=[s[:2000] for s in lore[:150] if isinstance(s,str)] if isinstance(lore,list) else []
    display=raw.get("displayname","")
    display=display[:300] if isinstance(display,str) else ""
    recipes=parse_recipes(raw,raw["internalname"])
    first=next((r["ingredients"] for r in recipes if r["type"]=="crafting"),[])
    return {"id":raw["internalname"],"lore":lore,"displayname":display,
        "name":clean_name(display),"rarity":rarity_from_lore(lore),
        "material":str(raw.get("itemid",""))[:150],"crafttext":str(raw.get("crafttext",""))[:1000],
        "ingredients":first,"recipes":recipes,"source":SOURCE}

def initialize():
    with connect() as c:
        c.execute("CREATE TABLE IF NOT EXISTS neu_items (id text PRIMARY KEY,data jsonb NOT NULL)")
        c.execute("""CREATE TABLE IF NOT EXISTS neu_sync (
            singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
            attempted_at timestamptz,fetched_at timestamptz,error text,
            count integer NOT NULL DEFAULT 0)""")
        c.execute("ALTER TABLE neu_sync ADD COLUMN IF NOT EXISTS parser_version integer NOT NULL DEFAULT 1")
        c.execute("INSERT INTO neu_sync(singleton) VALUES(true) ON CONFLICT DO NOTHING")

def sync():
    with connect() as lock:
        if not lock.execute("SELECT pg_try_advisory_lock(821990) AS ok").fetchone()["ok"]:
            return
        state=lock.execute("SELECT attempted_at > now()-interval '24 hours' AND parser_version=%s AS recent FROM neu_sync",(PARSER_VERSION,)).fetchone()
        if state["recent"]:
            return
        lock.execute("UPDATE neu_sync SET attempted_at=now(),error=NULL,parser_version=%s",(PARSER_VERSION,))
        lock.commit()
        try:
            with urlopen(Request(SOURCE+"/archive/refs/heads/master.zip",headers={"User-Agent":"SkyBlock-Atlas/0.4.4"}),timeout=60) as response:
                data=response.read(MAX_ARCHIVE+1)
            if len(data)>MAX_ARCHIVE:
                raise ValueError("Archive too large")
            rows={}
            with zipfile.ZipFile(io.BytesIO(data)) as z:
                total=0
                for entry in z.infolist():
                    parts=entry.filename.split("/")
                    if len(parts)!=3 or parts[1]!="items" or not parts[2].endswith(".json") or entry.file_size>512000:
                        continue
                    total+=entry.file_size
                    if total>180*1024*1024:
                        raise ValueError("Uncompressed limit exceeded")
                    try:
                        r=normalize(json.loads(z.read(entry)))
                    except (ValueError,UnicodeError):
                        continue
                    if r:
                        rows[r["id"]]=r
                    if len(rows)>30000:
                        raise ValueError("Too many item records")
            if len(rows)<1000:
                raise ValueError("Incomplete item archive")
            with connect() as c:
                c.execute("DELETE FROM neu_items")
                with c.cursor() as cur:
                    cur.executemany("INSERT INTO neu_items VALUES(%s,%s)",[(k,Jsonb(v)) for k,v in rows.items()])
                c.execute("UPDATE neu_sync SET fetched_at=now(),error=NULL,count=%s",(len(rows),))
            log.info("Imported %s NEU records",len(rows))
        except Exception as exc:
            lock.execute("UPDATE neu_sync SET error=%s",(type(exc).__name__,))
            lock.commit()
            log.warning("NEU import failed: %s",type(exc).__name__)

def worker(stop):
    while not stop.is_set():
        try:
            sync()
        except Exception:
            log.exception("NEU synchronization failure")
        stop.wait(300)

def lookup(conn,item_id):
    row=conn.execute("SELECT data FROM neu_items WHERE id=%s",(item_id,)).fetchone()
    if not row:
        return None
    data=row["data"]
    recipes=data.get("recipes")
    if recipes is None:
        recipes=[{"type":"crafting","ingredients":data["ingredients"],"output_quantity":None}] if data.get("ingredients") else []
    # NEU legacy minion tier crafting is one minion per grid; never infer
    # a quantity for unrelated or forge recipes.
    if re.fullmatch(r"[A-Z0-9_]+_GENERATOR_[1-9][0-9]?",item_id):
        recipes=[{**r,"output_quantity":1,"output_quantity_basis":"single minion tier craft"}
                 if r.get("type")=="crafting" and r.get("output_quantity") is None else r for r in recipes]
    ids=list({i["id"] for r in recipes for i in r["ingredients"]})
    names=conn.execute("SELECT id,name FROM game_items WHERE id=ANY(%s)",(ids,)).fetchall() if ids else []
    known={r["id"]:r["name"] for r in names}
    missing=[i for i in ids if i not in known]
    if missing:
        for r in conn.execute("SELECT id,data->>'displayname' AS name FROM neu_items WHERE id=ANY(%s)",(missing,)).fetchall():
            name=clean_name(r["name"])
            if name:
                known[r["id"]]=name
    for recipe in recipes:
        recipe["ingredients"]=[{**i,"name":known.get(i["id"],i["id"]),"known":i["id"] in known} for i in recipe["ingredients"]]
    data["recipes"]=recipes
    data["ingredients"]=next((r["ingredients"] for r in recipes if r["type"]=="crafting"),[])
    state=conn.execute("SELECT fetched_at FROM neu_sync").fetchone()
    data["fetched_at"]=state["fetched_at"] if state else None
    return data
