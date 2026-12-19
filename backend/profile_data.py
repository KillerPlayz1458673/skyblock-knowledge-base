"""Explicit, read-only player lookups. No account records are written to disk."""
import base64
import gzip
import io
import json
import math
import os
import re
import struct
import threading
import time
import urllib.error
import urllib.request
from collections import OrderedDict
from datetime import datetime, timezone
from urllib.parse import urlencode

from fastapi import APIRouter, HTTPException, Response
from pydantic import BaseModel

router = APIRouter(prefix="/api/profile")
TTL = 3600
MAX_CACHE = 24
MAX_NBT = 4 * 1024 * 1024
MAX_RESPONSE = 32 * 1024 * 1024
ID = re.compile(r"[A-Z0-9_:.\-]{1,120}")
UUID = re.compile(r"(?:[0-9a-fA-F]{32}|[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})")
NAME = re.compile(r"[A-Za-z0-9_]{1,16}")
_cache = OrderedDict()
_aliases = OrderedDict()
_museums = OrderedDict()
_gardens = OrderedDict()
_lock = threading.Lock()
_calls = []
_cooldown = 0


class Lookup(BaseModel):
    player: str


class MuseumLookup(BaseModel):
    uuid: str
    profile_id: str


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


_opener = urllib.request.build_opener(NoRedirect())


def fetch(url, key=None):
    global _cooldown
    now = time.monotonic()
    _calls[:] = [t for t in _calls if now - t < 60]
    if now < _cooldown or len(_calls) >= 12:
        raise HTTPException(429, "Lookup rate limit reached. Try again later.")
    _calls.append(now)
    headers = {"User-Agent": "SkyBlockAtlas/0.7", "Accept": "application/json"}
    if key:
        headers["API-Key"] = key
    try:
        with _opener.open(urllib.request.Request(url, headers=headers), timeout=15) as response:
            raw = response.read(MAX_RESPONSE + 1)
        if len(raw) > MAX_RESPONSE:
            raise HTTPException(502, "Upstream response exceeds the supported size.")
        result = json.loads(raw)
        if not isinstance(result, dict):
            raise ValueError("Unexpected response")
        return result
    except urllib.error.HTTPError as exc:
        if exc.code == 429:
            _cooldown = now + 60
            raise HTTPException(429, "Upstream rate limit reached. Try again later.") from None
        if exc.code in (401, 403) and key:
            raise HTTPException(503, "Hypixel rejected the server API key.") from None
        if exc.code in (204, 404) and not key:
            raise HTTPException(404, "Minecraft username not found.") from None
        raise HTTPException(502, "Upstream lookup failed.") from None
    except (OSError, ValueError):
        raise HTTPException(502, "Upstream response unavailable or invalid.") from None


def cached(cache, key):
    entry = cache.get(key)
    if entry and time.monotonic() - entry[0] < TTL:
        cache.move_to_end(key)
        return entry[1]
    cache.pop(key, None)
    return None


def remember(cache, key, data):
    cache[key] = (time.monotonic(), data)
    cache.move_to_end(key)
    while len(cache) > MAX_CACHE:
        cache.popitem(last=False)
    return data


def mapping(v):
    return v if isinstance(v, dict) else {}


def number(v):
    return v if type(v) in (int, float) and 0 <= v <= 10**16 and math.isfinite(v) else None


def numeric_map(v):
    return {k: n for k, val in mapping(v).items() if isinstance(k, str) and len(k) <= 120 and (n := number(val)) is not None}


def clean(v):
    return re.sub(r"§.", "", v)[:160] if isinstance(v, str) else None


class NBT:
    def __init__(self, data):
        self.stream = io.BytesIO(data)
        self.nodes = 0

    def read(self, n):
        if n < 0 or n > MAX_NBT:
            raise ValueError("Invalid NBT length")
        b = self.stream.read(n)
        if len(b) != n:
            raise ValueError("Truncated NBT")
        return b

    def unpack(self, fmt):
        return struct.unpack(">" + fmt, self.read(struct.calcsize(">" + fmt)))[0]

    def string(self):
        return self.read(self.unpack("H")).decode("utf-8", errors="replace")

    def count(self):
        n = self.unpack("i")
        if not 0 <= n <= 100000:
            raise ValueError("Invalid NBT count")
        return n

    def tag(self, t, depth=0):
        self.nodes += 1
        if self.nodes > 150000 or depth > 48:
            raise ValueError("NBT nesting limit")
        if t in (1, 2, 3, 4, 5, 6):
            return self.unpack({1:"b", 2:"h", 3:"i", 4:"q", 5:"f", 6:"d"}[t])
        if t == 8:
            return self.string()
        if t in (7, 11, 12):
            self.read(self.count() * {7:1, 11:4, 12:8}[t])
            return None
        if t == 9:
            kind, count = self.unpack("B"), self.count()
            return [self.tag(kind, depth+1) for _ in range(count)]
        if t == 10:
            out = {}
            while (kind := self.unpack("B")) != 0:
                name = self.string()
                out[name] = self.tag(kind, depth+1)
            return out
        raise ValueError("Unknown NBT tag")


