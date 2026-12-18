---
title: Phase 2 — corpus revision and verification
permalink: /audits/phase-2-revision-2026-12-17/
---

# Phase 2 — corpus revision and verification

Baseline: repository commit `91d358e31f2d583962cd821d8b88314de901103e`. Review date: 2026-12-17. Current game reference: released 0.28 (December 8) and December 15 hotfix. The original [December 15 audit](optimization-audit-2026-12-15.md) remains the historical baseline.

## Scope and result

The entire in-scope P2 corpus was transformed: 16 profile progression guides, 54 activity guides, 12 Slayer profile guides, 12 account-wide system guides and 6 guide indexes (100 pages). The two master route drafts were reconciled with cross-skill dependencies, not fully rewritten as P5 master guides. The nine Dungeon pages remain unchanged as requested. Taming, Runecrafting, Carpentry, Social, Master Mode and Kuudra expansions remain deferred.

All existing detailed progression, recipe tables, source references, aliases and published routes are retained except obsolete duplicated manual contents lists; profile names, source section labels, stale scope wording and selected patch corrections were normalized. A consistent article-type decision block now precedes detailed content, with concrete measurable outcomes and acquisition distinctions. New hypothetical worked examples use explicitly labeled input values rather than invented in-game rates. See the repository guide format standard for future edits.

## Gate results

| Gate | Result | Evidence / remaining gap |
|---|---|---|
| Editorial and structure | Pass, source/rendered catalog | 100 in-scope pages follow common schema, H1, decision section and table; all 111 guide routes preserved. |
| Mechanical | Partial | Selected mechanics and patch notes independently cross-checked (below). Every item-specific stat, recipe, modifier, unlock and drop rate has not been independently verified. |
| Progression | Partial | Action/exit criteria, profile-aware acquisition and activity targets added across the corpus; full feasibility and comparative efficiency still require representative profiles and exact equipment/recipe checks. |
| Mathematical and empirical | Partial | New illustrative calculations checked; sustained rates and benchmark-dependent numerical rankings require current player measurements or reproducible published samples. |
| Profile-specific | Partial | Standard purchase vs Ironman resource retention/time separated in every progression/Slayer pair; individual acquisition paths still require verification. |
| Release | Partial | Markdown catalog rendered, local route/anchor checks passed, 3 new guide tests and 8 existing item-link tests passed; 27 Node tests passed. Five other Python test modules could not import because backend dependencies were missing (including psycopg). Full deployment, current item snapshot, tooltip/artwork and mobile UI checks pending. |

## Source verification performed

These are targeted checks, not a certification that all claims in each page are current. Official released notes take precedence over older Alpha or wiki material. Existing source lists and uncertainty notes remain available in the guides.

