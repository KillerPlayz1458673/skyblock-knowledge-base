import importlib.util
from pathlib import Path
import unittest

spec=importlib.util.spec_from_file_location("media",Path(__file__).resolve().parents[1]/"scripts"/"validate-p2-media.py")
m=importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

def fixture(path):
    if path.startswith("/api/item-artwork"):
        return {"source":m.WIKI,"images":{i:m.WIKI+"/images/"+i+".png" for i in m.ARTWORK},"unavailable":[m.ABSENT]}
    i=path.rsplit("/",1)[-1]
    duration,ingredients=m.RECIPES[i]
    return {"item":{"id":i},"supplement":{"recipes":[{"type":"forge","output_quantity":1,"duration_seconds":duration,
            "ingredients":[{"id":k,"quantity":v,"known":True} for k,v in ingredients.items()]}]}}

class MediaValidatorTests(unittest.TestCase):
    def test_matching_recipes_and_artwork(self):
        r=m.validate(fixture)
        self.assertEqual(r["errors"],[])
        self.assertEqual(r["x355_consolidated"],{"golden_plates":7,"refined_diamond":7,"glacite_jewels":35,"enchanted_gold_blocks":14})
        self.assertEqual(r["status"],"review")
    def test_missing_artwork_must_be_explicit(self):
        def get(path):
            d=fixture(path)
            if path.startswith("/api/item-artwork"):
                d["images"]["GOLDEN_PLATE"]=None
            return d
        self.assertTrue(m.validate(get)["errors"])
    def test_mismatched_recipe(self):
        def get(path):
            d=fixture(path)
            if path.endswith("DRILL_ENGINE"):
                d["supplement"]["recipes"][0]["duration_seconds"]=0
            return d
        self.assertEqual(m.validate(get)["status"],"fail")