def decode_inventory(blob):
    """Return observed SkyBlock IDs only, with unresolved slots counted separately."""
    if not isinstance(blob, dict) or not isinstance(blob.get("data"), str):
        return {"status":"unavailable", "items":[], "unresolved":0}
    try:
        encoded = blob["data"]
        if len(encoded) > MAX_NBT * 2:
            raise ValueError("Encoded data too large")
        with gzip.GzipFile(fileobj=io.BytesIO(base64.b64decode(encoded, validate=True))) as gz:
            raw = gz.read(MAX_NBT + 1)
        if len(raw) > MAX_NBT:
            raise ValueError("NBT too large")
        parser = NBT(raw)
        if parser.unpack("B") != 10:
            raise ValueError("Invalid root")
        parser.string()
        slots = parser.tag(10).get("i")
        if not isinstance(slots, list):
            raise ValueError("No item list")
        items, unresolved = [], 0
        for slot in slots:
            if not slot or not isinstance(slot, dict):
                continue
            tag = mapping(slot.get("tag"))
            item_id = mapping(tag.get("ExtraAttributes")).get("id")
            count = slot.get("Count")
            if not isinstance(item_id, str) or not ID.fullmatch(item_id) or type(count) is not int or not 1 <= count <= 127:
                unresolved += 1
                continue
            items.append({"id":item_id, "count":count, "name":clean(mapping(tag.get("display")).get("Name")) or item_id})
        return {"status":"partial" if unresolved else "observed", "items":items, "unresolved":unresolved}
    except (ValueError, OSError, EOFError, struct.error, OverflowError):
        return {"status":"invalid", "items":[], "unresolved":0}


def strings(value):
    return sorted({v for v in value if isinstance(v, str) and 0 < len(v) <= 120}) if isinstance(value, list) else None


def tree_experience(tree, aliases):
    # Current skill-tree IDs may differ in case and underscore spelling.
    normalized = {re.sub(r"[^a-z0-9]", "", k.lower()): v for k,v in numeric_map(tree).items()}
    return next((normalized[k] for k in aliases if k in normalized), None)


def summarize_garden(raw):
    garden = mapping(raw.get("garden"))
    if not garden:
        return {"status":"unavailable"}
    commissions = mapping(garden.get("commission_data"))
    return {"status":"observed", "xp":number(garden.get("garden_experience")),
            "plots":strings(garden.get("unlocked_plots_ids")),
            "visitors_completed":number(commissions.get("total_completed")),
            "unique_visitors":number(commissions.get("unique_npcs_served")),
            "visits":numeric_map(commissions.get("visits")),
            "completed":numeric_map(commissions.get("completed")),
            "crops":numeric_map(garden.get("resources_collected")),
            "crop_upgrades":numeric_map(garden.get("crop_upgrade_levels")),
            "composter_upgrades":numeric_map(mapping(garden.get("composter_data")).get("upgrades")),
            "garden_upgrades":numeric_map(garden.get("garden_upgrades"))}


