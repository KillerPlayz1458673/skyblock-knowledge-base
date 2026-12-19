import base64
import gzip
import os
import struct
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"backend"))
from fastapi import FastAPI
from fastapi.testclient import TestClient
import profile_data as p

UUID = "a"*32
PROFILE = "b"*32

def string(value):
    raw=value.encode()
    return struct.pack(">H",len(raw))+raw

def compound(name,value):
    return b'\x0a'+string(name)+value+b'\x00'

def inventory():
    item=b'\x01'+string("Count")+b'\x03'+compound("tag",compound("ExtraAttributes",b'\x08'+string("id")+string("ENCHANTED_IRON"))+compound("display",b'\x08'+string("Name")+string("Enchanted Iron")))+b'\x00'
    raw=compound("",b'\x09'+string("i")+b'\x0a'+struct.pack(">i",1)+item)
    return {"data":base64.b64encode(gzip.compress(raw)).decode()}

class ProfileTest(unittest.TestCase):
    def setUp(self):
        for cache in (p._cache,p._aliases,p._museums,p._gardens):cache.clear()
        app=FastAPI()
        app.include_router(p.router)
        self.client=TestClient(app)
    def test_inventory(self):
        result=p.decode_inventory(inventory())
        self.assertEqual(result["status"],"observed")
        self.assertEqual(result["items"][0]["count"],3)
        self.assertEqual(p.decode_inventory({"data":"broken!"})["status"],"invalid")
        self.assertEqual(p.decode_inventory(None)["status"],"unavailable")
    def test_summary(self):
        member={"inventory":{"inv_contents":inventory(),"sacks_counts":{"ENCHANTED_IRON":10}},"player_data":{"experience":{"SKILL_MINING":1000}},"leveling":{"experience":1500}}
        result=p.summarize({"profile_id":PROFILE,"members":{UUID:member}},UUID)
        self.assertEqual(result["inventory"]["counts"],{"ENCHANTED_IRON":13})
        self.assertEqual(result["skills"],{"mining":1000})
        self.assertIsNone(result["highest_magical_power"])
        self.assertIsNone(result["collections"])
        self.assertEqual(result["inventory"]["compartments"]["armor"]["status"],"unavailable")
    def test_lookup_cache_and_museum(self):
        profile={"profile_id":PROFILE,"members":{UUID:{"leveling":{"experience":10}},"c"*32:{"secret":"not returned"}}}
        with patch.dict(os.environ,{"HYPIXEL_API_KEY":"test"}), patch.object(p,"fetch",side_effect=[{"id":UUID,"name":"TestPlayer"},{"success":True,"profiles":[profile]},{"success":True,"members":{UUID:{"items":{"ENCHANTED_IRON":{}}},"c"*32:{"items":{"SECRET":{}}}}}]) as fetch:
            r=self.client.post("/api/profile/lookup",json={"player":"TestPlayer"})
            self.assertEqual(r.status_code,200)
            self.assertEqual(r.headers["cache-control"],"no-store")
            self.assertNotIn("secret",r.text)
            self.assertEqual(self.client.post("/api/profile/lookup",json={"player":UUID}).status_code,200)
            self.assertEqual(fetch.call_count,2)
            r=self.client.post("/api/profile/museum",json={"uuid":UUID,"profile_id":PROFILE})
            self.assertEqual(r.json()["donations"],["ENCHANTED_IRON"])
            self.assertEqual(self.client.post("/api/profile/museum",json={"uuid":UUID,"profile_id":"d"*32}).status_code,409)
    def test_extended_summary(self):
        member={"inventory":{"inv_contents":inventory(),"backpack_contents":{"0":inventory(),"1":{"data":"broken"}},"sacks_counts":{"ENCHANTED_IRON":10},"wardrobe_contents":inventory()},
                "player_data":{"experience":{"SKILL_MINING":1000,"SKILL_FORAGING_EXTRA_LEVEL_CAP":2},"crafted_generators":["COBBLESTONE_1","COBBLESTONE_1","COAL_1"]},
                "skill_tree":{"experience":{"heart_of_the_mountain":37000,"foraging":12000}},
                "garden_player_data":{"copper":42,"discovered_greenhouse_crops":["a","b"]},
                "bestiary":{"kills":{"ZOMBIE":10}},
                "rift":{"gallery":{"secured_trophies":[{"type":"TEST"}]},"enigma":{"found_souls":["one"]}},
                "accessory_bag_storage":{"unlocked_powers":["pretty"],"bag_upgrades_purchased":2}}
        result=p.summarize({"profile_id":PROFILE,"members":{UUID:member}},UUID)
        self.assertEqual(result["inventory"]["counts"],{"ENCHANTED_IRON":13})
        self.assertEqual(result["inventory"]["compartments"]["backpack_0"]["items"][0]["count"],3)
        self.assertEqual(result["inventory"]["compartments"]["backpack_1"]["status"],"invalid")
        self.assertEqual(result["inventory"]["compartments"]["wardrobe"]["status"],"observed")
        self.assertEqual(result["mining"]["hotm_xp"],37000)
        self.assertEqual(result["hotf_xp"],12000)
        self.assertEqual(result["crafted_minions"],["COAL_1","COBBLESTONE_1"])
        self.assertEqual(result["skills"],{"mining":1000})
        self.assertEqual(result["bestiary"],{"ZOMBIE":10})
        self.assertEqual(result["rift"]["trophies"],["TEST"])
        self.assertEqual(result["garden_player"]["copper"],42)
        self.assertEqual(result["unlocked_powers"],["pretty"])
    def test_garden_requires_previous_lookup_and_caches(self):
        profile={"profile_id":PROFILE,"members":{UUID:{}}}
        payload={"success":True,"garden":{"garden_experience":500,"unlocked_plots_ids":["plot_1"],"commission_data":{"total_completed":3,"completed":{"jerry":3}},"resources_collected":{"WHEAT":1000},"crop_upgrade_levels":{"WHEAT":2}}}
        with patch.dict(os.environ,{"HYPIXEL_API_KEY":"test"}), patch.object(p,"fetch",side_effect=[{"success":True,"profiles":[profile]},payload]) as fetch:
            body={"uuid":UUID,"profile_id":PROFILE}
            self.assertEqual(self.client.post("/api/profile/garden",json=body).status_code,409)
            self.assertEqual(self.client.post("/api/profile/lookup",json={"player":UUID}).status_code,200)
            result=self.client.post("/api/profile/garden",json=body)
            self.assertEqual(result.json()["xp"],500)
            self.assertEqual(result.json()["crops"],{"WHEAT":1000})
            self.assertEqual(result.json()["visitors_completed"],3)
            self.assertEqual(self.client.post("/api/profile/garden",json=body).json(),result.json())
            self.assertEqual(fetch.call_count,2)
    def test_missing_fields_remain_unknown(self):
        result=p.summarize({"profile_id":PROFILE,"members":{UUID:{}}},UUID)
        self.assertIsNone(result["mining"]["hotm_xp"])
        self.assertIsNone(result["crafted_minions"])
        self.assertIsNone(result["bestiary"])
        self.assertEqual(result["coverage"]["backpacks"],"unavailable")
        self.assertEqual(p.summarize_garden({}),{"status":"unavailable"})
    def test_unconfigured_and_invalid(self):
        with patch.dict(os.environ,{"HYPIXEL_API_KEY":""}):
            self.assertFalse(self.client.get("/api/profile/status").json()["configured"])
            self.assertEqual(self.client.post("/api/profile/lookup",json={"player":UUID}).status_code,503)
        with patch.dict(os.environ,{"HYPIXEL_API_KEY":"test"}):
            self.assertEqual(self.client.post("/api/profile/lookup",json={"player":"../bad"}).status_code,400)

if __name__=="__main__":
    unittest.main()
