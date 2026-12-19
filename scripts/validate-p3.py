#!/usr/bin/env python3
"""Read-only deployed world directory and world hierarchy smoke checks."""
import argparse
from collections import Counter
import json
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

def validate(get, expected, all_details=False):
    errors=[]
    records={r["kind"]+"/"+r["id"]:r for r in expected}
    checked=[]
    try:
        directory=get("/api/world")
        live={r["kind"]+"/"+r["id"]:r for r in directory["records"]}
        if set(records)!=set(live):
            errors.append("Directory IDs differ: missing "+str(sorted(set(records)-set(live)))+"; unexpected "+str(sorted(set(live)-set(records))))
        for key in set(records)&set(live):
            if records[key].get("parent")!=live[key].get("parent"):
                errors.append(key+": parent differs from release")
        counts=Counter(r["kind"] for r in expected)
        if {k["kind"]:k["count"] for k in directory["kinds"] if k["count"]}!=dict(counts):
            errors.append("Directory kind counts differ")
    except Exception as exc:
        errors.append("Directory: "+str(exc))
    samples=["locations/golemforge","locations/deep-caverns","locations/jungle-temple","locations/dwarven-mines","locations/dwarven-base-camp","locations/glacite-mineshafts","npcs/odawa","mobs/key-guardian","mobs/goblin"]
    samples += ["locations/mushroom-desert","locations/garden","locations/greenhouse","activities/composting","npcs/carpenter","shops/pesthunter-shop","shops/talbot-shop","locations/backwater-bayou","locations/lotus-atoll","locations/galatea","locations/fusion-house","locations/desert-temple","locations/critter-safari","npcs/safari-manager","shops/swampcut-shop","locations/arachnes-sanctuary","bosses/arachne","npcs/lone-adventurer","mobs/enderman","mobs/seer","locations/crimson-isle","locations/kuudras-hollow"]
    samples=[k for k in samples if k in records]
    if all_details:
        samples=sorted(records)
    unknown=[]
    for key in samples:
        try:
            actual=get("/api/world/"+key)
            target=records[key]
            if actual["kind"]+"/"+actual["id"]!=key:
                raise ValueError("Incorrect record ID")
            if target["kind"]=="locations":
                ancestors=[]
                parent=target.get("parent")
                while parent:
                    ancestors.insert(0,parent)
                    parent=records[parent].get("parent")
                if [r["id"] for r in actual["ancestors"]]!=ancestors:
                    raise ValueError("Ancestor chain differs")
                if {r["id"] for r in actual["children"]}!={k for k,r in records.items() if r.get("parent")==key}:
                    raise ValueError("Child links differ")
            refs={r["id"] for r in actual["related_entries"]}
            if not set(target["related"])<=refs or not refs<=records.keys():
                raise ValueError("Invalid related entries")
            if {e["item_id"] for e in target.get("item_sources",[])}!={e["item_id"] for e in actual["item_sources"]}:
                raise ValueError("Acquisition IDs differ")
            unknown.extend(e["item_id"] for e in actual["item_sources"] if not e["known"])
            if target.get("guide_paths"):
                payload=get("/api/related-guides?"+urlencode({"kind":"world","entity_id":key}))
                found={g["path"] for g in payload["guides"]}
                if not set(target["guide_paths"])<=found:
                    raise ValueError("Curated guide links missing")
            checked.append(key)
        except Exception as exc:
            errors.append(key+": "+str(exc))
    try:
        found=get("/api/world?"+urlencode({"q":"dwarven base camp fossil","kind":"locations"}))
        if "fossil-research-center" not in {r["id"] for r in found["records"]}:
            errors.append("Parent-aware search failed")
    except Exception as exc:
        errors.append("Search: "+str(exc))
    return {"status":"fail" if errors else "review" if unknown else "pass",
            "expected_records":len(records),"details_checked":checked,
            "unresolved_cached_item_ids":sorted(set(unknown)),"errors":errors,
            "scope":"Directory IDs, sampled location hierarchy, related entries, acquisition metadata and search; not visual or in-game validation."}

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base",required=True)
    parser.add_argument("--all",action="store_true",help="Check every record detail, not only representative samples")
    args=parser.parse_args()
    def get(path):
        with urlopen(args.base.rstrip("/")+path,timeout=20) as response:
            return json.load(response)
    expected=json.loads((Path(__file__).resolve().parents[1]/"backend/world_records.json").read_text())
    result=validate(get,expected,args.all)
    print(json.dumps(result,indent=2))
    raise SystemExit(1 if result["status"]=="fail" else 0)
