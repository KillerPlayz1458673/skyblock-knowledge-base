import sys
from pathlib import Path
import unittest
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"backend"))
from item_links import Matcher, annotate

class ReferenceTests(unittest.TestCase):
    def setUp(self):
        self.matcher=Matcher([
            {"id":"ASPECT_OF_THE_END","name":"Aspect of the End","rarity":"RARE"},
            {"id":"ENDER_PEARL","name":"Ender Pearl","rarity":"COMMON"},
            {"id":"PEARL","name":"Pearl","rarity":"COMMON"},
            {"id":"COAL","name":"Coal","rarity":"COMMON"},
            {"id":"PET1","name":"Example Pet","rarity":"RARE"},
            {"id":"PET2","name":"Example Pet","rarity":"LEGENDARY"},
            {"id":"SWORD","name":"Sword","rarity":"COMMON"},
        ])
    def test_prose_and_alias(self):
        html,counts,issues=annotate("<p>Use Aspect of the End or AOTE with an Ender Pearl.</p>",self.matcher)
        self.assertEqual(counts,{"ASPECT_OF_THE_END":2,"ENDER_PEARL":1})
        self.assertIn('data-item-id="ASPECT_OF_THE_END"',html)
        self.assertIn("item-repeat",html)
    def test_longest_and_ambiguity(self):
        html,counts,issues=annotate("<p>Example Pet and Ender Pearl</p>",self.matcher)
        self.assertEqual(counts,{"ENDER_PEARL":1})
        self.assertEqual(issues[0]["reason"],"ambiguous")
    def test_exclusions(self):
        html,counts,issues=annotate('<h2>Aspect of the End</h2><p>coal mining and sword damage <code>AOTE</code> <a href="/test/">Ender Pearl</a></p>',self.matcher)
        self.assertEqual(counts,{})
        self.assertEqual(html.count("<a "),1)
    def test_explicit_and_escaping(self):
        html,counts,issues=annotate('<p><a href="/items/ENDER_PEARL/">Pearl &amp; more</a></p>',self.matcher)
        self.assertEqual(counts,{"ENDER_PEARL":1})
        self.assertIn('data-item-id="ENDER_PEARL"',html)
        self.assertIn("&amp;",html)
    def test_boundaries(self):
        _,counts,_=annotate("<p>Ender Pearls and SuperAOTE and AOTE.</p>",self.matcher)
        self.assertEqual(counts,{"ASPECT_OF_THE_END":1})
