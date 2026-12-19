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
    def test_short_alias(self):
        m=Matcher([{"id":"FLOWER_OF_TRUTH","name":"Flower of Truth","rarity":"LEGENDARY"}])
        _,counts,_=annotate("<p>FoT and fot.</p>",m)
        self.assertEqual(counts,{"FLOWER_OF_TRUTH":1})

    def test_world_alias_deduplicated(self):
        m=Matcher([], [{"kind":"locations","id":"test","name":"Test Island","aliases":["TEST ISLAND"]}])
        html,counts,issues=annotate("<p>Test Island</p>",m)
        self.assertIn('href="/world/locations/test/"',html)
        self.assertEqual(issues,[])

    def test_supplement_is_explicit_only(self):
        m=Matcher([], supplements=[{"id":"PET;4","name":"Example Pet","rarity":"LEGENDARY"}])
        html,counts,_=annotate('<p>Example Pet <a href="/items/PET%3B4/">Legendary pet</a></p>',m)
        self.assertEqual(counts,{"PET;4":1})
        self.assertEqual(html.count("data-item-id"),1)

    def test_reviewed_editorial_labels_are_not_item_candidates(self):
        html,counts,issues=annotate("<p><strong>Compare upgrades:</strong> use Ender Pearl.</p>"
                                    "<p><strong>Ironman acquisition:</strong></p>"
                                    "<p><strong>Unrecognized Artifact:</strong></p>",self.matcher)
        self.assertEqual(counts,{"ENDER_PEARL":1})
        self.assertEqual([issue["name"] for issue in issues],["Unrecognized Artifact:"])
        self.assertIn("Compare upgrades:",html)

    def test_editorial_filter_does_not_hide_known_ambiguity(self):
        _,counts,issues=annotate("<p><strong>Normal:</strong> Example Pet</p>",self.matcher)
        self.assertEqual(counts,{})
        self.assertEqual([issue["reason"] for issue in issues],["ambiguous"])

    def test_same_name_starred_pairs_prefer_base_in_either_order(self):
        for base, name in (("TERMINATOR","Terminator"),("BAT_WAND","Spirit Sceptre"),
                           ("STONE_BLADE","Adaptive Blade"),("AXE_OF_THE_SHREDDED","Halberd of the Shredded")):
            rows=[{"id":base,"name":name},{"id":"STARRED_"+base,"name":name}]
            for ordered in (rows,rows[::-1]):
                with self.subTest(base=base,ordered=ordered):
                    m=Matcher(ordered)
                    _,counts,issues=annotate(f'<p>{name} and starred {name}. <a href="/items/STARRED_{base}/">Explicit upgrade</a></p>',m)
                    self.assertEqual(counts,{base:1,"STARRED_"+base:2})
                    self.assertEqual(issues,[])

    def test_exact_reviewed_variant_groups_only(self):
        for name, preferred, other in (("God Potion","GOD_POTION_2","GOD_POTION"),
            ("Melon","MELON_BLOCK","BUILDER_MELON"),("Cactus","CACTUS","BUILDER_CACTUS"),
            ("Brown Mushroom","BROWN_MUSHROOM","BUILDER_BROWN_MUSHROOM")):
            rows=[{"id":other,"name":name},{"id":preferred,"name":name}]
            m=Matcher(rows)
            _,counts,issues=annotate(f'<td>{name}</td><p><a href="/items/{other}/">Other variant</a></p>',m)
            self.assertEqual(counts,{preferred:1,other:1})
            self.assertEqual(issues,[])
            m=Matcher(rows+[{"id":"UNKNOWN","name":name}])
            _,counts,issues=annotate(f'<td>{name}</td>',m)
            self.assertEqual(counts,{})
            self.assertEqual(issues[0]["reason"],"ambiguous")

    def test_rift_and_scarf_variants_are_not_globally_guessed(self):
        rows=[{"id":i,"name":name} for name,ids in (
            ("Rift Necklace",("RIFT_NECKLACE_INSIDE","RIFT_NECKLACE_OUTSIDE")),
            ("Anti-Bite Scarf",("ANTI_BITE_SCARF","ANTI_BITE_SCARF_2"))) for i in ids]
        m=Matcher(rows)
        _,counts,issues=annotate('<p>Rift Necklace and Anti-Bite Scarf.</p><p>'
            '<a href="/items/RIFT_NECKLACE_INSIDE/">Inside</a> <a href="/items/RIFT_NECKLACE_OUTSIDE/">Outside</a>'
            ' <a href="/items/ANTI_BITE_SCARF/">Scarf</a></p>',m)
        self.assertEqual(counts,{"RIFT_NECKLACE_INSIDE":1,"RIFT_NECKLACE_OUTSIDE":1,"ANTI_BITE_SCARF":1})
        self.assertEqual(len(issues),2)

    def test_starred_pair_with_third_candidate_stays_ambiguous(self):
        rows=[{"id":i,"name":"Terminator"} for i in ("TERMINATOR","STARRED_TERMINATOR","OTHER_TERMINATOR")]
        _,counts,issues=annotate("<p>Terminator</p>",Matcher(rows))
        self.assertEqual(counts,{})
        self.assertEqual(issues[0]["reason"],"ambiguous")

    def test_final_owner_reported_structural_labels(self):
        labels = (
            "Default budget strategy:", "HOTM build ideas (HOTM 7):",
            "Location choices:", "HOTM build ideas (HOTM 7; enhanced HOTM 9+):",
            "HOTM build ideas:", "Loop:", "Limitations:", "Default Ironman strategy:",
            "Consolidated X655 materials", "Next:",
        )
        markup = "".join(f"<p><strong>{label}</strong></p>" for label in labels)
        markup += '<p><strong>Unknown Artifact:</strong> <a href="/items/MISSING_ID/">Missing</a></p>'
        html, counts, issues = annotate(markup, self.matcher)
        self.assertEqual(counts, {})
        self.assertEqual({(i["name"], i["reason"]) for i in issues},
                         {("Unknown Artifact:", "unmatched label"), ("MISSING_ID", "unknown explicit ID")})
        for label in labels:
            self.assertIn(label, html)
