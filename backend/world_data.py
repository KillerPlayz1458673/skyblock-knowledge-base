"""Curated world facts, separate from Hypixel API snapshots."""
import json
import re
from pathlib import Path
from fastapi import APIRouter, HTTPException, Query
from game_data import connect
from psycopg.types.json import Jsonb

router=APIRouter(prefix="/api/world")
KINDS=("locations","npcs","mobs","bosses","recipes","activities","events","perks","shops","quests")
def load_records():
    rows=json.loads(Path(__file__).with_name("world_records.json").read_text())
    seen=set()
    for r in rows:
        key=(r["kind"],r["id"])
        if key in seen or r["kind"] not in KINDS or not re.fullmatch(r"[a-z0-9-]+",r["id"]):
            raise ValueError("Invalid world record key")
        if not r["source"].startswith("https://hypixelskyblock.minecraft.wiki/w/"):
            raise ValueError("Missing source")
        seen.add(key)
    for r in rows:
        for link in r["related"]:
            if tuple(link.split("/")) not in seen:
                raise ValueError("Invalid related entity "+link)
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

@router.get("")
def index(q:str=Query("",max_length=100),kind:str=Query("",max_length=30)):
    with connect() as conn:
        rows=conn.execute("SELECT data FROM world_records ORDER BY kind,name").fetchall()
    all_rows=[r["data"] for r in rows]
    term=q.strip().casefold()
    return {"kinds":[{"kind":k,"count":sum(r["kind"]==k for r in all_rows)} for k in KINDS],
            "records":[r for r in all_rows if (not kind or r["kind"]==kind) and
              (not term or term in (r["name"]+" "+r["description"]+" "+" ".join(r["aliases"])).casefold())]}

@router.get("/{kind}/{entity_id}")
def detail(kind:str,entity_id:str):
    with connect() as conn:
        row=conn.execute("SELECT data FROM world_records WHERE kind=%s AND id=%s",(kind,entity_id)).fetchone()
    if not row:
        raise HTTPException(404,"World record not found")
    return row["data"]
