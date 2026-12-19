import io
import json
import sys
from pathlib import Path
import unittest
from unittest.mock import MagicMock, patch

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"backend"))
import item_artwork as a
from item_links import Matcher, annotate

class ArtworkTests(unittest.TestCase):
    def setUp(self):
        a.CACHE.clear()
        a.RETRY_AFTER=0

    def test_exact_file_lookup_and_safety(self):
        url=a.WIKI+"/images/thumb/Glacite_Chestplate.png/64px-Glacite_Chestplate.png"
        payload={"query":{"pages":[
            {"title":"File:Glacite Chestplate.png","imageinfo":[{"mime":"image/png","thumburl":url}]},
            {"title":"File:Wrong Item.png","imageinfo":[{"mime":"image/png","url":"https://other.example/images/wrong.png"}]},
            {"title":"File:Missing Item.gif","missing":True}
        ]}}
        with patch.object(a,"urlopen",return_value=io.BytesIO(json.dumps(payload).encode())) as call:
            result=a.fetch_artwork(["Glacite Chestplate","Wrong Item","Missing Item"])
            self.assertEqual(result,{"Glacite Chestplate":url,"Wrong Item":None,"Missing Item":None})
            self.assertIn("prop=imageinfo",call.call_args.args[0].full_url)
        self.assertFalse(a.safe_url(a.WIKI+".evil.example/images/file.png"))
        self.assertIsNone(a.canonical("Item|File:Other.png"))

    def test_cache_distinguishes_missing_and_failure(self):
        with patch.object(a,"fetch_artwork",return_value={"No image":None}) as fetch:
            self.assertEqual(a.resolve(["No image"]),{"No image":None})
            self.assertEqual(a.resolve(["No image"]),{"No image":None})
            fetch.assert_called_once()
        with patch.object(a,"fetch_artwork",side_effect=TimeoutError()):
            self.assertEqual(a.resolve(["Another item"]),{})
        self.assertNotIn("Another item",a.CACHE)
        self.assertIn("Aspect of the End",a.resolve(["Aspect of the End"]))

    def test_set_artwork_is_not_a_fake_item_reference(self):
        m=Matcher([{"id":"GLACITE_CHESTPLATE","name":"Glacite Chestplate","rarity":"EPIC"}])
        html,counts,issues=annotate("<td>Glacite Armor and Glacite Chestplate</td>",m)
        self.assertIn('data-artwork-id="GLACITE_CHESTPLATE"',html)
        self.assertIn("Armor set preview: Glacite Chestplate",html)
        self.assertEqual(counts,{"GLACITE_CHESTPLATE":1})
        self.assertEqual(issues,[])
        html,counts,_=annotate("<p>Glacite Armor</p>",Matcher([]))
        self.assertNotIn("data-artwork-id",html)
        self.assertEqual(counts,{})

    def test_variant_titles_and_missing_partition(self):
        inside = a.WIKI + "/images/Rift_Necklace.png"
        outside = a.WIKI + "/images/Rift_Necklace_(Outside).png"
        ids = ["RIFT_NECKLACE_INSIDE","RIFT_NECKLACE_OUTSIDE","MISSING","ABSENT"]
        with patch.object(a,"connect") as conn, patch.object(a,"resolve",return_value={
            "Rift Necklace":inside,"Rift Necklace (Outside)":outside,"Missing":None,
        }) as resolve:
            conn.return_value.__enter__.return_value.execute.return_value.fetchall.return_value = [
                {"id":i,"name":name} for i,name in zip(ids,["Rift Necklace","Rift Necklace","Missing"])]
            result=a.artwork(ids)
            self.assertEqual(result["images"],dict(zip(ids[:2],[inside,outside])))
            self.assertEqual(result["unavailable"],ids[2:])
            self.assertIn("Rift Necklace (Outside)",resolve.call_args.args[0])
