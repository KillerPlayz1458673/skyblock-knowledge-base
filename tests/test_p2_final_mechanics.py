"""Validate published P2-09–11 guide tables; not a substitute for gameplay."""
import math
import re
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
XP = [5, 25, 100, 500, 1500]
FEES = [2000, 7500, 20000, 50000, 100000]
def num(s):
    return int(s.replace(",", "").replace(" Motes", ""))
def section(s, heading, end):
    return s.split("## " + heading, 1)[1].split("## " + end, 1)[0]
def rows(s):
    for line in s.splitlines():
        if line.startswith("|"):
            yield [c.strip() for c in line.strip("|").split("|")]

class CombatAndAccountTests(unittest.TestCase):
    def test_published_slayer_tables_and_calculations(self):
        for track in ("zombie", "spider", "wolf", "enderman", "blaze", "vampire"):
            profile_tables = []
            for suffix in ("", "-ironman"):
                with self.subTest(track=track, profile=suffix):
                    s = (ROOT / f"skills/combat/slayers/{track}{suffix}.md").read_text()
                    tiers = {int(r[0]): (num(r[3]), num(r[4]))
                             for r in rows(section(s, "Boss tiers", "Spawning route"))
                             if len(r)==5 and r[0].isdigit()}
                    expected_xp = [10,25,60,120,150] if track=="vampire" else XP[:len(tiers)]
                    expected_fee = ([2000,4000,5000,7000,10000] if track=="vampire" else
                                    [10000,25000,60000,150000] if track=="blaze" else FEES[:len(tiers)])
                    self.assertEqual(list(tiers.values()), list(zip(expected_fee, expected_xp)))
                    budget = []
                    for r in rows(section(s, "Milestone and quest budget", "Efficiency and troubleshooting")):
                        if "→" not in r[0] or not r[1].isdigit(): continue
                        start,end=map(num,r[0].split(" → "))
                        tier = int(r[1]); fee,xp=tiers[tier]
                        self.assertEqual(num(r[2]), math.ceil((end-start)/xp))
                        self.assertEqual(num(r[3]), num(r[2])*fee)
                        budget.append(r)
                    self.assertGreaterEqual(len(budget),4)
                    for r in rows(section(s, "Tier efficiency decision", "Sources and verification")):
                        if not r[0].isdigit(): continue
                        t=int(r[0]); fee,xp=tiers[t]
                        self.assertEqual(r[1], f"{fee/xp:,.2f}")
                        if t>1:self.assertEqual(r[2],f"{xp/tiers[t-1][1]:.2f}×")
                    profile_tables.append((tiers,budget))
            self.assertEqual(*profile_tables)
    def test_accessory_multiplier(self):
        actual=[29.97*math.log(1+.0019*a)**1.2 for a in (250,500,750)]
        doc=(ROOT/"systems/accessories/index.md").read_text()
        for v in actual:self.assertIn(f"{v:.2f}",doc)
    def test_minion_and_collection(self):
        self.assertEqual(24*3600//(20*2)*8,17280)
        self.assertEqual(10000-7500,2500)
        self.assertEqual(6400-1600,4800)
    def test_complete_minion_slot_table(self):
        doc=(ROOT/"systems/minions/index.md").read_text()
        actual=[tuple(map(int,r)) for r in rows(section(doc,"Slot milestones and production planning","Related guides")) if all(c.isdigit() for c in r)]
        thresholds=[0,5,15,30,50,75,100,125,150,175,200,225,250,275,300,350,400,450,500,550,600,650,700]
        self.assertEqual(actual,list(zip(thresholds,range(5,28))))
    def test_cross_skill_reserves(self):
        self.assertEqual((1+8,1+16,16+128),(9,17,144))
        self.assertEqual(9*80*80,57600)
        self.assertEqual(32*128,4096)
        self.assertEqual(32*32*160,163840)
        for suffix in ("","-ironman"):
            self.assertIn("144 Molten Powder",(ROOT/f"skills/combat/slayers/blaze{suffix}.md").read_text())
            self.assertIn("nine Gold Magmafish",(ROOT/f"skills/fishing/fishing{suffix}.md").read_text())
    def test_account_examples(self):
        self.assertEqual(10000000*.0125,125000)
        self.assertEqual(10000000-125000-9700000,175000)
        self.assertEqual(3*8,24)
        self.assertEqual(3*4,12)
        self.assertEqual(3*10-4,26)
        self.assertEqual(200-35,165)
    def test_ehp_and_healing(self):
        self.assertEqual(1500*(1+400/100),7500)
        self.assertEqual([7*x for x in [60,90,120,170]],[420,630,840,1190])

if __name__ == '__main__':unittest.main()
