"""Cached public Hypixel resources. No player polling or API keys."""
import json
import logging
import os
import time
import re
from datetime import datetime, timezone
from urllib.request import Request, urlopen
from threading import Event, Thread
import psycopg
from psycopg.types.json import Jsonb
from psycopg.rows import dict_row
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field

log = logging.getLogger(__name__)
router = APIRouter(prefix="/api/game")
RESOURCES = {
    "items": ("/v2/resources/skyblock/items", "items", 21600),
    "skills": ("/v2/resources/skyblock/skills", "skills", 21600),
    "collections": ("/v2/resources/skyblock/collections", "collections", 21600),
    "bazaar": ("/v2/skyblock/bazaar", "products", 300),
}

def connect():
    url = os.environ.get("DATABASE_URL")
    if not url:
        raise RuntimeError("Database not configured")
    return psycopg.connect(url, connect_timeout=5, row_factory=dict_row)

def initialize():
    with connect() as conn:
        conn.execute("""CREATE TABLE IF NOT EXISTS game_snapshots (
            resource text PRIMARY KEY, fetched_at timestamptz NOT NULL,
            source_updated bigint, record_count integer NOT NULL,
            payload jsonb NOT NULL)""")
        conn.execute("""CREATE TABLE IF NOT EXISTS game_items (
            id text PRIMARY KEY, name text NOT NULL, rarity text,
            category text, material text, data jsonb NOT NULL)""")
        conn.execute("""CREATE TABLE IF NOT EXISTS game_sync_status (
            resource text PRIMARY KEY, attempted_at timestamptz NOT NULL,
            error text)""")

def fetch_resource(resource):
    path, field, _ = RESOURCES[resource]
    req = Request("https://api.hypixel.net" + path, headers={
        "User-Agent": "SkyBlock-Atlas/0.2 (self-hosted reference)",
        "Accept": "application/json",
    })
    with urlopen(req, timeout=30) as response:
        raw = response.read(32 * 1024 * 1024 + 1)
    if len(raw) > 32 * 1024 * 1024:
        raise ValueError("Response exceeds size limit")
    return validate(resource, json.loads(raw))

def validate(resource, payload):
    field = RESOURCES[resource][1]
    expected = list if resource == "items" else dict
    if not isinstance(payload, dict) or payload.get("success") is not True:
        raise ValueError("Upstream did not report success")
    records = payload.get(field)
    if not isinstance(records, expected) or not records:
        raise ValueError("Missing or empty resource")
    if resource == "items":
        ids = set()
        for item in records:
            if not isinstance(item, dict) or not isinstance(item.get("id"), str) or not item["id"] or not isinstance(item.get("name"), str):
                raise ValueError("Invalid item record")
            if item["id"] in ids:
                raise ValueError("Duplicate item ID")
            ids.add(item["id"])
    return payload

def store(resource, payload):
    records = payload[RESOURCES[resource][1]]
    updated = payload.get("lastUpdated")
    if not isinstance(updated, int):
        updated = None
    with connect() as conn:
        if resource == "items":
            # Entire replacement and snapshot commit atomically.
            conn.execute("DELETE FROM game_items")
            with conn.cursor() as cur:
                cur.executemany(
                    "INSERT INTO game_items (id,name,rarity,category,material,data) VALUES (%s,%s,%s,%s,%s,%s)",
                    [(i["id"], i["name"], i.get("tier"), i.get("category"), i.get("material"), Jsonb(i)) for i in records])
        conn.execute("""INSERT INTO game_snapshots VALUES (%s,now(),%s,%s,%s)
            ON CONFLICT(resource) DO UPDATE SET fetched_at=excluded.fetched_at,
            source_updated=excluded.source_updated, record_count=excluded.record_count,
            payload=excluded.payload""", (resource, updated, len(records), Jsonb(payload)))

