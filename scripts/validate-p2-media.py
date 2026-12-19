#!/usr/bin/env python3
"""Bounded live checks for selected recipe records and item artwork metadata."""
import argparse
from collections import Counter
import json
from urllib.parse import urlencode, quote, urlsplit
from urllib.request import urlopen

# Cross-checked against individual Wiki articles and NEU raw records, Dec 19.
# The wiki and NEU disagree on Golden Plate and Drill Motor HOTM requirements;
# these are reported for in-game confirmation rather than asserted here.
RECIPES = {
    "TITANIUM_DRILL_1": (14400, {"DRILL_ENGINE":1,"FUEL_TANK":1,"GOLDEN_PLATE":6,"REFINED_MITHRIL":8,"REFINED_TITANIUM":8}),
    "DRILL_ENGINE": (108000, {"ENCHANTED_IRON_BLOCK":1,"ENCHANTED_REDSTONE_BLOCK":3,"TREASURITE":10,"GOLDEN_PLATE":1}),
    "GOLDEN_PLATE": (21600, {"ENCHANTED_GOLD_BLOCK":2,"REFINED_DIAMOND":1,"GLACITE_JEWEL":5}),
    "FUEL_TANK": (36000, {"ENCHANTED_COAL_BLOCK":2}),
}
ARTWORK = list(RECIPES)+["RIFT_NECKLACE_INSIDE","RIFT_NECKLACE_OUTSIDE","TERMINATOR","GLACITE_CHESTPLATE"]
ABSENT = "P2_VALIDATION_NONEXISTENT_4C6"
WIKI = "https://hypixelskyblock.minecraft.wiki"

def is_wiki_image(url):
    if not isinstance(url,str):
        return False
    parsed=urlsplit(url)
    return parsed.scheme=="https" and parsed.netloc=="hypixelskyblock.minecraft.wiki" and parsed.path.startswith("/images/") and not parsed.fragment

def validate(get):
    errors, review, checked = [], [], {}
    matched={}
    for item_id,(duration, expected) in RECIPES.items():
        try:
            data=get("/api/game/items/"+quote(item_id,safe=""))
            if data.get("item",{}).get("id")!=item_id:
                raise ValueError("incorrect item identity")
            supp=data.get("supplement") or {}
            recipes=supp.get("recipes") or []
            candidates=[]
            for r in recipes:
                if r.get("type")!="forge":
                    continue
                totals=Counter()
                for i in r.get("ingredients",[]):
                    if not i.get("known") or type(i.get("quantity")) is not int or i["quantity"]<=0:
                        raise ValueError("unknown ingredient or invalid quantity")
                    totals[i["id"]]+=i["quantity"]
                if totals==expected and r.get("output_quantity")==1 and r.get("duration_seconds")==duration:
                    candidates.append(r)
            if not candidates:
                raise ValueError("cached Forge recipe differs from reviewed quantity/output/duration")
            matched[item_id]=expected
            checked[item_id]={"name":data["item"].get("name"),"ingredients":expected,"duration_seconds":duration,
                              "community_requirement":supp.get("crafttext")}
        except Exception as exc:
            errors.append(f"{item_id}: {exc}")
    consolidated={}
    if "TITANIUM_DRILL_1" in matched and "DRILL_ENGINE" in matched and "GOLDEN_PLATE" in matched:
        root, motor, plate=[matched[i] for i in ("TITANIUM_DRILL_1","DRILL_ENGINE","GOLDEN_PLATE")]
        plates=root["GOLDEN_PLATE"]+root["DRILL_ENGINE"]*motor["GOLDEN_PLATE"]
        consolidated={"golden_plates":plates,"refined_diamond":plates*plate["REFINED_DIAMOND"],
                      "glacite_jewels":plates*plate["GLACITE_JEWEL"],"enchanted_gold_blocks":plates*plate["ENCHANTED_GOLD_BLOCK"]}
    for item_id, wiki, neu in (("GOLDEN_PLATE",3,2),("DRILL_ENGINE",2,3)):
        review.append(f"{item_id}: wiki HOTM {wiki} vs reviewed NEU HOTM {neu}; inspect actual Forge unlock in game.")
    images={}
    unavailable=[]
    try:
        ids=ARTWORK+[ABSENT]
        result=get("/api/item-artwork?"+urlencode([("ids",i) for i in ids]))
        images=result.get("images",{})
        unavailable=result.get("unavailable",[])
        if result.get("source")!=WIKI or not isinstance(images,dict) or not isinstance(unavailable,list):
            raise ValueError("invalid artwork response")
        if set(images)&set(unavailable) or set(images)|set(unavailable)!=set(ids) or len(unavailable)!=len(set(unavailable)):
            errors.append("artwork available/unavailable partition is inconsistent")
        if ABSENT not in unavailable:
            errors.append("unknown item should be unavailable")
        for item_id,url in images.items():
            if not is_wiki_image(url):
                errors.append(f"{item_id}: invalid artwork URL")
        if all(i in images for i in ("RIFT_NECKLACE_INSIDE","RIFT_NECKLACE_OUTSIDE")) and images["RIFT_NECKLACE_INSIDE"]==images["RIFT_NECKLACE_OUTSIDE"]:
            errors.append("Rift necklace variants incorrectly share artwork")
        for i in unavailable:
            if i!=ABSENT:
                review.append(f"{i}: image unavailable; inspect in browser or retry later.")
    except Exception as exc:
        errors.append(f"artwork: {exc}")
    return {"status":"fail" if errors else "review", "recipes_checked":checked,"x355_consolidated":consolidated,
            "artwork_urls":images,"unavailable":unavailable,"review":review,"errors":errors,
            "scope":"Selected cached recipes and artwork URL metadata only; no image rendering or in-game requirements verified."}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--base",default="http://192.168.50.16")
    args=p.parse_args()
    def get(path):
        with urlopen(args.base.rstrip("/")+path,timeout=30) as r:
            return json.load(r)
    result=validate(get)
    print(json.dumps(result,indent=2,ensure_ascii=False))
    return 1 if result["errors"] else 0

if __name__=="__main__":
    raise SystemExit(main())