def summarize(profile, uuid):
    member = mapping(mapping(profile.get("members")).get(uuid))
    player = mapping(member.get("player_data"))
    inventory = mapping(member.get("inventory"))
    compartments = {label:decode_inventory(inventory.get(key)) for label,key in {
        "main":"inv_contents","armor":"inv_armor","equipment":"equipment_contents",
        "ender_chest":"ender_chest_contents","wardrobe":"wardrobe_contents","personal_vault":"personal_vault_contents"}.items()}
    compartments["accessories"] = decode_inventory(mapping(inventory.get("bag_contents")).get("talisman_bag"))
    backpacks = inventory.get("backpack_contents")
    if isinstance(backpacks,dict):
        for slot, blob in list(backpacks.items())[:100]:
            if isinstance(slot,str) and slot.isdigit() and len(slot) <= 3:
                compartments["backpack_"+slot] = decode_inventory(blob)
    compartments["rift_main"] = decode_inventory(mapping(mapping(member.get("rift")).get("inventory")).get("inv_contents"))
    sacks = inventory.get("sacks_counts")
    if not isinstance(sacks, dict):
        sacks = member.get("sack_counts")
    sack_counts = {k:v for k,v in numeric_map(sacks).items() if ID.fullmatch(k) and type(v) is int and v > 0}
    counts = dict(sack_counts)
    for item in compartments["main"]["items"]:
        counts[item["id"]] = counts.get(item["id"], 0) + item["count"]
    pets = mapping(member.get("pets_data")).get("pets")
    safe_pets = None if not isinstance(pets,list) else [
        {"type":clean(p.get("type")), "tier":clean(p.get("tier")), "xp":number(p.get("exp")), "active":p.get("active") is True}
        for p in pets if isinstance(p,dict)]
    slayers = mapping(mapping(member.get("slayer")).get("slayer_bosses"))
    dungeons = mapping(member.get("dungeons"))
    cata = mapping(mapping(dungeons.get("dungeon_types")).get("catacombs"))
    mining = mapping(member.get("mining_core"))
    powers = mapping(member.get("accessory_bag_storage"))
    trees = mapping(mapping(member.get("skill_tree")).get("experience"))
    hotm = tree_experience(trees, ("hotm","mining","heartofthemountain","miningcore"))
    if hotm is None:
        hotm = number(mining.get("experience"))
    hotf = tree_experience(trees, ("hotf","foraging","heartoftheforest"))
    rift = mapping(member.get("rift"))
    gallery = mapping(rift.get("gallery")).get("secured_trophies")
    trophies = None if not isinstance(gallery,list) else sorted({v["type"] for v in gallery if isinstance(v,dict) and isinstance(v.get("type"),str) and len(v["type"]) <= 120})
    bestiary = mapping(member.get("bestiary")).get("kills")
    garden = mapping(member.get("garden_player_data"))
    skill_names = {"combat","farming","fishing","mining","foraging","enchanting","alchemy","carpentry","runecrafting","taming","social","hunting"}
    crafted = player.get("crafted_generators")
    return {
        "id":profile["profile_id"], "name":clean(profile.get("cute_name")) or "Unnamed",
        "mode":clean(profile.get("game_mode")) or "normal", "selected":profile.get("selected") is True,
        "skills":{k[6:].lower():v for k,v in numeric_map(player.get("experience")).items() if k.startswith("SKILL_") and k[6:].lower() in skill_names},
        "skyblock_xp":number(mapping(member.get("leveling")).get("experience")),
        "purse":number(mapping(member.get("currencies")).get("coin_purse")),
        "highest_magical_power":number(powers.get("highest_magical_power")), "selected_power":clean(powers.get("selected_power")),
        "unique_minion_tiers":len(strings(crafted)) if isinstance(crafted,list) else None,
        "crafted_minions":strings(crafted),
        "unlocked_powers":strings(powers.get("unlocked_powers")),
        "bag_upgrades":number(powers.get("bag_upgrades_purchased")),
        "skill_tree_xp":numeric_map(trees), "hotf_xp":hotf,
        "bestiary":numeric_map(bestiary) if isinstance(bestiary,dict) else None,
        "rift":{"trophies":trophies,"enigma_souls":strings(mapping(rift.get("enigma")).get("found_souls")),
                "killed_eyes":strings(mapping(rift.get("wither_cage")).get("killed_eyes")),
                "grubber_stacks":number(mapping(rift.get("castle")).get("grubber_stacks"))},
        "garden_player":{"copper":number(garden.get("copper")), "discovered_crops":strings(garden.get("discovered_greenhouse_crops")),
                         "analyzed_crops":strings(garden.get("analyzed_greenhouse_crops"))},
        "coverage":{"backpacks": "observed" if isinstance(backpacks,dict) else "unavailable",
                    "slayers":"observed" if isinstance(mapping(member.get("slayer")).get("slayer_bosses"),dict) else "unavailable"},
        "slayers":{k:{"xp":number(v.get("xp")), "kills":{a:b for a,b in numeric_map(v).items() if a.startswith("boss_kills_tier_")}} for k,v in slayers.items() if isinstance(v,dict)},
        "catacombs":{"xp":number(cata.get("experience")), "completions":numeric_map(cata.get("tier_completions")), "classes":{k:number(v.get("experience")) for k,v in mapping(dungeons.get("player_classes")).items() if isinstance(v,dict)}},
        "mining":{"hotm_xp":hotm, **{k:number(mining.get(k)) for k in ("powder_mithril_total","powder_gemstone_total","powder_glacite_total")}},
        "collections":numeric_map(member.get("collection")) if isinstance(member.get("collection"),dict) else None,
        "pets":safe_pets, "inventory":{"compartments":compartments,"sacks_status":"observed" if isinstance(sacks,dict) else "unavailable","counts":counts},
    }


def configured():
    return os.environ.get("HYPIXEL_API_KEY","").strip()


@router.get("/status")
def status(response: Response):
    response.headers["Cache-Control"] = "no-store"
    return {"configured":bool(configured()),"cache_seconds":TTL,"read_only":True}


