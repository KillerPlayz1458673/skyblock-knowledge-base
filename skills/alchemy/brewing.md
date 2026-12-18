---
title: "Alchemy brewing and optimization"
permalink: /skills/alchemy/brewing/
guide_type: "Activity"
profile_scope: "Shared"
editorial_review: "2026-12-17"
---

# Bulk brewing and optimization

Research baseline: December 15, 2026. All rates below are planning values, not measured gameplay benchmarks. Test one batch before committing supplies.

## Activity plan

| Priority | Success measure |
|---|---|
| Test three-bottle XP and sale recovery for your chosen ingredient before bulk brewing. | Batches = round up remaining XP / observed XP per batch; count ingredient, bottles, wart, and net costs. |

## Recipe selection

| Ingredient | Starting bottle | Result | Base XP per bottle | Base XP per full stand |
|---|---|---|---:|---:|
| Enchanted Sugar Cane | Awkward | Speed V | 15,000 | 45,000 |
| Enchanted Gold Block | Awkward | Absorption V | 15,000 | 45,000 |
| Enchanted Fermented Spider Eye | Water | Weakness V | 15,000 | 45,000 |
| Enchanted Gold Ingot | Awkward | Absorption III | 300 | 900 |

An awkward potion requires Nether Wart. Use three bottles per ingredient. Do not confuse enchanted sugar with enchanted sugar cane or enchanted gold ingots with blocks. Other recipes exist; these are the practical comparison set.

## Manual brewing station

Start with 4–8 stands on your island, a water source, ingredient storage, and a chest for overflow. Increase the stand count only if waiting rather than clicking is your bottleneck. Buy or craft stands (one blaze rod and three cobblestone). Use glass bottles filled with water. Verify fuel requirements in the current UI rather than assuming vanilla mechanics.

1. Fill three bottles per stand and add Nether Wart for awkward recipes.
2. After the base finishes, add one XP ingredient to each stand. For Weakness, skip the wart step.
3. If selling upgraded potions, add the selected glowstone modifier after the main ingredient finishes.
4. Activate your XP buffs and intended pet before manually removing the finished bottles. Record XP before and after one stand.
5. Sell unwanted potions to an NPC and repeat. Keep enough inventory space for all outputs.

Do not use macros, scripts or automated clicking. Do not assume hopper extraction awards skill XP; manually collect. No redstone layout is required to reach 50.

## Wisdom and timing

Check your displayed Alchemy Wisdom with the desired pet, accessory and active buffs. God Potion or an Alchemy XP Boost potion and Booster Cookie are useful where available. Derpy's MOAR SKILLZ perk adds 50% skill XP; verify that the perk is active. Compare the Witch pet and Witch accessory line from Year of the Witch with the value of leveling another pet. Do not count both mutually exclusive active pets. Pet XP boosts are not skill XP boosts.

Planning model: batch XP = 45,000 × (1 + Wisdom/100) × event multiplier, assuming 1.5 for active Derpy and 1 otherwise. Confirm the result in game; if the observed rate differs, use observed XP instead. A 2026 community report described lower-than-expected cane XP, so do not buy a full target quantity based solely on this formula.

| Wisdom | Derpy | XP per stand (modeled) | Ingredients 0–50 |
|---:|---|---:|---:|
| 0 | No | 45,000 | 1,227 |
| 50 | No | 67,500 | 818 |
| 0 | Yes | 67,500 | 818 |
| 50 | Yes | 101,250 | 545 |

Target XP is 55,172,425. For a partial grind, ingredients = ceiling((target XP − current cumulative XP) / measured batch XP). For example, 10 million remaining at 101,250 per stand needs 99 ingredients, 297 bottles and 99 wart for awkward recipes. Recalculate after each major session.

## Selling and cost

Glowstone changes potion strength and possible NPC resale, not Alchemy XP. Test plain glowstone, enchanted glowstone dust and enchanted glowstone separately. Wiki-listed total NPC proceeds for three tier V potions are 501 for Speed and 1,500 each for Absorption or Weakness; tier VI totals are 17,499, 26,001 and 38,700 respectively. These are historical reference values, not a live price guarantee. Verify the actual sell preview and resulting tier. Do not multiply these totals by three again.

Net batch cost = ingredient + wart (if needed) + three bottles + modifier − total potion proceeds. Net coins per million XP = net batch cost × 1,000,000 / measured batch XP. Upgrade only when incremental proceeds exceed the modifier cost (or its best alternative use). On Main, compare executable Bazaar prices and availability; on Ironman compare NPC proceeds and replacement time. Treat pet sale revenue separately, after taxes and purchase cost, and do not assume it is guaranteed.

## Time audit

Time 10–20 stands including filling, waiting, collection and sale. XP/hour = earned XP × 60 / minutes. For Ironman add gathering and processing time; on Main include order fulfillment when relevant. Keep raw inputs and measured rates for future calculators. No universal hourly XP or coin figure is asserted.

## Modifier break-even thresholds

Based on the listed three-bottle NPC sell previews, tier VI minus tier V proceeds are 16,998 coins for Speed, 24,501 for Absorption and 37,200 for Weakness. Buy/use the modifier for sale only when its actual incremental cost or opportunity value is below that difference, and verify the preview before mass brewing. At 545 full stands the modeled ingredient budget is 545 ingredients, 1,635 bottles and 545 wart for awkward recipes. Glowstone raises resale but does not add skill XP; compare net cost per measured million XP, not nominal sale value.

## Sources and verification

- [Alchemy skill and XP table](https://hypixelskyblock.minecraft.wiki/w/Alchemy)
- [Community alchemy tutorial](https://hypixelskyblock.minecraft.wiki/w/Tutorial:Alchemy_Guide)
- [Potions](https://hypixelskyblock.minecraft.wiki/w/Potions)
- [Derpy](https://hypixelskyblock.minecraft.wiki/w/Derpy)
- [Year of the Witch](https://hypixelskyblock.minecraft.wiki/w/Year_of_the_Witch)
- [Community calculator and brewing advice](https://hypixel.net/threads/effort-personal-experience-alchemy-50-guide.5071150/)
- [2026 report of unexpected XP](https://www.reddit.com/r/HypixelSkyblock/comments/1wbogvl/enchanted_sugarcane_xp_nerf/)

[Main progression]({{ site.baseurl }}/skills/alchemy/normal/) | [Ironman progression]({{ site.baseurl }}/skills/alchemy/ironman/)