| Area | Checked evidence | Result |
|---|---|---|
| Mining | [0.28 live release](https://hypixel.net/threads/hypixel-skyblock-0-28-mining-remastered-t5-wolf-slayer-revamps-to-fishing-outpost-pet-luck-clover-helmet.6179435/), [December 15 hotfix](https://hypixel.net/threads/december-15-skyblock-patch-notes.6182349/), [Commissions](https://hypixelskyblock.minecraft.wiki/w/Commissions), [HotM](https://hypixelskyblock.minecraft.wiki/w/HotM) | Chapter-based entry and collection changes retained; added hotfix note and corrected Uncommon Mining Growth Boost NPC assumption. Confirmed selected powder/commission mechanics; full token-path and yield audit pending. |
| Farming | [Farming](https://hypixelskyblock.minecraft.wiki/w/Farming), [Sowdust](https://hypixelskyblock.minecraft.wiki/w/Sowdust), [farming guide](https://hypixelskyblock.minecraft.wiki/w/Tutorial:Farming_Guide) | Checked Garden 5 pest and Garden 7 Greenhouse gate plus unique Gold crop milestone requirements; keep separate crop, pest, visitor and time-gated economics. |
| Fishing | [0.28 live release](https://hypixel.net/threads/hypixel-skyblock-0-28-mining-remastered-t5-wolf-slayer-revamps-to-fishing-outpost-pet-luck-clover-helmet.6179435/), [Stats](https://hypixelskyblock.minecraft.wiki/w/Stats) | Checked location speed ceilings, changed Sponge compression and trophy frog quality change. Exact updated pity counter boundary remains unresolved; added hotfix objective note. |
| Foraging | [Sweep](https://hypixelskyblock.minecraft.wiki/w/Sweep) | Checked tree-specific threshold table (including effective Helix 230 for five logs and 640 for eleven). Do not infer sustained XP/hour from threshold alone. |
| Hunting | [Hunting](https://hypixelskyblock.minecraft.wiki/w/Hunting), [Hunting Fortune](https://hypixelskyblock.minecraft.wiki/w/Hunting_Fortune), [Critters](https://hypixelskyblock.minecraft.wiki/w/Critter), [Safari](https://hypixelskyblock.minecraft.wiki/w/Critter_Safari), [Tickets](https://hypixelskyblock.minecraft.wiki/w/Safari_Tickets) | Checked XP by rarity and capture type, fortune distinction, tool matching and Safari costs as linked. Fusion inputs and route throughput remain method-specific. |
| Enchanting | [Experimentation Table](https://hypixelskyblock.minecraft.wiki/w/Experimentation_Table), [Experiments](https://hypixelskyblock.minecraft.wiki/w/Superpairs) | Checked Enchanting 10 entry, recipe context and charge model distinction; actual XP rewards depend on tier, charges and matches. |
| Alchemy | [Alchemy](https://hypixelskyblock.minecraft.wiki/w/Alchemy) | Checked XP claim upon removing potion and that glowstone upgrades do not inherently raise base brewing XP; compare actual three-bottle tests, costs and sale value. |
| Combat and Slayer | [Slayer](https://hypixelskyblock.minecraft.wiki/w/Slayer_Bosses), [Tarantula](https://hypixelskyblock.minecraft.wiki/w/Tarantula_Broodfather), [Sven](https://hypixelskyblock.minecraft.wiki/w/Sven_Packmaster), [Voidgloom](https://hypixelskyblock.minecraft.wiki/w/Voidgloom_Seraph), [Inferno](https://hypixelskyblock.minecraft.wiki/w/Inferno_Demonlord), [Riftstalker](https://hypixelskyblock.minecraft.wiki/w/Riftstalker_Bloodfiend) | Reviewed spawning and selected encounter mechanics; official 0.28 Wolf changes override older wiki descriptions. Corrected Healing Talisman/Ring unlock note and Wolfhound/Beast Swipe/Maddox hotfix context. Full tier-by-tier stat and loadout tests pending. |
| Account systems | [Accessory Bag](https://hypixelskyblock.minecraft.wiki/w/Accessory_Bag), [0.27.3 official patch](https://hypixel.net/threads/hypixel-skyblock-0-27-3-magic-find-rework-accessory-bag-revamp-and-more.6169127/), [Minions](https://hypixelskyblock.minecraft.wiki/w/Minions), [Collections](https://hypixelskyblock.minecraft.wiki/w/Collection), [Museum](https://hypixelskyblock.minecraft.wiki/w/Museum), [Rift](https://hypixelskyblock.minecraft.wiki/w/Rift), [Bestiary](https://hypixelskyblock.minecraft.wiki/w/Bestiary), [Levels](https://hypixelskyblock.minecraft.wiki/w/SkyBlock_Levels), [Mayors](https://hypixelskyblock.minecraft.wiki/w/Mayor_Election), [Pets](https://hypixelskyblock.minecraft.wiki/w/Pets) | Confirmed chosen mechanics including purchased materials not granting collection credit, Museum binding, Rift entry, current account-level and minion principles, Pet Growth replacing Pet Luck. Retain per-system source lists and unresolved exceptions. |

## Remaining optimization evidence, by roadmap ID

| ID | Validation required before closure |
|---|---|
| P2-01 | Verify all mining gear/use gates and cost tables; token-valid HOTM builds and exact powder budgets; compare practical commissions, powders and ore/gemstone yields across accessible gear tiers. Audit the live item references. |
| P2-02 | Validate activity prerequisites, repeat rewards, shaft/corpse/fossil probabilities and full-run conditions; obtain measured comparable samples. |
| P2-03 | Check each armor and crop-specialized tool chain, chip and Greenhouse prerequisites; compare crop, pest, visitor and event yields at equivalent setups. |
| P2-04 | Check every rod, armor and equipment gate/current recipes; validate caps and combat handling; measure water, worm, lava and target catches with actual setups. |
| P2-05 | Validate equipment and HOTF budgets, conditional Sweep/break-time stat sources, wood progression and actual full-tree route throughput. |
| P2-06 | Verify each capture-family/tool/attribute/fusion gate; compare sustainable XP and target-shard yield, including Safari tickets and trap cadence. |
| P2-07 | Reconcile all experiment tiers, additional charges and reset behavior; test XP by charge and calendar period. |
| P2-08 | Verify ingredients and actual XP/recovery by batch under specified boosts, with current purchase or self-gather cost. |
| P2-09 | Verify all item use gates and Slayer tiers/abilities after 0.28; compare successful spawn-plus-boss cycle including failures, costs and profile acquisition. |
| P2-10 | Validate full account-system milestones and sources, time gates and practical marginal benefits; don't conflate completion tasks with requirements. |
| P2-11 | Compare representative profiles to full dependency and acquisition graph; confirm live rendered item links/artwork. Master P5 route optimization remains separate. |

## Benchmark collection protocol

Record three or more comparable sessions when feasible, including patch/date, profile, gear, stats, perk setup, active modifiers, consumables, eligible rewards, elapsed time, downtime and failures. Report median and range. Keep one-time XP, rare drops and time-gated waits separate. Compare Standard net income and Ironman true coin fees/material time independently. For Alchemy and Enchanting, compare repeatable batch/charge quantities and calendar duration rather than just active XP/hour.

No in-game player sessions were performed in this environment. No numerical example introduced in this revision should be interpreted as a benchmark or a guaranteed rate.

## Page-level inventory

Each page listed below passed the common metadata/decision structure and rendered-link check. “Pending” means granular source review and applicable empirical checks are still open; index pages have no own gameplay rates but need coverage review. Refer to the specific source/maintenance notes in each page.

| Guide | Type | Profile | Editorial | Remaining verification |
|---|---|---|---|---|
| [skills/alchemy/alchemy-ironman](../skills/alchemy/alchemy-ironman.md) | Progression | Ironman | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/alchemy/alchemy](../skills/alchemy/alchemy.md) | Progression | Standard | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/alchemy/brewing](../skills/alchemy/brewing.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/combat/combat-ironman](../skills/combat/combat-ironman.md) | Progression | Ironman | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/combat/combat](../skills/combat/combat.md) | Progression | Standard | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/combat/slayers/blaze-ironman](../skills/combat/slayers/blaze-ironman.md) | Slayer | Ironman | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/combat/slayers/blaze](../skills/combat/slayers/blaze.md) | Slayer | Standard | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/combat/slayers/enderman-ironman](../skills/combat/slayers/enderman-ironman.md) | Slayer | Ironman | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/combat/slayers/enderman](../skills/combat/slayers/enderman.md) | Slayer | Standard | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/combat/slayers/spider-ironman](../skills/combat/slayers/spider-ironman.md) | Slayer | Ironman | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/combat/slayers/spider](../skills/combat/slayers/spider.md) | Slayer | Standard | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/combat/slayers/vampire-ironman](../skills/combat/slayers/vampire-ironman.md) | Slayer | Ironman | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/combat/slayers/vampire](../skills/combat/slayers/vampire.md) | Slayer | Standard | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/combat/slayers/wolf-ironman](../skills/combat/slayers/wolf-ironman.md) | Slayer | Ironman | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/combat/slayers/wolf](../skills/combat/slayers/wolf.md) | Slayer | Standard | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/combat/slayers/zombie-ironman](../skills/combat/slayers/zombie-ironman.md) | Slayer | Ironman | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/combat/slayers/zombie](../skills/combat/slayers/zombie.md) | Slayer | Standard | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/enchanting/activities/experimentation-table](../skills/enchanting/activities/experimentation-table.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/enchanting/index](../skills/enchanting/index.md) | Guide index | Shared | Pass | Index coverage review |
| [skills/enchanting/ironman/index](../skills/enchanting/ironman/index.md) | Progression | Ironman | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/enchanting/normal/index](../skills/enchanting/normal/index.md) | Progression | Standard | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/farming/activities/composter-and-plots](../skills/farming/activities/composter-and-plots.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/farming/activities/crop-analyzer](../skills/farming/activities/crop-analyzer.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/farming/activities/crop-farming](../skills/farming/activities/crop-farming.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/farming/activities/farming-xp](../skills/farming/activities/farming-xp.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/farming/activities/fortune-and-profit](../skills/farming/activities/fortune-and-profit.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/farming/activities/garden-chips](../skills/farming/activities/garden-chips.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/farming/activities/greenhouse](../skills/farming/activities/greenhouse.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/farming/activities/harvest-feasts](../skills/farming/activities/harvest-feasts.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/farming/activities/index](../skills/farming/activities/index.md) | Guide index | Shared | Pass | Index coverage review |
| [skills/farming/activities/jacobs-contests](../skills/farming/activities/jacobs-contests.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/farming/activities/pest-farming](../skills/farming/activities/pest-farming.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/farming/activities/visitors](../skills/farming/activities/visitors.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/farming/farming-ironman](../skills/farming/farming-ironman.md) | Progression | Ironman | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/farming/farming](../skills/farming/farming.md) | Progression | Standard | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/fishing/activities/fishing-bestiary](../skills/fishing/activities/fishing-bestiary.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/fishing/activities/fishing-festivals](../skills/fishing/activities/fishing-festivals.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/fishing/activities/hotspot-fishing](../skills/fishing/activities/hotspot-fishing.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/fishing/activities/index](../skills/fishing/activities/index.md) | Guide index | Shared | Pass | Index coverage review |
| [skills/fishing/activities/lava-fishing](../skills/fishing/activities/lava-fishing.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/fishing/activities/spooky-fishing](../skills/fishing/activities/spooky-fishing.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/fishing/activities/treasure-fishing](../skills/fishing/activities/treasure-fishing.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/fishing/activities/trophy-fishing](../skills/fishing/activities/trophy-fishing.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/fishing/activities/trophy-frogs](../skills/fishing/activities/trophy-frogs.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/fishing/activities/water-fishing](../skills/fishing/activities/water-fishing.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/fishing/activities/winter-fishing](../skills/fishing/activities/winter-fishing.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/fishing/activities/worm-fishing](../skills/fishing/activities/worm-fishing.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/fishing/fishing-ironman](../skills/fishing/fishing-ironman.md) | Progression | Ironman | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/fishing/fishing](../skills/fishing/fishing.md) | Progression | Standard | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/foraging/activities](../skills/foraging/activities.md) | Guide index | Shared | Pass | Index coverage review |
| [skills/foraging/chapters](../skills/foraging/chapters.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/foraging/contests](../skills/foraging/contests.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/foraging/dailies](../skills/foraging/dailies.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/foraging/essence](../skills/foraging/essence.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/foraging/foraging-ironman](../skills/foraging/foraging-ironman.md) | Progression | Ironman | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/foraging/foraging](../skills/foraging/foraging.md) | Progression | Standard | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/foraging/fortune-profit](../skills/foraging/fortune-profit.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/foraging/heart-of-the-forest](../skills/foraging/heart-of-the-forest.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/foraging/honeyhives](../skills/foraging/honeyhives.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/foraging/sweep](../skills/foraging/sweep.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/foraging/temples](../skills/foraging/temples.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/foraging/tree-cutting](../skills/foraging/tree-cutting.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/foraging/tree-gifts](../skills/foraging/tree-gifts.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/foraging/whispers](../skills/foraging/whispers.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/hunting/activities/attribute-progression](../skills/hunting/activities/attribute-progression.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/hunting/activities/charm-hunting](../skills/hunting/activities/charm-hunting.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/hunting/activities/combat-hunting](../skills/hunting/activities/combat-hunting.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/hunting/activities/critter-safari](../skills/hunting/activities/critter-safari.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/hunting/activities/forest-hunting](../skills/hunting/activities/forest-hunting.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/hunting/activities/hunting-fortune](../skills/hunting/activities/hunting-fortune.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/hunting/activities/hunting-xp](../skills/hunting/activities/hunting-xp.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/hunting/activities/huntraps](../skills/hunting/activities/huntraps.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/hunting/activities/shard-fusion](../skills/hunting/activities/shard-fusion.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/hunting/activities/water-hunting](../skills/hunting/activities/water-hunting.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/hunting/hunting-ironman](../skills/hunting/hunting-ironman.md) | Progression | Ironman | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/hunting/hunting](../skills/hunting/hunting.md) | Progression | Standard | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/hunting/index](../skills/hunting/index.md) | Guide index | Shared | Pass | Index coverage review |
| [skills/mining/activities/commissions](../skills/mining/activities/commissions.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/mining/activities/crystal-nucleus](../skills/mining/activities/crystal-nucleus.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/mining/activities/fossil-excavation](../skills/mining/activities/fossil-excavation.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/mining/activities/gemstone-mining](../skills/mining/activities/gemstone-mining.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/mining/activities/mineshafts](../skills/mining/activities/mineshafts.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/mining/activities/mining-events](../skills/mining/activities/mining-events.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/mining/activities/ore-mining](../skills/mining/activities/ore-mining.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/mining/mining-ironman](../skills/mining/mining-ironman.md) | Progression | Ironman | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/mining/mining](../skills/mining/mining.md) | Progression | Standard | Pass | Detailed mechanics / applicable benchmarks pending |
| [skills/mining/powder-mining](../skills/mining/powder-mining.md) | Activity | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [systems/accessories/index](../systems/accessories/index.md) | Account system | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [systems/bestiary/index](../systems/bestiary/index.md) | Account system | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [systems/collections/index](../systems/collections/index.md) | Account system | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [systems/daily-weekly/index](../systems/daily-weekly/index.md) | Account system | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [systems/economy/index](../systems/economy/index.md) | Account system | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [systems/equipment/index](../systems/equipment/index.md) | Account system | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [systems/index](../systems/index.md) | Guide index | Shared | Pass | Index coverage review |
| [systems/mayors-events/index](../systems/mayors-events/index.md) | Account system | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [systems/minions/index](../systems/minions/index.md) | Account system | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [systems/museum/index](../systems/museum/index.md) | Account system | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [systems/pets/index](../systems/pets/index.md) | Account system | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [systems/rift/index](../systems/rift/index.md) | Account system | Shared | Pass | Detailed mechanics / applicable benchmarks pending |
| [systems/skyblock-levels/index](../systems/skyblock-levels/index.md) | Account system | Shared | Pass | Detailed mechanics / applicable benchmarks pending |

**Next:** P2-01 outstanding Mining verification, with the earlier guide data and this standardized structure as the starting point.
