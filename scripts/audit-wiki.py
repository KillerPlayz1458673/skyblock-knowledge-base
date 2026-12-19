#!/usr/bin/env python3
"""Read-only production audit. No credentials or upstream API calls."""
import argparse
from collections import Counter
import json
from urllib.request import urlopen

def get(base,path):
    with urlopen(base.rstrip("/")+path,timeout=120) as response:
        return json.load(response)

def audit(base):
    health=get(base,"/api/health")
    links=get(base,"/api/link-audit")
    reference=get(base,"/api/item-reference-audit")
    supplement=get(base,"/api/game/supplement-status")
    world=get(base,"/api/world")
    reasons=Counter()
    candidates=Counter()
    pages=[]
    for p in reference.get("pages",[]):
        if p["source"].startswith("audits/"):
            continue
        issues=p.get("unresolved",[])
        for u in issues:
            reasons[u["reason"]]+=u["occurrences"]
            candidates[(u["reason"],u["name"],tuple(sorted(u.get("candidate_ids", []))))]+=u["occurrences"]
        pages.append({"source":p["source"],"path":p["path"],"mentions":p["mentions"],
                      "review_occurrences":sum(u["occurrences"] for u in issues)})
    routes=[a for r in world["records"] for a in r.get("item_sources",[])]
    return {"health":health,"internal_links":links,
            "reference_summary":{k:v for k,v in reference.items() if k!="pages"},
            "supplement":supplement,"world":{"records":len(world["records"]),"acquisition_routes":len(routes),
            "unique_acquisition_items":len({a["item_id"] for a in routes})},
            "guide_review_by_reason":dict(reasons),
            "highest_priority_pages":sorted(pages,key=lambda p:-p["review_occurrences"])[:20],
            "most_frequent_review_candidates":[{"reason":r,"name":n,"occurrences":c,"candidate_ids":list(ids)}
                    for (r,n,ids),c in candidates.most_common(50)],
            "note":"Review candidates may be non-items. Counts do not establish guide correctness or item-reference recall."}

if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base",default="http://192.168.50.16",help="Wiki base URL")
    args=parser.parse_args()
    print(json.dumps(audit(args.base),indent=2,ensure_ascii=False))
