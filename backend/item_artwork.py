"""Resolve existing community-wiki artwork by canonical item name, never generate it."""
import json
import logging
import re
import time
from collections import OrderedDict
from threading import Lock
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen

from fastapi import APIRouter, HTTPException, Query
from game_data import connect, ITEM_CATALOG

router = APIRouter()
log = logging.getLogger(__name__)
WIKI = "https://hypixelskyblock.minecraft.wiki"
MAX_BATCH = 20
VALID_ID = re.compile(r"[A-Za-z0-9_:\-;.]{1,150}")
# Verified existing wiki thumbnails; also useful if the wiki metadata API is down.
SEEDS = {
    "Aspect of the End": WIKI+"/images/thumb/Aspect_of_the_End.png/32px-Aspect_of_the_End.png?65cd4=",
    "Livid Dagger": WIKI+"/images/thumb/Livid_Dagger.png/32px-Livid_Dagger.png?c233a=",
    "Juju Shortbow": WIKI+"/images/thumb/Juju_Shortbow.png/32px-Juju_Shortbow.png?7b43a=",
    "Terminator": WIKI+"/images/thumb/Terminator.png/32px-Terminator.png?4a916=",
    "Hyperion": WIKI+"/images/thumb/Hyperion.png/32px-Hyperion.png?c009d=",
}
# Same-name item variants can have distinct wiki file titles. Never infer
# an alternate look from the display name of the other variant.
VARIANT_TITLES = {
    "RIFT_NECKLACE_INSIDE": "Rift Necklace",
    "RIFT_NECKLACE_OUTSIDE": "Rift Necklace (Outside)",
}
CACHE = OrderedDict()
LOCK = Lock()
RETRY_AFTER = 0.0

def canonical(name):
    name = re.sub(r"§[0-9a-fk-or]", "", str(name), flags=re.I).strip().replace("_", " ")
    # MediaWiki titles are not arbitrary user-supplied URLs or multi-title requests.
    if not name or len(name)>150 or re.search(r"[\x00-\x1f|#\[\]{}<>]", name):
        return None
    return name

def title_key(title):
    return title.replace("_", " ").casefold()

def safe_url(url):
    if not isinstance(url,str):
        return False
    try:
        parts = urlsplit(url)
        return (parts.scheme == "https" and parts.netloc == "hypixelskyblock.minecraft.wiki"
                and parts.path.startswith("/images/") and not parts.fragment
                and not re.search(r'[\x00-\x20"\\]',url))
    except ValueError:
        return False

def fetch_artwork(names):
    # At most 40 exact file titles (MediaWiki's anonymous limit is 50).
    titles = ["File:"+name+"."+ext for name in names for ext in ("png","gif")]
    query = urlencode({"action":"query","format":"json","formatversion":"2",
                       "prop":"imageinfo","iiprop":"url|mime","iiurlwidth":"64",
                       "titles":"|".join(titles),"maxlag":"5"})
    req = Request(WIKI+"/api.php?"+query,headers={
        "User-Agent":"SkyBlock-Atlas/0.4.8 (personal self-hosted wiki; on-demand item image lookup)",
        "Accept":"application/json"})
    with urlopen(req,timeout=8) as response:
        raw=response.read(1024*1024+1)
    if len(raw)>1024*1024:
        raise ValueError("Image metadata response exceeds limit")
    payload=json.loads(raw)
    pages=payload.get("query",{}).get("pages")
    if "error" in payload or not isinstance(pages,list):
        raise ValueError("Wiki image metadata unavailable")
    images={}
    for page in pages:
        info=(page.get("imageinfo") or [{}])[0]
        if info.get("mime") not in ("image/png","image/gif","image/webp"):
            continue
        url=next((u for u in (info.get("thumburl"),info.get("url")) if safe_url(u)),None)
        if url and isinstance(page.get("title"),str):
            images[title_key(page["title"])]=url
    return {name:next((images[k] for k in
                      (title_key("File:"+name+".png"),title_key("File:"+name+".gif"))
                      if k in images),None) for name in names}

def resolve(names):
    global RETRY_AFTER
    names=list(dict.fromkeys(n for n in (canonical(name) for name in names) if n))
    with LOCK:
        now=time.monotonic()
        result={n:SEEDS[n] for n in names if n in SEEDS}
        pending=[]
        for name in names:
            if name in result:
                continue
            cached=CACHE.get(name)
            if cached and cached[0]>now:
                result[name]=cached[1]
                CACHE.move_to_end(name)
            else:
                pending.append(name)
        if pending and now>=RETRY_AFTER:
            try:
                found=fetch_artwork(pending)
            except Exception as exc:
                # Do not turn an upstream outage into permanent missing artwork.
                RETRY_AFTER=time.monotonic()+60
                log.warning("Wiki artwork lookup failed: %s",type(exc).__name__)
            else:
                for name,url in found.items():
                    CACHE[name]=(now+(7*86400 if url else 86400),url)
                    CACHE.move_to_end(name)
                    result[name]=url
                while len(CACHE)>15000:
                    CACHE.popitem(last=False)
        return result

@router.get("/api/item-artwork")
def artwork(ids: list[str]=Query(...,min_length=1,max_length=MAX_BATCH)):
    ids=list(dict.fromkeys(ids))
    if not all(VALID_ID.fullmatch(i) for i in ids):
        raise HTTPException(400,"Invalid item ID")
    with connect() as conn:
        rows=conn.execute("SELECT id,name FROM "+ITEM_CATALOG+" WHERE id=ANY(%s)",(ids,)).fetchall()
    names={r["id"]:canonical(VARIANT_TITLES.get(r["id"],r["name"])) for r in rows}
    found=resolve([name for name in names.values() if name])
    images={i:found[name] for i,name in names.items() if safe_url(found.get(name))}
    return {"source":WIKI,"images":images,
            "unavailable":[i for i in ids if i not in images]}
