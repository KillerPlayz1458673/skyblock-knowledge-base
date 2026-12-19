import importlib.util
from pathlib import Path
import unittest
from copy import deepcopy
spec=importlib.util.spec_from_file_location("validate_collections",Path(__file__).resolve().parents[1]/"scripts/validate-collections.py")
module=importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
RAW={"fetched_at":"x","collections":{"FARMING":{"items":{"WHEAT":{"tiers":[{"tier":1,"amountRequired":10,"unlocks":["Wheat Minion Recipes"]}]}}}}}
BROWSER={"fetched_at":"x","groups":[{"id":"FARMING","collections":[{"id":"WHEAT","thresholds_complete":True,"item":{"id":"WHEAT"},"minions":[],"tiers":[{"tier":1,"amountRequired":10,"unlocks":[{"label":"Wheat Minion Recipes","item":{"id":"WHEAT_GENERATOR_1"}}]}]}]}]}
def fixture(path):
    if path=="/api/game/collections":return deepcopy(RAW)
    if path=="/api/game/collection-browser":return deepcopy(BROWSER)
    return {"item":{"id":path.rsplit("/",1)[-1]}}
class Tests(unittest.TestCase):
    def test_matching_snapshot(self):
        self.assertEqual(module.validate(fixture)["status"],"pass")
    def test_different_unlock_text_fails(self):
        def get(path):
            result=fixture(path)
            if path=="/api/game/collection-browser":result["groups"][0]["collections"][0]["tiers"][0]["unlocks"][0]["label"]="Wrong"
            return result
        self.assertEqual(module.validate(get)["status"],"fail")
    def test_changed_snapshot_review(self):
        def get(path):
            result=fixture(path)
            if path=="/api/game/collection-browser":result["fetched_at"]="y"
            return result
        self.assertEqual(module.validate(get)["status"],"review")
