---
title: Gemstone Mining
permalink: /skills/mining/gemstone-mining/
guide_type: "Activity"
profile_scope: "Shared"
editorial_review: "2026-12-17"
---

# Gemstone Mining

> v1.0 | December 15, 2026 | Shared Normal / Ironman activity reference. Practical builds and measurement methods, not independently tested optimal token layouts.

## Activity plan

| Priority | Success measure |
|---|---|
| Match breaking power and speed to gemstone, then prioritize Fortune/Pristine for the resource you actually mine. | Measure breaks per minute and sellable or needed gemstone units per full session. |

[Normal progression](../mining.md) · [Ironman progression](../mining-ironman.md) · [Powder Mining](../powder-mining.md)

## Goal and prerequisites

This is direct gemstone mining for materials or coins, not treasure-chest powder grinding. Unlock Crystal Hollows at HOTM 4; a developed HOTM 7 tree and suitable Breaking Power are recommended before serious investment. Shaft gemstones become an alternative at HOTM 7+.

| Gemstone | Typical Crystal Hollows location |
|---|---|
| Ruby | Multiple regions |
| Jade | Mithril Deposits |
| Amber | Goblin Holdout |
| Amethyst | Jungle |
| Sapphire | Precursor Remnants |
| Topaz | Magma Fields |
| Jasper | Fairy Grotto |

Other gems such as Aquamarine, Citrine, Onyx and Peridot belong to the Glacite activity family; verify block requirements and location before setting out.

## Build ideas

| Slot | Budget | Advanced |
|---|---|---|
| Tool | Gemstone drill or Gauntlet if eligible | X655/Divan's Drill |
| Armor | Yog/Sorrow or existing mining armor | Chambered Divan with relevant gems |
| Equipment | Titanium | Gemstone-oriented equipment where available |
| Pet | Suitable speed/fortune pet | Bal in applicable Magma Fields conditions, Scatha or Glacite Golem in shafts |
| Reforge | Fleet if speed-limited | Auspicious or other stat-appropriate option after checking speed |
| Enchants | Fortune, Efficiency, applicable mining enchants | Pristine and relevant upgraded enchants |
| HOTM | Mining Speed, Mining Fortune, corresponding gemstone perks | Speedy Mineman, Fortunate Mineman, Professional, Mining Speed Boost or another tested ability |

Pristine increases the quality of gemstone drops; fortune increases yield. Gemstone Spread and Mining Spread are distinct stats. Do not assume ordinary ore spread clears extra gemstone blocks.

## Route and execution

1. Choose one gemstone based on recipe need or realized sale value; verify Breaking Power.
2. Scout a cluster of accessible veins, using safe travel paths. Avoid occupied routes and account for heat in Magma Fields.
3. Mark an ordered loop of veins and start timing only after recording setup time separately.
4. Mine contiguous blocks, keeping movement and downtime low. Use the ability on a dense part of the route rather than on a nearly exhausted vein.
5. Continue to the next vein while earlier blocks regenerate; if you catch up to respawns, lengthen the route.
6. Refine/compact inventory as needed, refuel, and record total gemstone units in a common rough-equivalent or actual sale-value basis.
7. Test one gear or perk change at a time, comparing blocks/minute and total yield.

## Choose upgrades by bottleneck

- Slow breaks: speed, suitable drill engine, ability timing.
- Low yield despite fast breaks: fortune, Pristine, gemstone sockets.
- Excess movement: route quality, mobility, more accessible veins.
- Excess downtime: fuel capacity, sacks, survivability.
- Ironman: target the exact Fine/Flawless/Perfect recipe and its required crystal; don't grind the highest market-priced gem by default.

Profit/hour = (realized sales − consumables and fees) / total hours. Compare NPC proceeds separately for Ironman; reserve gemstones for chambers, drill parts and perfect gemstones first. No static profit ranking is guaranteed.

## Phase 2 — speed, Fortune and Pristine comparisons

The [Mining Speed reference](https://hypixelskyblock.minecraft.wiki/w/Mining_Speed) gives raw break ticks = round(30 × block strength / effective Mining Speed), subject to the four-tick softcap and separate instant-break threshold. For ordinary non-instant blocks, model cycle seconds = 0.05 × max(4, raw ticks) + overhead seconds. Include movement, latency and refuel downtime separately. A sufficient integer speed to reach target t ≥ 4 is floor(30 × strength / (t + 0.5)) + 1; check the live block threshold and effective buffs. Do not extrapolate the four-tick model to instant mining.

The [Pristine reference](https://hypixelskyblock.minecraft.wiki/w/Pristine) models expected rough-equivalent yield per block as base drops × (1 + 0.79 × Pristine) × (1 + applicable Fortune/100). Fortune here includes Mining and Gemstone Fortune. This is an expectation, not a guaranteed drop. Model valid spread and special effects separately.

| Example change | Relative expected output, other inputs unchanged |
|---|---:|
| 6 ticks → 5 ticks, zero overhead | +20.0% |
| 6 ticks → 5 ticks, 0.10 s overhead | +14.3% |
| Fortune 1000 → 1100 | +9.1% |
| Pristine 10 → 11 | +8.9% |

At 1,000 Fortune, Pristine 10 and 6 ticks with 0.10 s overhead, a true one-tick improvement beats either listed stat increase in isolation. If extra speed fails to cross a breakpoint, its direct break-time gain is zero. Choose cheaper upgrades by incremental output, then include actual costs and uptime in the later market model. Use the same yield equation for Ironman recipe deficits rather than market revenue. These are calculated scenarios, not live benchmarks.


## Fuel and route budget

For an unmodified X655 the 3,000 base fuel supports 3,000 one-fuel breaks, 1,500 two-fuel breaks or 1,000 three-fuel breaks. Aquamarine/Citrine/Onyx/Peridot cost two; Glacite/Umber/Tungsten cost three; most other resources cost one. Budget fuel as ordinary breaks + 2 × two-fuel breaks + 3 × three-fuel breaks, then account for the installed fuel-saving effects using observed consumption. This is a capacity model, not a block/hour claim. Bring reserve fuel to avoid interrupting a shaft or route. [X655 usage](https://hypixelskyblock.minecraft.wiki/w/Titanium_Drill_DR-X655).

## Sources and verification

- [Gemstones and block requirements](https://hypixelskyblock.minecraft.wiki/w/Gemstone)
- [Mining tutorial](https://hypixelskyblock.minecraft.wiki/w/Tutorial:Mining_Guide)
- [Heart of the Mountain](https://hypixelskyblock.minecraft.wiki/w/Heart_of_the_Mountain)


**Verification limits:** exact current drop rates, live prices, connected HOTM layouts and hourly performance require in-game validation. Recheck the linked mechanics after patches.
