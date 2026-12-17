import sys
from pathlib import Path
import unittest
from unittest.mock import MagicMock, patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"backend"))
from neu_data import normalize, parse_recipes, lookup
from game_data import item
from fastapi import HTTPException

class SupplementTests(unittest.TestCase):
    def test_legacy_grid(self):
        data=normalize({"internalname":"TEST","displayname":"§9Test","lore":["§9§lRARE SWORD"],"recipe":{"A1":"A:16","B1":"A:16","C1":"B:1"}})
        self.assertEqual(data["name"],"Test")
        self.assertEqual(data["rarity"],"RARE")
        self.assertEqual(data["recipes"],[{"type":"crafting","output_quantity":None,"ingredients":[{"id":"A","quantity":32},{"id":"B","quantity":1}]}])

    def test_typed_alternatives_and_forge(self):
        raw={"internalname":"TEST","recipes":[
            {"type":"crafting","A1":"A:32","B1":"A:32","count":2,"overrideOutputId":"TEST"},
            {"type":"forge","inputs":["B:1","PET;4:2"],"duration":21600,"count":1},
            {"type":"crafting","A1":"WRONG:1","overrideOutputId":"OTHER","count":1},
            {"type":"npc_shop","inputs":["COINS:100"]}]}
        recipes=normalize(raw)["recipes"]
        self.assertEqual(len(recipes),2)
        self.assertEqual(recipes[0]["ingredients"],[{"id":"A","quantity":64}])
        self.assertEqual(recipes[0]["output_quantity"],2)
        self.assertEqual(recipes[1]["duration_seconds"],21600)
        self.assertEqual(recipes[1]["ingredients"][1]["id"],"PET;4")

    def test_invalid_inputs_are_not_partial_recipes(self):
        for value in ("X:0","X:-1","X:100001","X:²","X:","bad id:1",None):
            self.assertEqual(parse_recipes({"recipe":{"A1":"OK:1","B1":value}},"TEST"),[])
        self.assertIsNone(normalize({"internalname":"bad/id"}))

    def test_lookup_existing_legacy_snapshot(self):
        conn=MagicMock()
        conn.execute.side_effect=[
            MagicMock(**{"fetchone.return_value":{"data":{"ingredients":[{"id":"A","quantity":2},{"id":"PET;4","quantity":1}]}}}),
            MagicMock(**{"fetchall.return_value":[{"id":"A","name":"Official A"}]}),
            MagicMock(**{"fetchall.return_value":[{"id":"PET;4","name":"§6Pet"}]}),
            MagicMock(**{"fetchone.return_value":{"fetched_at":"snapshot"}})]
        data=lookup(conn,"TEST")
        self.assertEqual(data["recipes"][0]["ingredients"][1]["name"],"Pet")
        self.assertTrue(data["recipes"][0]["ingredients"][1]["known"])

    @patch("game_data.connect")
    @patch("neu_data.lookup")
    def test_community_detail_is_not_official(self, lookup_mock, connect_mock):
        lookup_mock.return_value={"displayname":"§6Pet","lore":["§6§lLEGENDARY PET"],"material":"head"}
        conn=connect_mock.return_value.__enter__.return_value
        conn.execute.side_effect=[MagicMock(**{"fetchone.return_value":None}),MagicMock(**{"fetchone.return_value":None}),MagicMock(**{"fetchall.return_value":[]}),MagicMock(**{"fetchall.return_value":[]})]
        result=item("PET;4")
        self.assertEqual(result["source"],"neu")
        self.assertEqual(result["item"]["tier"],"LEGENDARY")
        self.assertNotIn("stats",result["item"])

    @patch("game_data.connect")
    @patch("neu_data.lookup",return_value=None)
    def test_missing_item(self,lookup_mock,connect_mock):
        connect_mock.return_value.__enter__.return_value.execute.return_value.fetchone.return_value=None
        with self.assertRaises(HTTPException) as exc:
            item("UNKNOWN")
        self.assertEqual(exc.exception.status_code,404)