def sync(resource):
    # Session advisory lock prevents multiple processes refreshing the same resource.
    with connect() as lock:
        acquired = lock.execute("SELECT pg_try_advisory_lock(%s) AS ok",
            (821900 + list(RESOURCES).index(resource),)).fetchone()["ok"]
        if not acquired:
            return
        recent = lock.execute("""SELECT attempted_at FROM game_sync_status
            WHERE resource=%s AND attempted_at > now() - (%s * interval '1 second')""",
            (resource, RESOURCES[resource][2])).fetchone()
        if recent:
            return
        lock.execute("""INSERT INTO game_sync_status VALUES (%s,now(),NULL)
            ON CONFLICT(resource) DO UPDATE SET attempted_at=now(),error=NULL""",(resource,))
        lock.commit()
        try:
            store(resource, fetch_resource(resource))
            log.info("Updated Hypixel %s", resource)
        except Exception as exc:
            # Keep last good snapshot; never replace it with an error response.
            lock.execute("UPDATE game_sync_status SET error=%s WHERE resource=%s",
                (type(exc).__name__,resource))
            lock.commit()
            log.warning("Hypixel %s refresh failed: %s",resource,type(exc).__name__)

def worker(stop):
    while not stop.is_set():
        for resource in RESOURCES:
            if stop.is_set():
                return
            try:
                sync(resource)
            except Exception:
                log.exception("Game data sync database failure")
            if stop.wait(2):
                return
        stop.wait(60)

def start():
    initialize()
    stop = Event()
    thread = Thread(target=worker,args=(stop,),daemon=True,name="hypixel-sync")
    thread.start()
    return stop,thread

@router.get("/status")
def status():
    with connect() as conn:
        rows = conn.execute("""SELECT s.resource,s.fetched_at,s.source_updated,s.record_count,
            a.attempted_at,a.error FROM game_snapshots s FULL JOIN game_sync_status a
            USING(resource)""").fetchall()
        # FULL JOIN may have no snapshot yet; use a separate attempt lookup.
        attempts = {r["resource"]:r for r in conn.execute("SELECT * FROM game_sync_status").fetchall()}
    snapshots = {r["resource"]:r for r in rows if r["resource"]}
    out = []
    for name,(_,_,ttl) in RESOURCES.items():
        row = snapshots.get(name,{})
        attempt = attempts.get(name,{})
        fetched = row.get("fetched_at")
        out.append({"resource":name,"count":row.get("record_count",0),
            "fetched_at":fetched,"source_updated":row.get("source_updated"),
            "attempted_at":attempt.get("attempted_at"),"error":attempt.get("error"),
            "refresh_seconds":ttl,"stale":not fetched or (datetime.now(timezone.utc)-fetched).total_seconds()>ttl*2})
    return {"resources":out}

# Community-only records may be variants, templates or historical entries. They
# are searchable as a separate source, but not treated as official item records.
COMMUNITY_NAME = "btrim(regexp_replace(data->>'displayname', '§[0-9a-fk-or]', '', 'gi'))"
ITEM_CATALOG = """(
    SELECT id,name,rarity,category,material,'hypixel' AS source FROM game_items
    UNION ALL
    SELECT id, """+COMMUNITY_NAME+""", data->>'rarity', NULL::text,
           data->>'material','neu' AS source FROM neu_items n
    WHERE NOT EXISTS (SELECT 1 FROM game_items g WHERE g.id=n.id)
      AND """+COMMUNITY_NAME+""" <> ''
) AS catalog"""

@router.get("/items")
def items(q: str=Query("",max_length=100), rarity: str=Query("",max_length=40),
          limit: int=Query(50,ge=1,le=100), offset: int=Query(0,ge=0,le=100000),
          source: str=Query("all",pattern="^(all|hypixel|neu)$")):
    pattern = "%" + q.replace("!", "!!").replace("%","!%").replace("_","!_") + "%"
    args = (pattern,pattern,rarity.upper(),rarity.upper(),source,source)
    where = " WHERE (name ILIKE %s ESCAPE '!' OR id ILIKE %s ESCAPE '!') AND (%s='' OR rarity=%s) AND (%s='all' OR source=%s)"
    with connect() as conn:
        total = conn.execute("SELECT count(*) AS n FROM "+ITEM_CATALOG+where,args).fetchone()["n"]
        rows = conn.execute("SELECT id,name,rarity,category,material,source FROM "+ITEM_CATALOG+where+
            " ORDER BY (lower(id)=lower(%s)) DESC,(lower(name)=lower(%s)) DESC,(name ILIKE %s ESCAPE '!') DESC,(source='hypixel') DESC,name,id LIMIT %s OFFSET %s",args+(q,q,pattern[1:],limit,offset)).fetchall()
    return {"items":rows,"total":total,"limit":limit,"offset":offset}

