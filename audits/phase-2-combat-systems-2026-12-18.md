---
title: Phase 2 Combat, systems and dependency follow-up
permalink: /audits/phase-2-combat-systems-2026-12-18/
---

# Phase 2 Combat, systems and dependency follow-up

Review date: December 18, 2026. Scope: P2-09–11. This is the source/math and progression consistency pass, following the [P2-01–08 follow-up](phase-2-mechanics-2026-12-17.md) and [initial revision](phase-2-revision-2026-12-17.md). It is not a claim of live measurements or exhaustive item validation.

## P2-09 — Combat and Slayer

| Check | Evidence | Outcome |
|---|---|---|
| Slayer milestone XP, fee, reward XP, prior clears | [Slayer](https://hypixelskyblock.minecraft.wiki/w/Slayer), individual boss tables | Twelve profile-specific boss pages now show independent tier budgets and fee per Slayer XP; test recalculates actual Markdown rows and compares profiles. Distinguish Combat XP to spawn from Slayer XP earned. |
| Wolf 0.28 | [Released patch](https://hypixel.net/threads/hypixel-skyblock-0-28-mining-remastered-t5-wolf-slayer-revamps-to-fishing-outpost-pet-luck-clover-helmet.6179435/) | Confirm new T5, Mana Flux 4, Mastiff 5, Overflux 6, Plasma Nucleus 8, updated recipes and spawn goals; older wiki/alpha notes are superseded. Check live RNG Meter availability. |
| Spider T5 and gear | [Boss](https://hypixelskyblock.minecraft.wiki/w/Tarantula_Broodfather), [Scorpion Foil](https://hypixelskyblock.minecraft.wiki/w/Scorpion_Foil) | Two-phase HP, award after second phase, Spider 7/Combat 25 gate, upgrade recipe ledger. |
| Healing and effective health | [Healing](https://hypixelskyblock.minecraft.wiki/w/Healing), [Effective Health](https://hypixelskyblock.minecraft.wiki/w/Effective_Health), [Florid Zombie Sword](https://hypixelskyblock.minecraft.wiki/w/Florid_Zombie_Sword) | Zombie levels 1/3/6/7, heal totals, defense versus true defense, separate dungeonized item use from gathering inputs. |
| Enderman and Blaze | [Voidedge](https://hypixelskyblock.minecraft.wiki/w/Voidedge_Katana), [Kindlebane](https://hypixelskyblock.minecraft.wiki/w/Kindlebane_Dagger), [Mawdredge](https://hypixelskyblock.minecraft.wiki/w/Mawdredge_Dagger) | Refined Mithril dependency; two-stage paired dagger reserve including nine Gold Magmafish and 32 Inferno Vertices; explicit earlier-tier first clear option. |
| Vampire | [Vampire Slayer](https://hypixelskyblock.minecraft.wiki/w/Vampire_Slayer), [Riftstalker](https://hypixelskyblock.minecraft.wiki/w/Riftstalker_Bloodfiend) | Local Motes and XP separated from regular Slayer currency; prior tier requirements and local equipment. |
| General Combat | [Combat](https://hypixelskyblock.minecraft.wiki/w/Combat), [Wisdom](https://hypixelskyblock.minecraft.wiki/w/Combat_Wisdom) | XP stage deficits, effective health and healing availability; avoid treating one-time Bestiary claims as steady XP. |

All fee examples exclude discounts and additional costs; actual death rate, rarity, drops, route time and full build performance remain unmeasured.

## P2-10 — Account systems

All twelve detailed system pages have expanded quantitative or dependency checkpoints.

| System | Added or reconciled evidence |
|---|---|
| Accessories | [AP](https://hypixelskyblock.minecraft.wiki/w/Accessory_Power), [0.27.3](https://hypixel.net/threads/hypixel-skyblock-0-27-3-magic-find-rework-accessory-bag-revamp-and-more.6169127/): rarity deltas, logarithmic scalable stat multiplier, power requirement and tuning. Official Special rarity change takes precedence over stale wiki rarity rows. |
| Minions | [Minions](https://hypixelskyblock.minecraft.wiki/w/Minions): progression slots from unique tiers, example two-action production model. |
| Pets | [Pets](https://hypixelskyblock.minecraft.wiki/w/Pets): cross-skill XP factors, Pet Growth terminology, rarity upgrade timing and source planning. |
| Equipment | Slot-specific acquisition/gate references; conditional stats and dungeonized use distinguished. |
| Collections | [Collections](https://hypixelskyblock.minecraft.wiki/w/Collection): bought items versus eligible collection gains and recipe stock. |
| Economy | [Bazaar](https://hypixelskyblock.minecraft.wiki/w/Bazaar): fee-adjusted example and cash reserve; no fixed current profit claims. |
| Bestiary | [Bestiary](https://hypixelskyblock.minecraft.wiki/w/Bestiary): family tiers versus overall milestones and claim planning. |
| Museum | [Museum](https://hypixelskyblock.minecraft.wiki/w/Museum): milestone XP, rewards and donation tradeoffs. |
| Rift | [Rift Dimension](https://hypixelskyblock.minecraft.wiki/w/Rift_Dimension): entry allowance, local gear, ordered Timecharm gates. |
| SkyBlock Levels | [SkyBlock Levels](https://hypixelskyblock.minecraft.wiki/w/SkyBlock_Levels): budget for next profile level; distinct XP sources. |
| Mayors and events | [Election](https://hypixelskyblock.minecraft.wiki/w/Mayor_Election): in-game year cadence and active perk checks. |
| Daily/weekly | Separate free experiment regeneration, paid reset, commission bonus pool, Rift Infusions and passive timers. Homepage completion remains browser-local and is not game-state evidence. |

## P2-11 — Cross-skill consistency

- Standard and Ironman master drafts have a prerequisite matrix across Combat, Slayer, Fishing, Mining, Foraging, Garden, minions, experiments and Rift. Master guide remains a draft pending P5; no single linear route asserted.
- Reciprocal recipe guidance added in Fishing → Blaze, Mining → Enderman and Foraging → Wolf. Profile-specific links point toward the appropriate route.
- First-clear alternatives and explicit readiness added to avoid requiring gear unlocked after the relevant Slayer target. Existing dungeon floor articles are unchanged; their full loadout pass remains outside this workstream.
- Source reconciliation retains 0.28 Wolf gates, Accessory Power (formerly Magical Power), Pet Growth (formerly Pet Luck), Peony equipment, HOTM gates, and Cobblestone IX/Coal VII collection gates. Check post-patch tooltips where the imported/wiki record is older.
- Entire catalog: check resolving routes and anchors, file structure, linked item regression, and published paired Slayer table parity. These are static tests and do not certify in-game mechanics.

## Remaining six-gate validation

No access to the private deployment, Minecraft gameplay/profile, or actual live menus in this pass. Before declaring P2 complete: validate all item references/artwork in the deployed build, source-check remaining gear/recipe exceptions, confirm menu unlock requirements and current prices, then collect representative solo clear/spawn and activity measurements. P2-01–08 empirical gaps remain in their previous audit. P3-01 can proceed as the next data workstream while those checks remain tracked.

## Automated regression results

- Guide structure, links and anchors: 3 passed.
- P2 calculation tests (both passes): 12 passed, including published paired Slayer budgets and fee columns.
- Item-reference parser tests: 8 passed.
- Browser-local daily tracker, recipes, material calculator and upgrade planner: 27 passed.
- Total for this targeted suite: 50 passed; no production deployment or full backend integration test performed.
