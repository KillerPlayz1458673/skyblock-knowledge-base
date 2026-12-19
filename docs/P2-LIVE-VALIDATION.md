# Phase 2 live validation

Owner decision (2026-12-19): Phase 2 development is delivered and Phase 3 may proceed; outstanding verification is a maintenance backlog, not a prerequisite for P3. Collect evidence naturally as activities become accessible. Do not purchase gear, spend Bits or change a profile simply for testing. Mark unavailable activities blocked with the actual gate.

## 1. Server evidence

From the existing Git checkout on the VM, after the normal deployment:

```bash
cd ~/skyblock-source
python3 scripts/validate-p2.py --base http://192.168.50.16
```

The script compares the checkout's guide sources with deployed catalog routes, fetches every article from the local API, verifies headings and item-reference IDs/counts against the index, checks anchors and samples twelve cached item details. A nonzero exit indicates a problem. It makes no player requests and does not change data. If a synchronized snapshot changes during the run, rerun once; investigate repeated mismatches. It is a wiring test, not a completeness or correctness claim about the item matcher.

To review remaining ambiguous/unmatched labels, use `python3 scripts/audit-wiki.py --base http://192.168.50.16`. Candidate counts include non-items. Review actual guide context before creating aliases.

**Status (2026-12-19):** passed on deployed revision `8033b2b51382d0985a15a0633f651920accfdd8b`: 116/116 pages, 503 referenced items, 2,722 mentions, 12 detail samples, zero candidates and zero errors. Re-run following substantive changes.

## 2. Visual and recipe evidence

Run the bounded recipe/artwork metadata check after deploying:

```bash
python3 scripts/validate-p2-media.py --base http://192.168.50.16
```

It checks four selected Forge recipes against reviewed quantities, output and time, and requests artwork metadata for eight real items and one nonexistent ID. The artwork endpoint may request public wiki metadata for uncached names; no player data or database writes are involved. A `review` result with empty errors is expected: two source-conflicted HOTM gates require an in-game check, and actual image display is not tested by metadata alone.

**Status (2026-12-19):** owner confirmed four recipe records and all eight image URLs, one intentionally nonexistent ID unavailable, distinct necklace art URLs, and no errors. Two source-conflicted gates remain; the owner confirmed the seven-plate total, not all visual checks.

Open [Titanium Drill X355](http://192.168.50.16/items/TITANIUM_DRILL_1/) and expand the motor and its plate, then the six direct plates. At quantity one, the consolidated requirement is seven plates (not six), seven Refined Diamonds, 14 Enchanted Gold Blocks and 35 Glacite Jewels; these are intermediate targets, not extra raw materials to add to the total. At quantity two those figures double. Check the displayed Forge duration per batch rather than interpreting it as total elapsed time. Compare the motor and plate unlock levels in the actual Forge if accessible; community sources disagree.


On desktop and narrow/mobile viewport, inspect the homepage, all eight skill hubs, both profile variants of a representative progression guide for each skill, a Slayer page and a system page. Check headings, navigation, long tables, readable images, dark/light styling and item hover tooltips. Open a drill recipe, expand Drill Motor and Golden Plate, verify counts and the item detail links; open armor set previews and confirm the depicted set matches the label. Capture a screenshot or URL and a short pass/fail note for each defect. Check dashboard unknown values using a real profile only when the owner explicitly chooses to do so; do not collect private profile details for the audit.

## 3. Gameplay evidence

Record actual elapsed wall time, not just time spent clicking. For repeatable activities aim for three independent sessions with the same gear, stat buffs, region and method. If only one trial is possible, keep it labeled as a single observation. Do not mix one-off rewards and repeatable XP, or theoretical market value and realized revenue. Use safe, already unlocked activities.

| Workstream | First practical check | Record |
|---|---|---|
| P2-01 | Inspect next mining tool and HOTM gates in live menus; compare current Forge recipe to guide | HOTM, requirements, ingredient counts, displayed stats |
| P2-02 | Three 10-minute commission or powder sessions | Starting/ending XP and powder, completed commissions, daily bonus, downtime, costs |
| P2-03 | Three 15-minute crop sessions; inspect pest unlock if available | Garden/Farming levels, crop, tool, Fortune/Wisdom, pests, crop counts and XP |
| P2-04 | Three 10-minute water or lava sessions | Region, rod, displayed Fishing Speed, SCC, casts, catches, XP, kill time; separate trophy catches |
| P2-05 | Three 10-minute tree sessions | Tree type, Toughness, Sweep, logs per swing, Foraging XP, gear |
| P2-06 | Repeat already unlocked shard route; collect one existing trap cycle | Target, capture attempts, shards, Hunting Fortune, time, rarity, modifiers |
| P2-07 | One ordinary free experimentation charge | Charge count and timer, tier, starting/ending XP, add-on and main rewards; no paid reset required |
| P2-08 | One already-planned three-bottle brewing batch | Ingredient, Wisdom, starting/ending XP, actual bottle count, NPC sell preview |
| P2-09 | Three already-safe Slayer clears | Boss/tier, build, spawn and clear time, fees, deaths, Slayer XP, drops; don't force inaccessible tiers |
| P2-10 | Compare one account menu (e.g. unique minion crafts and next slot); collect one known-interval minion | Menu gate/threshold, craft count, interval, modifiers and output; distinguish co-op and member data |
| P2-11 | Check prerequisites of next planned upgrade | Profile mode, requirement chain, self-obtainable inputs or legal purchase route, blockers |

### Observation template

- Date and patch; profile mode (no username required):
- P2 ID, guide route, activity, gear and relevant stats:
- Prerequisites currently met / blocked:
- Start/end time, XP, counters, resources, costs:
- One-off rewards, interruptions, deaths, modifiers:
- Actual output/hour = net repeatable output × 60 / elapsed minutes:
- Source or screenshot of contradicted mechanic (if applicable):
- Outcome: pass / contradiction / provisional / blocked.

For readiness or tier unlocks, use menu evidence instead of an hourly rate. A single successful route does not establish universal optimality. Close each P2 row only when its roadmap gates and unresolved items in earlier audits are addressed; add measured results to the dated audit record, not to an unqualified guide rate.