@router.get("/items/{item_id}")
def item(item_id: str):
    from neu_data import lookup,clean_name,rarity_from_lore
    with connect() as conn:
        row = conn.execute("SELECT data FROM game_items WHERE id=%s",(item_id,)).fetchone()
        supplement = lookup(conn,item_id)
        if row:
            data=row["data"]
            source="hypixel"
        elif supplement and clean_name(supplement.get("displayname")):
            data={"id":item_id,"name":clean_name(supplement["displayname"]),
                  "tier":supplement.get("rarity") or rarity_from_lore(supplement.get("lore",[])),
                  "material":supplement.get("material")}
            source="neu"
        else:
            raise HTTPException(404,"Item not found")
        market = conn.execute("SELECT fetched_at,payload->'products'->%s->'quick_status' AS quote FROM game_snapshots WHERE resource='bazaar'",(item_id,)).fetchone()
        # Do not infer a curated recipe for a community variant by name alone.
        candidates = conn.execute("SELECT data FROM world_records WHERE kind='recipes' AND (data->'fields'->>'Output item ID'=%s OR (%s='hypixel' AND lower(name)=lower(%s)))",(item_id,source,data["name"]+" recipe")).fetchall()
        from world_data import acquisition_for
        sources=conn.execute("SELECT data FROM world_records WHERE data->'item_sources' @> %s",
            (Jsonb([{"item_id":item_id}]),)).fetchall()
        acquisition=acquisition_for([r["data"] for r in sources],item_id)
        collection_snapshot=conn.execute("SELECT payload->'collections' AS collections FROM game_snapshots WHERE resource='collections'").fetchone()
        from collection_data import collection_key_for_item
        collection_id=collection_key_for_item(collection_snapshot["collections"],item_id) if collection_snapshot else None
    return {"item":data,"source":source,"collection_id":collection_id,"acquisition":acquisition,"bazaar":market if market and market["quote"] else None,
            "supplement":supplement,"recipes":[r["data"] for r in candidates]}

@router.get("/skills")
def skills():
    return resource_summary("skills")

@router.get("/collections")
def collections():
    return resource_summary("collections")

@router.get("/collection-browser")
def collection_browser():
    """One public cache read per source; no player queries or live API calls."""
    from collection_data import build_browser, API_SOURCE
    from world_data import load_records
    with connect() as conn:
        row=conn.execute("SELECT fetched_at,source_updated,payload FROM game_snapshots WHERE resource='collections'").fetchone()
        if not row:
            raise HTTPException(503,"Collection data has not been synchronized yet")
        items=conn.execute("SELECT id,name,source FROM "+ITEM_CATALOG).fetchall()
    return {"fetched_at":row["fetched_at"],"source_updated":row["source_updated"],
            "source":API_SOURCE,"groups":build_browser(row["payload"].get("collections"),items,load_records())}


def resource_summary(name):
    with connect() as conn:
        row = conn.execute("SELECT fetched_at,source_updated,payload FROM game_snapshots WHERE resource=%s",(name,)).fetchone()
    if not row:
        raise HTTPException(503,"Data has not been synchronized yet")
    return {"fetched_at":row["fetched_at"],"source_updated":row["source_updated"],
            name:row["payload"][RESOURCES[name][1]]}


class MatchRequest(BaseModel):
    names: list[str] = Field(max_length=250)

@router.post("/match-items")
def match_items(body: MatchRequest):
    # Match complete labels only. Ambiguous names intentionally remain unlinked.
    names = sorted({n.strip().lower() for n in body.names if 3 <= len(n.strip()) <= 100})
    if not names:
        return {"matches": {}}
    with connect() as conn:
        rows = conn.execute("""SELECT id,name,rarity,category,material,
            data->'stats' AS stats FROM game_items WHERE lower(name)=ANY(%s)""",(names,)).fetchall()
        market = conn.execute("SELECT fetched_at,payload->'products' AS products FROM game_snapshots WHERE resource='bazaar'").fetchone()
    grouped = {}
    for row in rows:
        grouped.setdefault(row["name"].lower(), []).append(row)
    matches = {}
    for name, records in grouped.items():
        if len(records) == 1:
            row = records[0]
            quote = (market["products"].get(row["id"],{}).get("quick_status") if market else None)
            matches[name] = {**row,"bazaar":quote,"fetched_at":market["fetched_at"] if quote else None}
    return {"matches":matches}