@router.post("/lookup")
def lookup(body: Lookup, response: Response):
    response.headers["Cache-Control"] = "no-store"
    key = configured()
    if not key:
        raise HTTPException(503, "Configure HYPIXEL_API_KEY on the server first.")
    player = body.player.strip()
    if not (UUID.fullmatch(player) or NAME.fullmatch(player)):
        raise HTTPException(400, "Enter a valid Minecraft Java username or UUID.")
    with _lock:
        if UUID.fullmatch(player):
            uuid, name = player.replace("-","").lower(), None
        else:
            pair = cached(_aliases, player.lower())
            if pair is None:
                data = fetch("https://api.mojang.com/users/profiles/minecraft/" + player)
                if not isinstance(data.get("id"),str) or not UUID.fullmatch(data["id"]):
                    raise HTTPException(404,"Minecraft username not found.")
                pair = remember(_aliases,player.lower(),(data["id"].replace("-","").lower(),clean(data.get("name")) or player))
            uuid,name = pair
        result = cached(_cache,uuid)
        if result is None:
            raw = fetch("https://api.hypixel.net/v2/skyblock/profiles?" + urlencode({"uuid":uuid}),key)
            if raw.get("success") is not True:
                raise HTTPException(502,"Hypixel could not retrieve player profiles.")
            profiles = [summarize(p,uuid) for p in (raw.get("profiles") or []) if isinstance(p,dict) and isinstance(p.get("profile_id"),str) and UUID.fullmatch(p["profile_id"]) and uuid in mapping(p.get("members"))]
            result = remember(_cache,uuid,{"uuid":uuid,"fetched_at":datetime.now(timezone.utc).isoformat(),"profiles":profiles})
        return {**result,"player":name or uuid}


@router.post("/museum")
def museum(body: MuseumLookup, response: Response):
    response.headers["Cache-Control"] = "no-store"
    key = configured()
    if not key:
        raise HTTPException(503,"Configure HYPIXEL_API_KEY on the server first.")
    if not UUID.fullmatch(body.uuid) or not UUID.fullmatch(body.profile_id):
        raise HTTPException(400,"Invalid profile selection.")
    uuid = body.uuid.replace("-","").lower()
    with _lock:
        result = cached(_cache,uuid)
        if result is None or not any(p["id"] == body.profile_id for p in result["profiles"]):
            raise HTTPException(409,"Look up this player again before requesting museum data.")
        cache_key = (uuid,body.profile_id)
        existing = cached(_museums,cache_key)
        if existing is not None:
            return existing
        raw = fetch("https://api.hypixel.net/v2/skyblock/museum?" + urlencode({"profile":body.profile_id}),key)
        if raw.get("success") is not True:
            raise HTTPException(502,"Hypixel could not retrieve museum data.")
        member = mapping(mapping(raw.get("members")).get(uuid))
        items = member.get("items")
        result = {"status":"observed" if isinstance(items,dict) else "unavailable","fetched_at":datetime.now(timezone.utc).isoformat(),"donations":[k for k in items if isinstance(k,str) and ID.fullmatch(k)] if isinstance(items,dict) else None,
                  "value":number(member.get("value")), "appraisal":member.get("appraisal") if isinstance(member.get("appraisal"),bool) else None,
                  "special_count":len(member["special"]) if isinstance(member.get("special"),list) else None,
                  "borrowed_count":sum(1 for v in items.values() if isinstance(v,dict) and v.get("borrowing") is True) if isinstance(items,dict) else None}
        return remember(_museums,cache_key,result)


@router.post("/garden")
def garden(body: MuseumLookup, response: Response):
    response.headers["Cache-Control"] = "no-store"
    key = configured()
    if not key:
        raise HTTPException(503,"Configure HYPIXEL_API_KEY on the server first.")
    if not UUID.fullmatch(body.uuid) or not UUID.fullmatch(body.profile_id):
        raise HTTPException(400,"Invalid profile selection.")
    uuid = body.uuid.replace("-","").lower()
    with _lock:
        result = cached(_cache,uuid)
        if result is None or not any(p["id"] == body.profile_id for p in result["profiles"]):
            raise HTTPException(409,"Look up this player again before requesting Garden data.")
        cache_key = (uuid,body.profile_id)
        existing = cached(_gardens,cache_key)
        if existing is not None:
            return existing
        raw = fetch("https://api.hypixel.net/v2/skyblock/garden?" + urlencode({"profile":body.profile_id}),key)
        if raw.get("success") is not True:
            raise HTTPException(502,"Hypixel could not retrieve Garden data.")
        result = {**summarize_garden(raw),"fetched_at":datetime.now(timezone.utc).isoformat()}
        return remember(_gardens,cache_key,result)
