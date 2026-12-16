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

def normalize(raw):
    if not isinstance(raw,dict) or not isinstance(raw.get("internalname"),str) or not ID.fullmatch(raw["internalname"]):
        return None
    lore=raw.get("lore",[])
    lore=[s[:2000] for s in lore[:150] if isinstance(s,str)] if isinstance(lore,list) else []
    ingredients=Counter()
    recipe=raw.get("recipe")
    if isinstance(recipe,dict) and recipe and all(CELL.fullmatch(k) for k in recipe):
        for v in recipe.values():
            if v=="":
                continue
            if not isinstance(v,str) or ":" not in v:
                ingredients.clear()
                break
            item,count=v.rsplit(":",1)
            if not ID.fullmatch(item) or not count.isdigit() or not 1<=int(count)<=100000:
                ingredients.clear()
                break
            ingredients[item]+=int(count)
    return {"id":raw["internalname"],"lore":lore,"displayname":str(raw.get("displayname",""))[:300],
        "material":str(raw.get("itemid",""))[:150],"crafttext":str(raw.get("crafttext",""))[:1000],
        "ingredients":[{"id":k,"quantity":v} for k,v in sorted(ingredients.items())],"source":SOURCE}

def initialize():
    with connect() as c:
        c.execute("CREATE TABLE IF NOT EXISTS neu_items (id text PRIMARY KEY,data jsonb NOT NULL)")
        c.execute("""CREATE TABLE IF NOT EXISTS neu_sync (
            singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
            attempted_at timestamptz,fetched_at timestamptz,error text,
            count integer NOT NULL DEFAULT 0)""")
        c.execute("INSERT INTO neu_sync(singleton) VALUES(true) ON CONFLICT DO NOTHING")

def sync():
    with connect() as lock:
        if not lock.execute("SELECT pg_try_advisory_lock(821990) AS ok").fetchone()["ok"]:
            return
        state=lock.execute("SELECT attempted_at > now()-interval '24 hours' AS recent FROM neu_sync").fetchone()
        if state["recent"]:
            return
        lock.execute("UPDATE neu_sync SET attempted_at=now(),error=NULL")
        lock.commit()
        try:
            with urlopen(Request(SOURCE+"/archive/refs/heads/master.zip",headers={"User-Agent":"SkyBlock-Atlas/0.4.3"}),timeout=60) as response:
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
    ids=[i["id"] for i in data["ingredients"]]
    names=conn.execute("SELECT id,name FROM game_items WHERE id=ANY(%s)",(ids,)).fetchall() if ids else []
    known={r["id"]:r["name"] for r in names}
    data["ingredients"]=[{**i,"name":known.get(i["id"],i["id"]),"known":i["id"] in known} for i in data["ingredients"]]
    state=conn.execute("SELECT fetched_at FROM neu_sync").fetchone()
    data["fetched_at"]=state["fetched_at"] if state else None
    return data
