"""Recalculate source-backed planning examples (not gameplay measurements)."""
import math
import unittest

class MechanicsBudgets(unittest.TestCase):
    def test_commissions(self):
        self.assertEqual([math.ceil(x/b) for x,b in [(25000,400),(60000,400),(100000,400),(150000,400),(210000,750),(290000,750),(400000,750)]], [63,150,250,375,280,387,534])
        self.assertEqual([4*(base+bonus) for base,bonus in [(1000,1600),(2000,3200),(3000,4000)]],[10400,20800,28000])
    def test_drill_tree(self):
        plates = 5+10+10
        gold = 6+1+plates
        totals = (8+12+16+32+plates,8+5*plates,10+20+5+gold,gold)
        self.assertEqual(totals,(93,133,67,32))
        self.assertEqual((93*16*160,133*160*160,67*2*160*160),(238080,3404800,3430400))
    def test_farming(self):
        self.assertEqual(sum([1]*5+[2]*4+[3]),16)
        self.assertEqual(sum([0,50,50,100,100,150,150,200,250,500]),1550)
        self.assertEqual(math.ceil(601/100)*18*3600,453600)
        self.assertEqual(111672425-55172425,56500000)
    def test_fishing_and_sweep(self):
        self.assertAlmostEqual(.9*1.2,1.08)
        self.assertEqual(601-420,181)
        self.assertAlmostEqual(11/10-1,.1)
    def test_hunting(self):
        self.assertEqual(40*2.5*300,30000)
        self.assertEqual(37*5000,185000)
        self.assertAlmostEqual(.5*(1-.25-.1)*16,5.2)
    def test_enchanting_and_alchemy(self):
        self.assertEqual((150+300+500,50+100+200),(950,350))
        self.assertEqual(4*(90000+140000+400000),2520000)
        self.assertEqual([math.ceil(55172425/x) for x in [45000,67500,101250]],[1227,818,545])
        self.assertEqual([a-b for a,b in [(17499,501),(26001,1500),(38700,1500)]],[16998,24501,37200])

if __name__ == '__main__':
    unittest.main()
