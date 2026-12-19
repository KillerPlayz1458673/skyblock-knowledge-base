# Phase 3 — Collection browser (2026-12-19)

The browser is served at `/game-data/collections/`. Individual collection routes preserve the exact upstream collection ID (including variant punctuation). Existing `/api/game/collections` retains its original schema for the profile dashboard; the new `/api/game/collection-browser` returns enriched definitions from the cached collections and item data, without any new upstream API calls or persistent player records.

- Search by collection, category, resource ID, or unlock label; filter by observed progress.
- Each collection page lists tiers, cumulative amounts, raw reward text, estimated personal progress, linked items, minions and related skill/collection guides.
- Exact resource IDs are used before any reviewed alias. A small mapping of individually checked NEU variant IDs (e.g. `LOG:2` → `LOG-2`) supports links when the official item is not cached. No generic colon/dash substitution.
- Unlock labels only link to uniquely named catalog items, with a singular recipe suffix removed when appropriate. Minion recipe labels are associated with a uniquely matched tier-I minion and the exact internal-ID family. This does not assert every minion tier is crafted through a collection. Ambiguous/absent items and non-item bonuses retain the original label.
- Selected acquisition locations link to the 334-record world database; curated item acquisitions are appended where exact IDs match. Shop or drop availability is not an assertion of collection credit.
- Progress uses only explicit nonnegative amounts from the selected browser-tab profile. Missing amounts and incomplete or inconsistent threshold sequences are not assumed to be zero or maxed; member counts may differ from co-op totals. No polling or new player data storage.
- Links also appear on the profile's Collections tab, item details (where a resource/collection ID is known), the sidebar and collection guide.

Sources: [Hypixel API](https://api.hypixel.net/), [collection definitions](https://api.hypixel.net/v2/resources/skyblock/collections), [NEU item repository](https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO), and the source URLs on curated world entities. Live data remains authoritative for thresholds; no static thresholds are substituted.

Local verification: 50 Python collection/world/catalog/reference/validator tests (driver stub for database-free execution), 39 JavaScript math/state tests. No frontend production build, actual server cache or in-game collection credit verified in this workspace.

After deployment:
```bash
python3 scripts/validate-collections.py --base http://192.168.50.16
```

This checks snapshot parity, raw reward labels, exact item routes and incomplete threshold sequences. An unlinked reward is not necessarily an error: bonuses, set unlocks and unmatched labels may not have one exact item. Detailed acquisition/requirement coverage, item variants, and full P3 acceptance remain open.
