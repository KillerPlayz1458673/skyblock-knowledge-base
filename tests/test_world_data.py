import sys
from pathlib import Path
import unittest
from types import SimpleNamespace
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"backend"))
from world_data import load_records, acquisition_for, search_records, expand_recipe, validate_hierarchy, location_context
from item_links import ReferenceIndex, Matcher

class WorldTests(unittest.TestCase):
    def setUp(self):
        self.records=load_records()
    def test_acquisition_exact_ids(self):
        routes=acquisition_for(self.records,"ROOKIE_HOE")
        self.assertEqual(len(routes),3)
        self.assertEqual({r["method"] for r in routes},{"Shop purchase","Quest reward"})
        self.assertFalse(acquisition_for(self.records,"ROOKIE"))
        self.assertFalse(acquisition_for(self.records,"ROOKIE_HOE;4"))
    def test_search_alias_and_acquisition(self):
        self.assertEqual(search_records(self.records,"Ice Walker")[0]["id"],"glacite-walker")
        self.assertIn("farm-merchant",[r["id"] for r in search_records(self.records,"rookie hoe","npcs")])
        self.assertEqual(search_records(self.records,"glacite walker","bosses"),[])
    def test_patch_028_records_and_routes(self):
        self.assertEqual(search_records(self.records,"Golemsmith Gabriel")[0]["id"],"golemsmith-gabriel")
        self.assertEqual(acquisition_for(self.records,"PLASMA_NUCLEUS")[0]["world_id"],"bosses/packmaster-soul")
        self.assertEqual(acquisition_for(self.records,"HYDRA_HEART")[0]["world_id"],"mobs/water-hydra")
        self.assertEqual(acquisition_for(self.records,"MASSIVE_DOLPHIN_CHARM")[0]["world_id"],"activities/hub-fishing-challenge")
    def test_existing_recipe_calculation(self):
        result=expand_recipe(self.records,"super-compactor-3000",1)
        self.assertEqual({r["name"]:r["quantity"] for r in result["materials"]},{"Cobblestone":36960,"Redstone Dust":5280})
    def test_related_guides_rank_and_exclude_audits(self):
        index=ReferenceIndex(SimpleNamespace(),None)
        index.refresh=lambda:None
        index.pages={
            "/a/":{"counts":{"X":1},"world_ids":{"mobs/x"},"source":"skills/a.md","path":"/a/","title":"A","profile":"Standard"},
            "/b/":{"counts":{"X":4},"world_ids":set(),"source":"skills/b.md","path":"/b/","title":"B","profile":"Ironman"},
            "/audit/":{"counts":{"X":20},"world_ids":{"mobs/x"},"source":"audits/x.md","path":"/audit/","title":"Audit","profile":"Shared"}}
        self.assertEqual([g["path"] for g in index.related_guides("item","X")],["/b/","/a/"])
        self.assertEqual([g["path"] for g in index.related_guides("world","mobs/x")],["/a/"])

    def test_mining_hierarchy(self):
        lookup={r["kind"]+"/"+r["id"]:r for r in self.records}
        context=location_context(self.records,lookup["locations/deep-caverns"])
        self.assertEqual({r["id"] for r in context["children"]},{"locations/lapis-quarry","locations/redstone-caverns","locations/slimehill","locations/diamond-reserve"})
        self.assertEqual([r["id"] for r in location_context(self.records,lookup["locations/jungle-temple"])["ancestors"]],["locations/crystal-hollows","locations/jungle"])
        self.assertIn("fossil-research-center",[r["id"] for r in search_records(self.records,"dwarven base camp fossil","locations")])
        self.assertEqual(location_context(self.records,lookup["locations/obsidian-sanctuary"])["ancestors"],[])
    def test_invalid_hierarchy(self):
        a={"kind":"locations","id":"a","parent":"locations/b"}
        b={"kind":"locations","id":"b","parent":"locations/a"}
        with self.assertRaisesRegex(ValueError,"cycle"):
            validate_hierarchy([a,b])
        with self.assertRaisesRegex(ValueError,"parent"):
            validate_hierarchy([a])
        with self.assertRaisesRegex(ValueError,"parent"):
            validate_hierarchy([{"kind":"npcs","id":"a","parent":"locations/b"},{"kind":"locations","id":"b"}])
    def test_mining_acquisitions_and_name_conflicts(self):
        self.assertEqual({r["world_id"] for r in acquisition_for(self.records,"JUNGLE_KEY")},{"mobs/key-guardian","npcs/odawa"})
        self.assertEqual(acquisition_for(self.records,"SUSPICIOUS_SCRAP")[0]["world_id"],"locations/glacite-mineshafts")
        self.assertEqual(acquisition_for(self.records,"GOBLIN_EGG")[0]["world_id"],"mobs/goblin")
        matcher=Matcher([{"id":"TEST_BAL","name":"Bal"},{"id":"TEST_SLUDGE","name":"Sludge"}],self.records)
        self.assertEqual([r["id"] for r in matcher.groups["bal"]],["TEST_BAL"])
        self.assertEqual([r["id"] for r in matcher.groups["sludge"]],["TEST_SLUDGE"])
        self.assertEqual(matcher.groups["jungle temple"][0]["world"],"locations/jungle-temple")

    def test_expanded_world_hierarchy(self):
        lookup={r["kind"]+"/"+r["id"]:r for r in self.records}
        for key,ancestors in {
            "locations/fusion-house":["locations/galatea","locations/moonglade-marsh","locations/tangleburg"],
            "locations/desert-temple":["locations/galatea","locations/torrhus-canyon","locations/torrhus-springs","locations/spring-depths"],
            "locations/arachnes-sanctuary":["locations/spiders-den","locations/arachnes-burrow"],
            "locations/greenhouse":["locations/garden"],
            "locations/windmill":["locations/barn"],
        }.items():
            self.assertEqual([r["id"] for r in location_context(self.records,lookup[key])["ancestors"]],ancestors)
        self.assertIn("desert-temple",[r["id"] for r in search_records(self.records,"galatea desert temple","locations")])
        # Separate instances retain related links rather than pretending to be subzones.
        for key in ("locations/critter-safari","locations/kuudras-hollow","locations/lotus-atoll"):
            self.assertEqual(location_context(self.records,lookup[key])["ancestors"],[])

    def test_expanded_acquisition_routes(self):
        for item_id,world_id in {
            "COMPOST":"activities/composting",
            "GREENHOUSE_BLUEPRINT":"npcs/carpenter",
            "DECENT_AXE":"shops/swampcut-shop",
            "PELT_BELT":"shops/talbot-shop",
            "PESTHUNTERS_GLOVES":"shops/pesthunter-shop",
            "CRITTER_CAPSULE":"npcs/safari-manager",
            "SOUL_STRING":"bosses/arachne",
            "DRAGON_SHORTBOW":"mobs/seer",
            "VOID_SWORD":"npcs/lone-adventurer",
        }.items():
            self.assertIn(world_id,{r["world_id"] for r in acquisition_for(self.records,item_id)})
        self.assertEqual(acquisition_for(self.records,"VOID_SWORD")[0]["cost"],"200,000 Coins")

    def test_curated_guide_links_are_valid_and_independent_of_item_snapshot(self):
        from catalog import Catalog
        catalog=Catalog(Path(__file__).resolve().parents[1])
        for r in self.records:
            for path in r.get("guide_paths",[]):
                self.assertIn(path,catalog.by_path)
        index=ReferenceIndex(catalog,None)
        index.refresh=lambda:None
        path="/skills/hunting/activities/critter-safari/"
        self.assertIn(path,[g["path"] for g in index.related_guides("world","locations/critter-safari")])
        index.pages[path]={"counts":{},"world_ids":{"locations/critter-safari"},"source":"skills/hunting/activities/critter-safari.md","path":path,"title":"Safari","profile":"Shared"}
        matches=index.related_guides("world","locations/critter-safari")
        self.assertEqual(len(matches),1)
        self.assertEqual(matches[0]["references"],1)

    def test_bad_guide_links_rejected(self):
        for paths in (["https://example.com/"],["/audits/x/"],["/skills/x/","/skills/x/"],"bad"):
            with self.assertRaisesRegex(ValueError,"guide paths"):
                validate_hierarchy([{"kind":"locations","id":"test","guide_paths":paths}])
