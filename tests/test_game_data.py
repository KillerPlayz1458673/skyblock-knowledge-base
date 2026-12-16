import sys
from pathlib import Path
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"backend"))
from game_data import validate

class ResourceTests(unittest.TestCase):
    def test_items(self):
        data={"success":True,"items":[{"id":"TEST","name":"Test item"}]}
        self.assertEqual(validate("items",data),data)
    def test_errors(self):
        for data in ({"success":False},{"success":True,"items":[]},{"success":True,"items":[{}]},
                     {"success":True,"items":[{"id":"X","name":"X"},{"id":"X","name":"X"}]}):
            with self.assertRaises(ValueError):
                validate("items",data)
    def test_resources(self):
        for resource,field in (("skills","skills"),("collections","collections"),("bazaar","products")):
            data={"success":True,field:{"TEST":{}}}
            self.assertEqual(validate(resource,data),data)
            with self.assertRaises(ValueError):
                validate(resource,{"success":True,field:[]})
