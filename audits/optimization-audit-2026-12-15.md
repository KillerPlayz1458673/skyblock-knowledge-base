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

The core guides generally distinguish profile types and explain measurement, but sustained numerical rates are not yet validated. Fishing, Foraging and Hunting need especially strong empirical comparisons. Combat contains an illustrative Zealot/Bruiser break-even calculation; its input values require independent live-patch verification. Farming Brass/Copper terminology was subsequently corrected in both progression guides. Master guides explicitly remain unoptimized; malformed lists and stale systems wording were corrected. Mixed source-relative and published URL links require rendered-site verification. No full mechanics verification or in-game measurements have been completed in this pass.

## Page inventory

Initial review means content was fetched and reviewed in full or by excerpt/heading/rate extraction, not that every claim has been checked. The initial bulk fetch exceeded the tool-call limit; subsequent smaller batches covered the remaining pages. Content screen means initial review, not exhaustive verification.

| Page | Initial review | Mechanics | Benchmarks | Final pass |
|---|---|---|---|---|
| `progression/ironman.md` | Content screen — corrected | Pending | Pending / N/A to assess | Pending |
| `progression/standard.md` | Content screen — corrected | Pending | Pending / N/A to assess | Pending |
| `skills/alchemy/alchemy-ironman.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/alchemy/alchemy.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/alchemy/brewing.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/combat/combat-ironman.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/combat/combat.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/combat/dungeons/entrance.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/combat/dungeons/floor-1.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/combat/dungeons/floor-2.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/combat/dungeons/floor-3.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/combat/dungeons/floor-4.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/combat/dungeons/floor-5.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/combat/dungeons/floor-6.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/combat/dungeons/floor-7.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/combat/dungeons/index.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/blaze-ironman.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/blaze.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/enderman-ironman.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/enderman.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/spider-ironman.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/spider.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/vampire-ironman.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/vampire.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/wolf-ironman.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/wolf.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/zombie-ironman.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/combat/slayers/zombie.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/enchanting/activities/experimentation-table.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/enchanting/index.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/enchanting/ironman/index.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/enchanting/normal/index.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/composter-and-plots.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/crop-analyzer.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/crop-farming.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/farming-xp.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/fortune-and-profit.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/garden-chips.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/greenhouse.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/harvest-feasts.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/index.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/jacobs-contests.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/pest-farming.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/farming/activities/visitors.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/farming/farming-ironman.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/farming/farming.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/fishing-bestiary.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/fishing-festivals.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/hotspot-fishing.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/index.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/lava-fishing.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/spooky-fishing.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/treasure-fishing.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/trophy-fishing.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/trophy-frogs.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/water-fishing.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/winter-fishing.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/activities/worm-fishing.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/fishing-ironman.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/fishing/fishing.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/activities.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/foraging/chapters.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `skills/foraging/contests.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/dailies.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/essence.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/foraging-ironman.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/foraging.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/fortune-profit.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/heart-of-the-forest.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/honeyhives.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/sweep.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/temples.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/tree-cutting.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/tree-gifts.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/foraging/whispers.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/attribute-progression.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/charm-hunting.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/combat-hunting.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/critter-safari.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/forest-hunting.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/hunting-fortune.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/hunting-xp.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/huntraps.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/shard-fusion.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/activities/water-hunting.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/hunting-ironman.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/hunting.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/hunting/index.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/mining/activities/commissions.md` | Content screen | Pending | Calculated models added; measured benchmarks pending | Pending |
| `skills/mining/activities/crystal-nucleus.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/mining/activities/fossil-excavation.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/mining/activities/gemstone-mining.md` | Content screen | Pending | Calculated models added; measured benchmarks pending | Pending |
| `skills/mining/activities/mineshafts.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/mining/activities/mining-events.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/mining/activities/ore-mining.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/mining/mining-ironman.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/mining/mining.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `skills/mining/powder-mining.md` | Content screen | Pending | Calculated models added; measured benchmarks pending | Pending |
| `systems/accessories/index.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `systems/bestiary/index.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `systems/collections/index.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `systems/daily-weekly/index.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `systems/economy/index.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `systems/equipment/index.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `systems/index.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `systems/mayors-events/index.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `systems/minions/index.md` | Content screen — corrected | Selected corrections; remaining pending | Pending / N/A to assess | Pending |
| `systems/museum/index.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `systems/pets/index.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `systems/rift/index.md` | Content screen | Pending | Pending / N/A to assess | Pending |
| `systems/skyblock-levels/index.md` | Content screen | Pending | Pending / N/A to assess | Pending |

## Execution order

Mining → Farming → Fishing → Foraging → Hunting → Combat and Slayers → existing dungeon floors → Enchanting and Alchemy → account-wide systems → master routes. Navigation indexes receive structural rather than gameplay benchmarks. Do not label any entire category optimized until its applicable pages pass.

## Repository-wide content screening update — 2026-12-15

- All 111 baseline pages received an initial content screen, including the earlier 22 pages. 22 distinct guide pages corrected in this pass; two master pages corrected in the preceding pass.
- Corrected current Garden currency (Brass), Vampire boss HP and Slayer XP, Wolf equipment and reward gates, Super Compactor collection gate, Drain/Life Steal guidance across combat and dungeon pages, and stale Foraging references to existing Hunting guides.
- Selected values corroborated against official patch notes and wiki mechanics tables. This is not exhaustive item-by-item source verification; all final acceptance gates remain open. No measured gameplay rates were invented. Rendered-link testing and quantitative route optimization remain pending.
- API integration, hosting, and deferred guide additions remain outside scope.

## Phase 2 kickoff — 2026-12-15

Phase 1 baseline accepted for advancement by the user; unresolved factual claims remain open, not certified. Phase 2 begins with Mining. Three pages now contain documented-input calculations: commission cycle break-even and daily HOTM XP, gemstone speed/Fortune/Pristine comparisons, and powder time-to-goal and investment models. A pre-0.28 short community powder report is explicitly low-confidence and not a sustained benchmark. Remaining Mining pages and all other categories still need Phase 2 work. No API integration or hosting changes. Sources are linked in the modified pages.
