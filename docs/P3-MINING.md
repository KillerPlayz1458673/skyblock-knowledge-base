# Phase 3 — Mining reference batch (2026-12-19)

This first release expands the existing curated world reference from 114 to 174 entries, including 78 locations (previously 40). It does not replace the guide catalog or live game data. Existing canonical IDs are retained.

- Location hierarchy: parent-only metadata, validated for missing references and cycles. The location detail displays ancestries, sub-locations, and typed related records; immediate parent names are searchable. Separately instanced islands remain separate.
- Mining Remastered: Golemforge chapters and the four Deep Caverns layers, including the Enchanted Cult and Piglin settlement. The old Obsidian Sanctuary remains a historical record, not a current layer.
- Dwarven Mines: major mining districts, Forge, palace, library and railroad access.
- Crystal Hollows: all five gemstone regions, crystal structures, Fairy Grotto, key routes and selected NPCs.
- Glacite: Base Camp, Fossil Research Center, cave, lake, mineshafts and excavation.
- Acquisitions: selected exact IDs for Jungle Key, Sludge Juice, Goblin Egg and Suspicious Scrap. Item availability is determined against the deployed cached catalog. Names shared with items or generic terms can opt out of automatic guide linking rather than introduce ambiguous links.
- Sources: every new record carries its source URL and review date. The [0.28 patch announcement](https://hypixel.net/threads/hypixel-skyblock-0-28-mining-remastered-t5-wolf-slayer-revamps-to-fishing-outpost-pet-luck-clover-helmet.6179435/) takes precedence for the rebuilt early islands. Later regional facts use the individual world wiki sources recorded in the dataset.

## Validation

Local tests: 27 Python world/reference/guide tests (database driver stubbed; no database connection), and 36 existing JavaScript calculation/state tests passed. Production UI and exact cached ID availability are not yet verified.

After deployment:
```
python3 scripts/validate-p3.py --base http://192.168.50.16
python3 scripts/validate-p2.py --base http://192.168.50.16
```

The first script checks the live directory IDs, selected details and parent/child links, acquisition IDs and search; it does not claim full coverage. Later work: remaining mining NPCs, drops, shop inventory, location artwork, other islands and P3-04 through P3-08. No full P3 acceptance gate is closed by this batch.
