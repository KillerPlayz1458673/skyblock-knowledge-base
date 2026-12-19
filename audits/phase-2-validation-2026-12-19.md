---
title: Phase 2 validation checkpoint
permalink: /audits/phase-2-validation-2026-12-19/
---

# Phase 2 validation checkpoint

Review date: December 19, 2026. Owner priority: finish P2 validation before P3 development. This checkpoint builds on the [mechanics](phase-2-mechanics-2026-12-17.md), [Combat and systems](phase-2-combat-systems-2026-12-18.md) and [editorial](phase-2-revision-2026-12-17.md) audits. These are targeted checks, not exhaustive gameplay verification.

## Confirmed corrections and checks

| Workstream | Source check | Result |
|---|---|---|
| P2-01–02 Mining | [Commissions](https://hypixelskyblock.minecraft.wiki/w/Commissions), [0.28 release](https://hypixel.net/threads/hypixel-skyblock-0-28-mining-remastered-t5-wolf-slayer-revamps-to-fishing-outpost-pet-luck-clover-helmet.6179435/) | Commission rewards distinguish Mining XP, HOTM XP and region powder. Previous tool/perk and live-rate gates remain. |
| P2-03 Farming | [Pests](https://hypixelskyblock.minecraft.wiki/w/Pests), [Tater Armor](https://hypixelskyblock.minecraft.wiki/w/Tater_Armor) | Clarified pest availability at Garden 5 in both profile stage tables; verified current Tater naming already used in the guides. |
| P2-04 Fishing | [Flaming Worm](https://hypixelskyblock.minecraft.wiki/w/Flaming_Worm), [Topaz Rod](https://hypixelskyblock.minecraft.wiki/w/Topaz_Rod) | Confirmed creature Fishing 19 and actual Precursor Remnants lava location; HOTM V is a Topaz Rod requirement, not a separate creature-level gate. Existing detailed activity guide distinguishes these. Current speed formula remains provisional. |
| P2-05 Foraging | [Sweep](https://hypixelskyblock.minecraft.wiki/w/Sweep) | Source confirms Toughness changes the effective logs broken; on zero-Toughness trees cap is 36 total. Actual higher-Toughness behavior remains unmeasured. |
| P2-06 Hunting | [Huntraps](https://hypixelskyblock.minecraft.wiki/w/Huntraps) | Trap tier multiplier precedes the additive applicable location/attribute modifiers; verify live catch duration. |
| P2-07 Enchanting | [Experiments](https://hypixelskyblock.minecraft.wiki/w/Experiments) | Source confirms three-charge storage, 24-hour renewal and additional purchase prices 150/300/500 Bits (950 total). No paid reset performed. |
| P2-08 Alchemy | [Alchemy](https://hypixelskyblock.minecraft.wiki/w/Alchemy), [community brewing guide](https://hypixelskyblock.minecraft.wiki/w/Tutorial:Alchemy_Guide) | Sugar Cane batch model and glowstone not adding brewing XP remain supported by sources. Actual three-bottle batch and resale remain open. |
| P2-09 Combat/Slayer | Prior follow-up and [released 0.28 notes](https://hypixel.net/threads/hypixel-skyblock-0-28-mining-remastered-t5-wolf-slayer-revamps-to-fishing-outpost-pet-luck-clover-helmet.6179435/) | Regression coverage includes both profiles' published Slayer tier budgets. Rechecking live gates, all loadouts and success rates is outstanding. |
| P2-10 Account systems | [Minions](https://hypixelskyblock.minecraft.wiki/w/Minions), [profile upgrades](https://hypixelskyblock.minecraft.wiki/w/Account_%26_Profile_Upgrades) | Fixed incomplete slot milestone table and profile next-slot calculation (100 → 125, etc.). 27 craft-based slots plus 5 Elizabeth slots; do not infer current co-op slots from member-only records. Wiki prose and permanent threshold table differ on the total; verify any temporary bonus in game. |
| P2-11 Consistency | Corpus regression, both profile stage-table corrections | Same pest gate and minion threshold logic across profile/guide usage. Other dependency issues and master guide remain open. |

## Verification evidence

- Added a read-only per-article deployed API validation utility and regression tests. It checks deployed source identities, headings, links, item reference index consistency, and a sample of item-detail responses.
- Local catalog: 111 guides and five audit pages; all 116 article heading checks passed, with zero unresolved local links in the corpus regression. JavaScript: 36 tests passed; Python: 35 passed, five test modules could not import because psycopg is unavailable in this execution environment. The focused Phase 2 and validator tests all passed (20).
- Server execution **passed**, as reported by the owner after deployment of revision `eab5197602a7b57fe8ad05b8966f1a8bef2fadf0`: database healthy, 111 guide pages plus five audit pages; all 116 expected article routes checked, 477 unique rendered items, 2,544 mentions, 12 item details sampled, no validation errors. The preceding 115-page audit also reported zero unresolved local links, 175 ambiguous item mentions and 197 unmatched labels. The later validator still reported 372 review candidates. Visual inspection and item-identity review remain open; an API pass does not prove correct tooltips or game mechanics.
- Review of the earlier audit identified 29 known structural labels accounting for 187 occurrences in the owner-provided report (such as class names and guide section prefixes) that are not item names. These exact labels are excluded from the unmatched-label heuristic; actual ambiguities and unknown explicit IDs remain reportable. All ten item-matcher tests passed locally. Reduction is not yet measured on the deployed server. The owner then supplied every ambiguous candidate ID. Offline corpus replay against those exact groups (175 original occurrences) now reports zero ambiguities: 126 regular/starred same-name occurrences prefer the regular ID, 20 necklace occurrences use explicit contextual variants, 11 consumable references select the current God Potion ID, 17 crop references prefer functional resources and one scarf reference selects the first eligible tier. The Rift guide explicitly links both local and overworld versions. See [God Potion](https://hypixelskyblock.minecraft.wiki/w/God_Potion), [Rift Necklace](https://hypixelskyblock.minecraft.wiki/w/Rift_Necklace), [Melon](https://hypixelskyblock.minecraft.wiki/w/Melon), [Mushroom](https://hypixelskyblock.minecraft.wiki/w/Mushroom). A third candidate prevents automatic variant selection. Explicit item URLs still select their exact IDs. A fresh deployed audit is required; fixture replay does not establish recall for the entire live catalog. The Ironman Alchemy armor chain was also aligned with the current [Farming armor progression](https://hypixelskyblock.minecraft.wiki/w/Armor).
- Empirical gameplay is unmeasured. The repository's live validation protocol (docs/P2-LIVE-VALIDATION.md) specifies evidence and controlled observations for all eleven P2 workstreams.
- No gameplay, player data, paid actions or live VM access was used for this checkpoint.

## Decision

Retain all P2 workstreams as partial. Finish the live checks and outstanding source conflicts before moving on to P3. Do not substitute hypothetical rates for observed data.
