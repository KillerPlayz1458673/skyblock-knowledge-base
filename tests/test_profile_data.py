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
        for cache in (p._cache,p._aliases,p._museums):cache.clear()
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
    def test_unconfigured_and_invalid(self):
        with patch.dict(os.environ,{"HYPIXEL_API_KEY":""}):
            self.assertFalse(self.client.get("/api/profile/status").json()["configured"])
            self.assertEqual(self.client.post("/api/profile/lookup",json={"player":UUID}).status_code,503)
        with patch.dict(os.environ,{"HYPIXEL_API_KEY":"test"}):
            self.assertEqual(self.client.post("/api/profile/lookup",json={"player":"../bad"}).status_code,400)

if __name__=="__main__":
    unittest.main()
