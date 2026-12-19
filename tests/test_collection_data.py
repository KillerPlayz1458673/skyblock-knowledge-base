import sys
from pathlib import Path
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"backend"))
from collection_data import build_browser, collection_keys, collection_key_for_item, GATHERING

def item(id,name,source="hypixel"):
    return {"id":id,"name":name,"source":source}

class CollectionBrowserTests(unittest.TestCase):
    def setUp(self):
        self.definitions={"MINING":{"name":"Mining","items":{
            "COBBLESTONE":{"name":"Cobblestone","maxTiers":2,"tiers":[
                {"tier":2,"amountRequired":100,"unlocks":["Super Compactor 3000 Recipe","Multiple Recipe","Mystery Recipe","A Set Recipes"]},
                {"tier":1,"amountRequired":10,"unlocks":["Cobblestone Minion Recipes","+4 SkyBlock XP"]}]},
            "LOG:2":{"name":"Birch Wood","maxTiers":1,"tiers":[{"tier":1,"amountRequired":50,"unlocks":[]}]},
            "GAP":{"name":"Gap","maxTiers":3,"tiers":[{"tier":2,"amountRequired":20,"unlocks":[]}]},
            "DUP":{"name":"Dup","maxTiers":2,"tiers":[{"tier":1,"amountRequired":10,"unlocks":[]},{"tier":1,"amountRequired":20,"unlocks":[]}]},
            "EMPTY":{"name":"Empty","maxTiers":0,"tiers":[]},
            "MALFORMED":{"name":"Malformed","maxTiers":2,"tiers":[{"tier":True,"amountRequired":10,"unlocks":[]},{"tier":2,"amountRequired":5,"unlocks":[{}]}]}
        }}}
        self.items=[item("COBBLESTONE","Cobblestone"),item("LOG:2","Birch Wood"),
            item("SUPER_COMPACTOR_3000","Super Compactor 3000"),item("MULTIPLE","Multiple"),item("MULTIPLE_ALT","Multiple","neu"),
            item("COBBLESTONE_GENERATOR_1","Cobblestone Minion I","neu"),item("COBBLESTONE_GENERATOR_2","Cobblestone Minion II","neu"),
            item("COBBLESTONE_GENERATOR_12","Cobblestone Minion XII","neu"),item("WRONG_GENERATOR_1","Wrong Minion I","neu")]
        self.world=[{"kind":"locations","id":"coal-mine","name":"Coal Mine","source":"https://hypixelskyblock.minecraft.wiki/w/Coal_Mine","reviewed":"2026-12-19"}]
    def rows(self):
        return {r["id"]:r for r in build_browser(self.definitions,self.items,self.world)[0]["collections"]}
    def test_exact_unique_unlocks_and_minion_family(self):
        row=self.rows()["COBBLESTONE"]
        self.assertTrue(row["thresholds_complete"])
        self.assertEqual([t["tier"] for t in row["tiers"]],[1,2])
        self.assertEqual(row["tiers"][0]["unlocks"][0]["item"]["id"],"COBBLESTONE_GENERATOR_1")
        self.assertEqual(row["tiers"][0]["unlocks"][1]["status"],"bonus")
        rewards=row["tiers"][1]["unlocks"]
        self.assertEqual(rewards[0]["item"]["id"],"SUPER_COMPACTOR_3000")
        self.assertEqual([r["status"] for r in rewards],["item","ambiguous","unlinked","unlinked"])
        self.assertEqual([r["tier"] for r in row["minions"][0]["items"]],[1,2,12])
        self.assertFalse(any(r["id"]=="WRONG_GENERATOR_1" for r in row["minions"][0]["items"]))
    def test_variants_and_unavailable_thresholds(self):
        rows=self.rows()
        self.assertEqual(rows["LOG:2"]["item"]["id"],"LOG:2")
        self.assertFalse(any(rows[k]["thresholds_complete"] for k in ("GAP","DUP","EMPTY","MALFORMED")))
        self.assertIsNone(rows["EMPTY"]["max_tiers"])
        self.assertIn("LOG:2",collection_keys(self.definitions))
    def test_reviewed_neu_variant_alias_only(self):
        self.items=[item("LOG-2","Birch Log","neu"),item("GAP-1","Wrong variant","neu")]
        rows=self.rows()
        self.assertEqual(rows["LOG:2"]["item"]["id"],"LOG-2")
        self.assertEqual(rows["LOG:2"]["item"]["match_basis"],"reviewed NEU ID alias")
        self.assertEqual(collection_key_for_item(self.definitions,"LOG-2"),"LOG:2")
        self.assertIsNone(collection_key_for_item(self.definitions,"GAP-1"))
        self.assertIsNone(rows["GAP"]["item"])
    def test_curated_gathering_and_no_inferred_credit(self):
        row=self.rows()["COBBLESTONE"]
        self.assertEqual(row["sources"][0]["id"],"locations/coal-mine")
        self.assertEqual(row["sources"][0]["method"],"Gathering location")
        self.assertEqual(len(row["sources"]),1)
        self.assertIn("/skills/mining/",[g["path"] for g in row["guides"]])
    def test_gathering_links_exist_in_release(self):
        import json
        world=json.loads((Path(__file__).resolve().parents[1]/"backend/world_records.json").read_text())
        keys={r["kind"]+"/"+r["id"] for r in world}
        self.assertTrue(all(k in keys for refs in GATHERING.values() for k in refs))
