#!/usr/bin/env python3
"""Read-only cross-check of the deployed collection browser and its source snapshot."""
import argparse
import json
from urllib.parse import quote
from urllib.request import urlopen

def validate(get, item_limit=12):
    errors=[]
    raw=get("/api/game/collections")
    browser=get("/api/game/collection-browser")
    if raw["fetched_at"]!=browser["fetched_at"]:
        return {"status":"review","errors":[],"note":"Collection snapshot changed between requests; rerun validator."}
    expected={(g,k):v for g,cat in raw["collections"].items() for k,v in cat.get("items",{}).items()}
    records=[(g["id"],r) for g in browser["groups"] for r in g["collections"]]
    actual={(g,r["id"]):r for g,r in records}
    if set(actual)!=set(expected) or len(actual)!=len(records):
        errors.append("Collection IDs differ from the source snapshot or are duplicated")
    item_ids=set()
    linked=unlinked=tiers=partial=0
    for key in set(actual)&set(expected):
        r=actual[key]; definition=expected[key]
        if not r["thresholds_complete"]:
            partial+=1
        if r["thresholds_complete"]:
            expected_tiers=sorted(definition["tiers"],key=lambda t:t["tier"])
            normalized=[{"tier":t["tier"],"amountRequired":t["amountRequired"],"unlocks":[u["label"] for u in t["unlocks"]]} for t in r["tiers"]]
            if normalized!=[{k:t[k] for k in ("tier","amountRequired","unlocks")} for t in expected_tiers]:
                errors.append(str(key)+": threshold or unlock text differs")
        if r["item"]:
            item_ids.add(r["item"]["id"])
        for t in r["tiers"]:
            tiers+=1
            for u in t["unlocks"]:
                if u.get("item"):
                    item_ids.add(u["item"]["id"]); linked+=1
                elif u.get("status")!="bonus":
                    unlinked+=1
        for family in r["minions"]:
            item_ids.update(i["id"] for i in family["items"])
    checked=[]
    for item_id in sorted(item_ids)[:item_limit]:
        try:
            item=get("/api/game/items/"+quote(item_id,safe=""))
            if item["item"]["id"]!=item_id:
                raise ValueError("Item identity differs")
            checked.append(item_id)
        except Exception as exc:
            errors.append(item_id+": "+str(exc))
    return {"status":"fail" if errors else "review" if partial else "pass","collections":len(actual),"tiers":tiers,
            "item_linked_unlocks":linked,"unlinked_non_bonus_labels":unlinked,"partial_threshold_sequences":partial,
            "sampled_items":checked,"errors":errors,
            "scope":"Cached API identity, thresholds, unlock text and sampled item routes; unlinked labels may be non-item perks. Not gameplay or frontend validation."}

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base",required=True)
    parser.add_argument("--item-limit",type=int,default=12,choices=range(1,101))
    args=parser.parse_args()
    def get(path):
        with urlopen(args.base.rstrip("/")+path,timeout=30) as response:
            return json.load(response)
    try:
        result=validate(get,args.item_limit)
    except Exception as exc:
        result={"status":"fail","errors":[str(exc)]}
    print(json.dumps(result,indent=2))
    raise SystemExit(1 if result["status"]=="fail" else 0)
