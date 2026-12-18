---
title: Phase 2 mechanics follow-up
permalink: /audits/phase-2-mechanics-2026-12-17/
---

# Phase 2 mechanics follow-up — 2026-12-17

Scope: P2-01–P2-08 (41 guide files amended), following the structural revision. This is a second source and arithmetic pass, not a simulated playtest. Existing permalinks and profile routes retained. Source links are embedded at the relevant decisions.

| ID | Evidence added or reconfirmed | Unresolved acceptance gates |
|---|---|---|
| P2-01 | Exact tier increments; X655 nested recipe totals, raw equivalents, HOTM 6/7 gates; [recipe](https://hypixelskyblock.minecraft.wiki/w/Titanium_Drill_DR-X655), [commissions](https://hypixelskyblock.minecraft.wiki/w/Commissions) | All other tools and armor independently reconciled; token-valid loadouts; live craft/gear inspection |
| P2-02 | Commission powder reward tiers, chisel charges and recipes, retired fossils, fuel capacity, event and Nucleus input planning; [chisels](https://hypixelskyblock.minecraft.wiki/w/Chisels), [excavator](https://hypixelskyblock.minecraft.wiki/w/Fossil_Excavator) | Repeated powder/commission/ore/shaft samples; source reconciliation for remaining perks and loot |
| P2-03 | Sowdust threshold formula, unique-gold and remaining ticket ledger, pest threshold table; [Sowdust](https://hypixelskyblock.minecraft.wiki/w/Sowdust), [Farming](https://hypixelskyblock.minecraft.wiki/w/Farming), [Bonus Pest Chance](https://hypixelskyblock.minecraft.wiki/w/Bonus_Pest_Chance) | Current armor/tool and all activity unlock checks; measured crop, pest, greenhouse and visitor yields |
| P2-04 | Sea creature and double-hook model, trophy pity remaining-catch budget, gear and speed cap decision; [SCC](https://hypixelskyblock.minecraft.wiki/w/Sea_Creature_Chance), [Double Hook](https://hypixelskyblock.minecraft.wiki/w/Double_Hook_Chance), [Trophy Fish](https://hypixelskyblock.minecraft.wiki/w/Trophy_Fish) | New Fishing Speed formula uncertain; all rods/armor/sea creature gates and location/event outcome samples |
| P2-05 | Sweep thresholds and marginal return, contest bracket feasibility; [Sweep](https://hypixelskyblock.minecraft.wiki/w/Sweep), [Starlyn Contests](https://hypixelskyblock.minecraft.wiki/w/Starlyn_Contests) | Current effective-vs-displayed Sweep behavior, all progression gates, actual cutting and contest throughput |
| P2-06 | Rarity XP, Fortune, fusion output, Safari unique XP, trap stacking and collection cadence; [Hunting](https://hypixelskyblock.minecraft.wiki/w/Hunting), [Huntraps](https://hypixelskyblock.minecraft.wiki/w/Huntraps) | Exact current target and fusion recipes, charm/forest/water/combat capture timing and all attribute gates |
| P2-07 | Superpairs unlocks and rewards, add-on maxima, reset budgets and time zones; [Experiments](https://hypixelskyblock.minecraft.wiki/w/Experiments), [Experimentation Table](https://hypixelskyblock.minecraft.wiki/w/Experimentation_Table) | Live charge behavior, actual bottle usage and XP/matched rewards, unlocks and pet assumptions |
| P2-08 | Partial XP targets, ingredient/wart/bottle quantities, modifier resale thresholds; [Alchemy](https://hypixelskyblock.minecraft.wiki/w/Alchemy) | Live one-stand XP and NPC sell preview, patch-specific event/Wisdom behavior, Ironman input gathering time |

The previous audit remains the record of the full 100-page revision. These eight workstreams have received the additional source/math pass, but the roadmap's six-gate definition prevents marking them fully complete. Published sources and dynamic game interfaces may disagree. All example per-hour figures are explicitly derived from stated assumptions, not observed performance.

## Live checks to close

- Deploy and inspect each of the eight skill hubs and at least one item-heavy activity; check actual item IDs, images/tooltips, expanded recipes, dark UI and internal navigation. Re-run item-reference audit and review unresolved items.
- Record three representative sessions per relevant repeatable route, including date, profile, gear, perks, time, actual resource changes, input costs and failures. For limited activities log per charge/ticket/reset as applicable. Keep observed XP/hour and market values separate from modeled scenarios.
- Capture live Forge recipes, progression requirements, experiment charge/reset menus and a three-bottle brewing result; inspect the recipe tree and current NPC sell values before mass investment.
- No access to the owner's Minecraft profile, private server UI or live gameplay in this pass. No empirical claims of full optimization.

## Automated checks

- Guide structure and navigation: 3 passing tests.
- New arithmetic regression checks: 6 passing tests.
- Item-link regression: 8 passing tests. Frontend calculator, recipe, planner and tracker regressions: 27 passing tests.
