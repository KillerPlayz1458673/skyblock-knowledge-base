# Repository-wide optimization audit

Baseline: `7ff9160e8d6d7ceaf6a43455d732a9a02ba44297` (2026-12-15). Scope: 111 existing Markdown pages. This tracker is not a claim of verified gameplay or optimality. Excluded additions: Taming, Carpentry, Runecrafting, Social, new Dungeoneering guide, Crimson Isle, factions, essence; hosting and API work deferred.

## Acceptance gates

1. Editorial: valid front matter, rendered links and anchors, consistent terminology, no stale cross-references.
2. Mechanics: verify current live patch and primary source for each material requirement, unlock, recipe, stat and mechanic; mark conflicts explicitly.
3. Progression: compare feasible alternatives at identical start and goal; include prerequisites, gear cost, acquisition, travel, downtime, time gates and resale where applicable.
4. Benchmark: separate measured, calculated and hypothetical rates; record loadout, conditions, elapsed time, source/date, sample count and uncertainty. No invented rates. Prefer at least three comparable sessions; report median and range.
5. Ironman: verify self-acquisition, recipes, cash expenses, NPC liquidity, retained materials and parallel time gates. Never value unavailable market sales as cash.
6. Release: verify links and calculations after changes; reconcile both master routes with corrected subguides. A page passes only when applicable gates are evidenced or explicitly marked not applicable.

## Calculation conventions

- XP/hour = eligible XP gained / elapsed active-session hours; distinguish repeatable XP from one-time rewards.
- Net coins/hour = (realized proceeds - fees - consumables) / elapsed session hours; separate rare-drop expectation and passive income.
- Time to goal = prerequisite and setup time + remaining XP / sustainable XP rate + additional non-overlapping time; track calendar delays separately.
- Upgrade break-even = net incremental investment / positive incremental net coins/hour, with resale and switching cost disclosed. Compare total time to goal, not only headline rates.
- Ironman gathering hours = sum of remaining quantities / measured yields, adjusted for jointly obtained materials; include fees, crafts, and non-overlapping delays.
- Time-gated activities: compare XP per charge/day and calendar duration in addition to active time.

## Initial review findings

The core guides generally distinguish profile types and explain measurement, but sustained numerical rates are not yet validated. Fishing, Foraging and Hunting need especially strong empirical comparisons. Combat contains an illustrative Zealot/Bruiser break-even calculation; its input values require independent live-patch verification. Farming has unresolved Brass/Copper terminology. Master guides explicitly remain unoptimized; malformed lists and stale systems wording were corrected. Mixed source-relative and published URL links require rendered-site verification. No full mechanics verification or in-game measurements have been completed in this pass.

## Page inventory

Initial review means content was fetched and reviewed in full or by excerpt/heading/rate extraction, not that every claim has been checked. Pending means listed in the baseline inventory only; an earlier bulk fetch exceeded the tool-call limit and is not counted.

| Page | Initial review | Mechanics | Benchmarks | Final pass |
|---|---|---|---|---|
| `progression/ironman.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `progression/standard.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `skills/alchemy/alchemy-ironman.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `skills/alchemy/alchemy.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `skills/alchemy/brewing.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/combat-ironman.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `skills/combat/combat.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `skills/combat/dungeons/entrance.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/dungeons/floor-1.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/dungeons/floor-2.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/dungeons/floor-3.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/dungeons/floor-4.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/dungeons/floor-5.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/dungeons/floor-6.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/dungeons/floor-7.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/dungeons/index.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/blaze-ironman.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/blaze.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/enderman-ironman.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/enderman.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/spider-ironman.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/spider.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/vampire-ironman.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/vampire.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/wolf-ironman.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/wolf.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/zombie-ironman.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/zombie.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/enchanting/activities/experimentation-table.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/enchanting/index.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/enchanting/ironman/index.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `skills/enchanting/normal/index.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/composter-and-plots.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/crop-analyzer.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/crop-farming.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/farming-xp.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/fortune-and-profit.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/garden-chips.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/greenhouse.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/harvest-feasts.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/index.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/jacobs-contests.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/pest-farming.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/visitors.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/farming/farming-ironman.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `skills/farming/farming.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/fishing-bestiary.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/fishing-festivals.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/hotspot-fishing.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/index.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/lava-fishing.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/spooky-fishing.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/treasure-fishing.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/trophy-fishing.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/trophy-frogs.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/water-fishing.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/winter-fishing.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/worm-fishing.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/fishing-ironman.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/fishing.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/activities.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/chapters.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/contests.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/dailies.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/essence.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/foraging-ironman.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/foraging.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/fortune-profit.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/heart-of-the-forest.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/honeyhives.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/sweep.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/temples.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/tree-cutting.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/tree-gifts.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/whispers.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/attribute-progression.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/charm-hunting.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/combat-hunting.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/critter-safari.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/forest-hunting.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/hunting-fortune.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/hunting-xp.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/huntraps.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/shard-fusion.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/water-hunting.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/hunting-ironman.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/hunting.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/index.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/mining/activities/commissions.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/mining/activities/crystal-nucleus.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/mining/activities/fossil-excavation.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/mining/activities/gemstone-mining.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/mining/activities/mineshafts.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/mining/activities/mining-events.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/mining/activities/ore-mining.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `skills/mining/mining-ironman.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `skills/mining/mining.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `skills/mining/powder-mining.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `systems/accessories/index.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `systems/bestiary/index.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `systems/collections/index.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `systems/daily-weekly/index.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `systems/economy/index.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `systems/equipment/index.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `systems/index.md` | Initial review | Pending | Pending / N/A to assess | Pending |
| `systems/mayors-events/index.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `systems/minions/index.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `systems/museum/index.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `systems/pets/index.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `systems/rift/index.md` | Pending | Pending | Pending / N/A to assess | Pending |
| `systems/skyblock-levels/index.md` | Pending | Pending | Pending / N/A to assess | Pending |

## Execution order

Mining → Farming → Fishing → Foraging → Hunting → Combat and Slayers → existing dungeon floors → Enchanting and Alchemy → account-wide systems → master routes. Navigation indexes receive structural rather than gameplay benchmarks. Do not label any entire category optimized until its applicable pages pass.
