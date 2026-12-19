import importlib.util
from pathlib import Path
from collections import Counter
from urllib.parse import urlsplit, parse_qs
import json
import unittest

ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location("p3",ROOT/"scripts/validate-p3.py")
p3=importlib.util.module_from_spec(spec)
spec.loader.exec_module(p3)
ROWS=json.loads((ROOT/"backend/world_records.json").read_text())
KEYS={r["kind"]+"/"+r["id"]:r for r in ROWS}

def fixture(url):
    parsed=urlsplit(url)
    if parsed.path=="/api/world":
        if parsed.query:
            return {"records":[KEYS["locations/fossil-research-center"]]}
        return {"records":ROWS,"kinds":[{"kind":k,"count":v} for k,v in Counter(r["kind"] for r in ROWS).items()]}
    if parsed.path=="/api/related-guides":
        key=parse_qs(parsed.query)["entity_id"][0]
        return {"guides":[{"path":p} for p in KEYS[key].get("guide_paths",[])]}
    key=parsed.path.removeprefix("/api/world/")
    r=KEYS[key]
    ancestors=[]
    parent=r.get("parent")
    while parent:
        ancestors.insert(0,{"id":parent})
        parent=KEYS[parent].get("parent")
    return {**r,"ancestors":ancestors,"children":[{"id":k} for k,v in KEYS.items() if v.get("parent")==key],
            "related_entries":[{"id":k} for k in r["related"]],
            "item_sources":[{**e,"known":True} for e in r.get("item_sources",[])]}

class ValidatorTests(unittest.TestCase):
    def test_all_details(self):
        result=p3.validate(fixture,ROWS,True)
        self.assertEqual(result["status"],"pass")
        self.assertEqual(len(result["details_checked"]),len(ROWS))
    def test_missing_curated_guide(self):
        def get(url):
            if url.startswith("/api/related-guides"):
                return {"guides":[]}
            return fixture(url)
        self.assertEqual(p3.validate(get,ROWS)["status"],"fail")
    def test_unknown_cached_item_needs_review(self):
        def get(url):
            d=fixture(url)
            if url.endswith("/npcs/lone-adventurer"):
                for item in d["item_sources"]:
                    item["known"]=False
            return d
        self.assertEqual(p3.validate(get,ROWS)["status"],"review")
