# Phase 3 — Cross-skill world reference batch (2026-12-19)

Builds on the Mining release. The curated snapshot grows from 174 to 334 records.

| Entity | Mining release | This batch |
| --- | ---: | ---: |
| Locations | 78 | 176 |
| NPCs | 35 | 71 |
| Mobs | 17 | 19 |
| Bosses | 18 | 26 |
| Activities | 11 | 23 |
| Shops | 4 | 7 |
| Events | 1 | 2 |
| Recipes | 9 | 9 |
| Quests | 1 | 1 |

Scope:
- Farming: public Barn, Mushroom Desert, Garden, Greenhouse, composting, pelt merchants and pest equipment.
- Fishing: Bayou, Lotus Atoll, winter fishing, hotspots, lava and Crystal Hollows fishing.
- Foraging/Hunting: Park, Moonglade Marsh, Torrhus Canyon, temples, shard fusion and Safari. Safari is a separate instance linked from its entrance.
- Combat: Spider's Den, The End and Crimson Isle, selected NPCs, bosses and exact equipment/material drop routes.
- Ancestor-aware location search and 67 explicitly curated guide associations, merged with automatically detected guide references (without adding to the rendered-reference counts). Explicit guide associations work even if a name is intentionally excluded from automatic linking.
- Three new curated shop records with selected prices; no claim of full inventory.
- Individual record source links and review dates. Missing odds/stock/requirements are not guessed.

Validation: 34 local Python tests (database driver stub, no production database connection), 36 existing JS state/calculation tests, and catalogue resolution for the curated guide paths. The deployed validator supports representative checks (default) or every record detail (`--all`). Live database, renderer, cached item availability and game measurements are not verified locally.

```
python3 scripts/validate-p3.py --base http://192.168.50.16
python3 scripts/validate-p2.py --base http://192.168.50.16
```

Next: collection/unlock milestones, followed by upgrade/stat/equipment reference, more detailed shop and loot data, Rift areas, and editorial coverage dashboard. None of the full P3 acceptance gates is closed by these batches.
