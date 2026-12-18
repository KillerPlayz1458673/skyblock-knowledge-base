"""Regression checks for the Phase 2 guide corpus (not gameplay fact tests)."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import re
import sys
import unittest
import yaml

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
from catalog import Catalog


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            self.links.append(dict(attrs).get("href", ""))


class GuideStructureTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.catalog = Catalog(ROOT)

    def test_all_phase2_guides_have_consistent_metadata_and_decision_section(self):
        expected = {
            "Progression": "Progression priorities",
            "Activity": "Activity plan",
            "Slayer": "Boss progression priorities",
            "Account system": "Account priorities",
            "Guide index": "Guide selection",
        }
        counts = Counter()
        for guide in self.catalog.by_path.values():
            if guide.category not in ("skills", "systems") or "/dungeons/" in guide.source:
                continue
            with self.subTest(guide=guide.source):
                raw = (ROOT / guide.source).read_text(encoding="utf-8")
                match = re.match(r"\A---\n(.*?)\n---\n", raw, re.S)
                self.assertIsNotNone(match)
                meta = yaml.safe_load(match.group(1))
                kind = meta["guide_type"]
                counts[kind] += 1
                self.assertEqual(meta["profile_scope"], guide.profile)
                self.assertRegex(meta["editorial_review"], r"^\d{4}-\d{2}-\d{2}$")
                self.assertEqual(guide.headings[0]["level"], 1)
                self.assertEqual(sum(h["level"] == 1 for h in guide.headings), 1)
                self.assertEqual(guide.headings[1]["title"], expected[kind])
                self.assertNotIn("## Contents\n", raw)
                self.assertIn("<table>", guide.html)
        self.assertGreaterEqual(counts["Progression"], 16)
        self.assertGreaterEqual(counts["Slayer"], 12)
        self.assertGreaterEqual(counts["Activity"], 54)
        self.assertGreaterEqual(counts["Account system"], 12)
        self.assertGreaterEqual(counts["Guide index"], 6)

    def test_internal_routes_and_anchors(self):
        self.assertEqual(self.catalog.unresolved, [])
        broken = []
        for guide in self.catalog.by_path.values():
            parser = Links()
            parser.feed(guide.html)
            for href in parser.links:
                url = urlsplit(href)
                if url.scheme or url.netloc or not url.fragment:
                    continue
                target = self.catalog.get(url.path) if url.path else guide
                if target and unquote(url.fragment) not in {h["id"] for h in target.headings}:
                    broken.append((guide.source, href))
        self.assertEqual(broken, [])

    def test_hypothetical_guide_examples(self):
        for amount, minutes, hourly in [
            (75000, 25, 180000), (240000, 20, 720000),
            (150000, 20, 450000), (3000, 15, 12000),
            (18000, 15, 72000), (6 * 500, 30, 6000),
        ]:
            self.assertEqual(amount * 60 / minutes, hourly)
        self.assertEqual(540000 / 180000, 3)
        self.assertEqual(24000 / 12000, 2)
        self.assertEqual(1000000 / 250000, 4)
        self.assertEqual(300000 / 60000 * 3, 15)
        self.assertEqual(12000 / 6000, 2)


if __name__ == "__main__":
    unittest.main()