@router.get("/supplement-status")
def supplement_status():
    with connect() as conn:
        row=conn.execute("SELECT attempted_at,fetched_at,error,count FROM neu_sync").fetchone()
        coverage=conn.execute("""SELECT count(*) AS stored_records,
            count(g.id) AS matched_hypixel_items,
            count(*) FILTER (WHERE g.id IS NULL) AS supplement_only_records,
            count(*) FILTER (WHERE g.id IS NOT NULL AND jsonb_array_length(n.data->'lore')>0) AS matched_with_lore,
            count(*) FILTER (WHERE g.id IS NOT NULL AND jsonb_array_length(n.data->'ingredients')>0) AS matched_with_ingredients,
            count(*) FILTER (WHERE g.id IS NULL AND btrim(regexp_replace(n.data->>'displayname', '§[0-9a-fk-or]', '', 'gi')) <> '') AS searchable_community_records,
            count(*) FILTER (WHERE g.id IS NOT NULL AND jsonb_array_length(n.data->'recipes')>0) AS matched_with_typed_recipes,
            count(*) FILTER (WHERE EXISTS (SELECT 1 FROM jsonb_array_elements(coalesce(n.data->'recipes','[]'::jsonb)) r WHERE r->>'type'='forge')) AS records_with_forge_recipes
            FROM neu_items n LEFT JOIN game_items g ON g.id=n.id""").fetchone()
    return {"source":"https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO",**(row or {}),"coverage":coverage}


@router.get("/progression-catalog")
def progression_catalog():
    """Exact public item IDs, with provenance for minion recipe candidates."""
    with connect() as conn:
        snapshot = conn.execute("SELECT fetched_at FROM game_snapshots WHERE resource='items'").fetchone()
        if not snapshot:
            raise HTTPException(503,"Item catalog has not been synchronized yet")
        accessories = conn.execute("SELECT id,name,rarity FROM game_items WHERE category='ACCESSORY' ORDER BY name,id").fetchall()
        minions = conn.execute("""
            SELECT id,name,'hypixel' AS source FROM game_items WHERE id ~ '^[A-Z0-9_]+_GENERATOR_[0-9]+$'
            UNION ALL
            SELECT n.id,n.data->>'name','neu' AS source FROM neu_items n
            WHERE n.id ~ '^[A-Z0-9_]+_GENERATOR_[0-9]+$'
              AND NOT EXISTS (SELECT 1 FROM game_items g WHERE g.id=n.id)
            ORDER BY id
        """).fetchall()
        recipe_ids = conn.execute("SELECT id FROM neu_items WHERE id ~ '^[A-Z0-9_]+_GENERATOR_[0-9]+$' AND jsonb_typeof(data->'recipes')='array' AND data->'recipes' <> '[]'::jsonb").fetchall()
        gear_names = ["Fig Hew","Figstone Splitter","Helix Chopper","Decent Axe","Canopy Helmet","Canopy Chestplate","Canopy Leggings","Canopy Boots","Fig Helmet","Fig Chestplate","Fig Leggings","Fig Boots","Helix Helmet","Helix Chestplate","Helix Leggings","Helix Boots","Abysmal Lasso","Vinerip Lasso","Entangler Lasso","Everstretch Lasso","Basic Net","Medium Net","Turbo Net","Gigantic Net","Experimentation Table","Brewing Stand"]
        gear = conn.execute("SELECT id,name FROM game_items WHERE lower(name)=ANY(%s)",([n.lower() for n in gear_names],)).fetchall()
    recipes = {r["id"] for r in recipe_ids}
    return {"fetched_at":snapshot["fetched_at"],"accessories":accessories,"minions":[{**r,"recipe_recorded":r["id"] in recipes} for r in minions],"gear":gear}
