# SkyBlock Atlas — self-hosted research edition v0.3.0

This repository contains the application, 111 existing guide pages, and the audit tracker. GitHub is source control only. The VM serves the site from local content and Docker Compose.

## Install on skyblockwiki01

Prerequisites: Git, Docker Engine, Docker Compose v2, Python 3, curl, a Docker-enabled user, and a writable /opt/skyblock directory.

```bash
git clone https://github.com/killerplayz1458673/skyblock-knowledge-base.git ~/skyblock-source
cd ~/skyblock-source
bash install.sh
```

Keep the checkout separate from /opt/skyblock. If you installed the original ZIP release, the same procedure upgrades it, preserving .env and the database volume and checking the old guide snapshot against its source commit. No second ZIP transfer is needed.

Default site: http://192.168.50.16. On a fresh install, SKYBLOCK_BIND_IP and SKYBLOCK_HTTP_PORT override defaults. Later, edit the existing .env for address/port changes. Never change the database password there without rotating the actual database credential.

## Update

```bash
cd ~/skyblock-source
git pull --ff-only
bash install.sh
```

The installer stages committed files, detects local guide edits, preserves credentials and named volumes, saves prior files and (if running) a database dump under /opt/skyblock/backups/predeploy-*, builds containers, and checks the deployed guide count and revision. It does not automatically roll back an unhealthy deployment. Local guide modifications are protected by default: commit them upstream or explicitly run SKYBLOCK_REPLACE_LOCAL_CONTENT=1 bash install.sh to replace them (the old content is backed up). Do not use docker compose down -v.

Git is authoritative for new guide changes. Temporary local edits can be made in /opt/skyblock/content and loaded with scripts/reload-content.sh; the next Git deployment will stop if they differ from the previous snapshot.

## Nginx Proxy Manager

Proxy host: HTTP, 192.168.50.16, port 80. Terminate TLS at NPM. Caddy remains an HTTP-only gateway for /api/* to FastAPI and other paths to Next.js. No PostgreSQL or application port is exposed directly.

There is no application authentication in v0.1. Restrict access via trusted LAN/VPN or NPM authentication. Do not expose VM port 80 directly to the internet. NPM access lists do not protect direct LAN access to the VM. No Hypixel API key is needed for public resources.

## Runtime administration

From /opt/skyblock:

```bash
docker compose ps
docker compose logs --tail=100
curl -fsS http://192.168.50.16/api/health
bash scripts/backup.sh
bash scripts/reload-content.sh
```

Health should report database ok, 111 guides, one audit page and the deployed commit for the initial release. /api/link-audit reports unresolved local links, not gameplay facts or external-link validity.

Keep .env, backups and database dumps private; store encrypted copies off the VM. The Git checkout contains no runtime credentials.

## Scope

Frontend: Next.js guide library, search, profile filtering, tables and contents navigation. Backend: FastAPI local content catalog, Markdown renderer, link resolution, health/search, PostgreSQL foundation. Existing skills, progression, systems and audits directories are retained.

Guide optimization is ongoing. Live prices, profile lookup, item database, API-based calculators and administration editing are future releases. Full Docker deployment must be verified on the VM. Dependencies use version ranges and are not yet locked.

For development, install backend/requirements.txt and httpx in a virtual environment, then run python -m unittest discover -s tests -v. Build frontend with npm install and npm run build.

## Public game data (v0.2)

The backend refreshes items, skills and collections every six hours and Bazaar summaries every five minutes, with persistent PostgreSQL caching and last-good snapshot retention. No extra containers or API key are needed. Initial synchronization runs independently of guide availability. Check /game-data/ or /api/game/status for counts, timestamps and errors. Browse /items/ for item records. Skills and collections currently expose expandable resource records; calculators, recipes, auction data and authenticated profile requests are not implemented. The backend must have outbound HTTPS access to api.hypixel.net. Public resources only; no player polling. See https://api.hypixel.net/ and https://developer.hypixel.net/policies/. Tests are included but live synchronization must be verified on the VM.

## Wiki data integration (v0.3)

Guide rendering links unique exact item names in standalone bold text and plain table cells. Ambiguous names and prose are left unchanged. Hover or focus the item link and open its detail page for API stats; native browser hover displays a stat and Bazaar summary. Search includes item results. Skill and collection records now use tables, and the skill calculator uses cumulative XP thresholds and a user-entered XP/hour. No measured training rates are implied. No custom textures or automatic guide fact corrections are included. Existing guide source is unchanged.

## Item reference coverage (v0.3.2)

The backend indexes every imported guide against the cached item snapshot and rebuilds on snapshot changes. Longest full names and verified-in-snapshot ID aliases are preferred; common words and ambiguous names are restricted. Existing links, code and headings are preserved. Explicit Markdown links to `/items/ITEM_ID/` override automatic matching. The read-only `/api/item-reference-audit` reports per-page linked IDs, mention counts and unresolved candidates. These candidates are not necessarily item names; manual review is needed. This does not guarantee every possible item is linked, especially pluralized names, split formatting, pets or variants absent from the API. No additional Hypixel calls are made.

## World reference (v0.4)

Curated world records live in backend/world_records.json, with source and review date per record. The backend imports the release snapshot into PostgreSQL on startup. Browse /world/ or /api/world. The initial 24 records cover locations, NPCs, mobs, recipes and activities; remaining categories are empty until researched. Entity names are linked alongside items where unambiguous. Recipe ingredients are not a comprehensive dependency graph; missing fields are omitted. No third-party bulk dataset is imported. No additional containers or Hypixel API requests.

## World expansion and materials (v0.4.2)

79 curated records. The recipe calculator expands known recipes recursively, aggregates materials, accounts for output batch sizes and rejects cycles. Missing recipe branches remain terminal materials, not verified raw resources. The Super Compactor unlock has conflicting wiki entries (IX vs X); confirm in game. No custom textures or external lore bundle included. Build checks validate record links and a known recipe expansion.

## Supplementary item data (v0.4.4)

The backend downloads a bounded NEU repository archive once per 24 hours, imports exact internal IDs into a separate PostgreSQL table, and retains the last successful import on failure. Source: https://github.com/NotEnoughUpdates/NotEnoughUpdates-REPO (MIT; full notice in backend/NEU-LICENSE.txt). No raw NBT is executed or exposed. Official item stats remain separate; community lore, crafting and Forge ingredients are labeled as such. The item detail endpoint includes curated recipe links and supplementary ingredients. Check /api/game/supplement-status. Outbound HTTPS to GitHub and its archive host is required. Custom textures, full acquisition methods, NPC shops, mob drops and other unsupported recipe types are not inferred.


### Data coverage and reference accuracy (v0.4.4)

- The Items catalog has an All / Hypixel / NEU-only source filter. Community-only records are discoverable by exact internal ID or display name, but may include historical items, templates or variants. Their details are explicitly marked community-only; unavailable official fields remain unset.
- The parser handles legacy crafting grids plus typed crafting and Forge recipes, preserving alternatives, recorded output counts and Forge durations. Malformed or unsupported recipes are ignored, not partially interpreted. A parser-version change triggers one fresh import; previous data stays available if it fails.
- The guide reference index refreshes on either snapshot and accepts explicit links to community-only IDs. Automatic prose matching remains restricted to official IDs and curated world entities; variants are not guessed. Unresolved counts are grouped by reason and may include non-item labels.
- Official requirements remain visible alongside community tooltip lore. Source and snapshot labels distinguish official and community data.

Deploy using the existing source checkout:

```sh
cd ~/skyblock-source && git pull --ff-only && bash install.sh
```

After the new supplement import finishes, verify `/api/health` (version 0.4.4), `/api/game/supplement-status` (new recipe and searchable-record counts), and `/api/item-reference-audit` (both snapshot timestamps and unresolved totals). Browse `/items/` and select NEU only; inspect Super Compactor 3000 and Refined Mithril to check the new crafting and Forge layouts. If the import failed, the previous snapshot remains available; do not delete database volumes.

### World acquisition and cross-reference search (v0.4.5–0.4.6)

Curated world entries now include item acquisition routes keyed by exact internal IDs, with source URLs and review dates. Item pages show these routes separately from NEU recipes; world pages expose the same information and reciprocal entity links. Related guides are drawn from the real reference index and ranked by item mentions; an absent guide link does not imply that the item is inaccessible. The initial expansion covers starter farming tools, Glacite Walker drops, several dungeon and Slayer rewards, trophy fishing and newer Galatea regions. Incomplete routes, unknown odds and unverified requirements are not inferred.

World search accepts names, aliases, item names and structured fields. Item search prioritizes exact IDs and names. After deploying, verify the version and produce a read-only content-audit report from the server:

```sh
python3 /opt/skyblock/scripts/audit-wiki.py --base http://192.168.50.16
```

It includes current data coverage, unresolved internal links, reference review counts and the most frequent candidates. These are editorial review priorities, not proof of inaccurate content. No database or guide data is modified.

### Patch 0.28 reference continuation (v0.4.7)

The world catalog now includes the Golemforge chapter NPCs, Fishing Outpost chapters and Hub Fishing Challenge, all six Hub sea creatures, and Packmaster Soul. Patch-confirmed bait ingredient rates are recorded separately from other drop data; direct item links are created only for IDs confirmed in the supplement repository. Normal and Ironman fishing guides include the same base drop rates.

### Item artwork (v0.4.8)

Visible item references in guides, item/search tables, acquisition and ingredient lists now display existing community-wiki images when available. Item detail headings and hover tooltips use larger icons. Repeated prose references stay compact; recognized armor-set names show a representative chestplate icon, not a fictional item record.

The backend looks up exact PNG/GIF file titles using the community wiki MediaWiki imageinfo API on demand, in batches of up to 20 item IDs. It caches successful and missing metadata in memory, backs off after upstream failures, and does not download or redistribute the artwork. Five manually verified image URLs are included as a small fallback. Browsers load the returned images directly from the attributed Hypixel SkyBlock Wiki; the wiki may receive the client's IP address. Missing artwork is hidden without affecting text, tooltips or guide navigation. Coverage depends on matching filenames and external service availability; it is not guaranteed for every item or variant.

After installation, verify the lookup (include an item outside the manually verified set):

```sh
curl -fsS 'http://192.168.50.16/api/item-artwork?ids=ASPECT_OF_THE_END&ids=LIVID_DAGGER&ids=GLACITE_CHESTPLATE' | python3 -m json.tool
```

Then open an item page and a mining/combat guide to check the icon, tooltip and equipment table. The first lookup for uncached artwork may take a few seconds. If a particular file is absent, its name remains visible; no substitute game asset is fabricated.

### Expandable ingredient recipes (v0.4.9)

On item acquisition pages, select the plus button beside a known ingredient to load its own crafting or Forge recipe, acquisition sources and material calculator links without navigating away. Expand further ingredients as needed; item icons and hover tooltips remain active. The target quantity is adjustable (1–10,000); nested requirements scale by the parent's displayed quantity, with batch rounding for multi-output recipes. Unknown output counts remain explicitly unscaled. Alternative recipes are independent, and repeated materials and surplus are not consolidated into a single shopping list. Cycles and deep nesting are bounded. Forge durations are shown per batch in readable units.

Run the recipe calculation regression tests from the repository root with `node --test tests/test_recipe_math.mjs`. After deployment, open a drill's item page and expand Golden Plate or Drill Motor.

### Homepage daily tracker (v0.5.0)

The homepage includes a manual daily checklist with 64 built-in tasks (39 daily allowances/bonuses or seasonal actions, 25 recurring cooldown or maintenance checks). It covers mining, enchanting, dungeons, Crimson Isle, farming, foraging, hunting, account activities and maintenance. Repeated activities support numeric progress; checking the box completes the target. Customize to hide locked, irrelevant or expensive optional activities, or add personal tasks. Source links and notes distinguish actual in-game reset schedules from regular check-ins.

The checklist resets at **midnight in the browser's local time zone**. It checks the current calendar date while open and on return, including after sleep or a missed day. Hidden and custom task settings persist. State is stored in the current browser's localStorage, with same-origin tab synchronization; it is not an account or server-side profile tracker. In-game daily bonuses, UTC resets and cooldowns may differ from the checklist's reset. The catalog is curated and may not cover every conditional reward or future patch.

Test from the repository root: `TZ=America/New_York node --test tests/test_daily_tracker.mjs tests/test_recipe_math.mjs`. After deployment, check a task, reload the homepage, adjust a counter and verify Customize. The date rollover tests do not modify the server clock.

### Consolidated materials calculator (v0.5.1)

Item acquisition pages now offer **Calculate total materials** alongside the independent expandable recipes. Enter the desired quantity and any owned raw or intermediate materials. The calculator combines shared dependencies before rounding batches, then lists remaining acquisition quantities, crafting/Forge steps and surplus. Choose alternative recorded recipes or obtain an intermediate directly. Bazaar API buyPrice estimates are indicative partial subtotals; missing prices are not zero. Total Forge time is summed slot time, not elapsed time. Missing recipes, cycles, unknown outputs and expansion limits are shown rather than guessed. Inventory and route choices are in-memory page state only; no server-side tracker storage or database changes.

Run `node --test tests/test_material_calculator.mjs tests/test_recipe_math.mjs tests/test_daily_tracker.mjs` from the repository root. Deploy through the existing installer and open a drill item page; calculate the total materials, increase target quantity and enter some owned ingredients.

### Upgrade planner (v0.5.2)

Open **Upgrade planner** in navigation or use **Add to upgrade planner** from any item page. Search the item catalog and add up to 30 different targets (1–10,000 of each). A single shared dependency graph combines demand for intermediate and terminal materials, including when a target is also needed to craft another target. Enter actual quantities owned or mark a terminal material fully owned; update inventory manually after consuming resources. Choose a recorded recipe or obtain an item directly. The combined list shows remaining materials, indicative Bazaar subtotals, craft batches, surplus and Forge slot time.

Targets, inventory and route choices are saved in browser localStorage under `atlas-upgrade-planner-v1`; there is no new server-side persistence, account integration or cross-device sync. This is a planning tool, not an automatic inventory reader or a cheapest-route optimizer. Missing data and cyclic recipes remain flagged; price and time estimates may be partial.

Test from the repository root with `node --test tests/test_upgrade_planner.mjs tests/test_material_calculator.mjs tests/test_recipe_math.mjs tests/test_daily_tracker.mjs`. After deployment, add two equipment targets from different item pages, change quantities, mark a material owned and reload the planner to verify persistence.

### Phase 2 guide corpus revision (2026-12-17)

The 100 in-scope skill, activity, Slayer, account-system and index pages now follow a common editorial format with profile-aware progression and measurable checkpoints. The two master drafts received a cross-skill dependency matrix. The existing nine Dungeon guides were preserved. The [roadmap](ROADMAP.md), [guide standard](docs/GUIDE-STANDARD.md) and [revision audit](audits/phase-2-revision-2026-12-17.md) record current scope, targeted source checks and remaining empirical/mechanical validation. This is a content revision, not an assertion of exhaustive game-fact validation or measured optimum rates.

The deployed catalog should contain 111 guides and two audit pages after installation. API version stays 0.5.2. Run `python -m unittest discover -s tests -p test_phase2_guides.py -v` with the backend requirements installed. Use the established installer for the new content snapshot and verify the catalog, item references and rendered guides on the VM.

## Optional account integration (v0.6.0)

Create an appropriate API application/key in the Hypixel developer dashboard (https://developer.hypixel.net/). Use only for your authorized personal deployment, within Hypixel API policies. Add `HYPIXEL_API_KEY=your_key` to **/opt/skyblock/.env**, not the Git checkout, and restart the backend (`docker compose up -d --force-recreate backend` from /opt/skyblock). Keep the file private. Never send the key to the browser or commit it. Deploy via the normal installer first.

Open /profile/ and explicitly look up your Minecraft Java username or UUID, then select a profile. Enable relevant in-game API settings if desired. Snapshots are browser-session local; the service caches only filtered data for sixty minutes in memory, with bounded cache size and request limits. There is no automatic polling, login, account ownership verification or new persistent player database. Restrict the entire service to trusted LAN/VPN users. Only main inventory and sacks are used for optional material calculations; equipped items, ender chest, backpacks and hidden data are not automatically treated as available crafting stock. Manual quantities override observed values. Refresh explicitly after gameplay; no missing item proves nonownership. Museum lookup is separate and requires a recent player lookup.

Check configuration without exposing the key: `curl -fsS http://192.168.50.16/api/profile/status`.


## Account progression and completion (v0.7.0)

After updating, open /profile/ and look up the selected profile again. The dashboard now provides profile-specific skill gates, guide-derived gear routes, collection tier progress from cached public thresholds, known accessory upgrade families plus the official item catalogue, and recorded minion-tier crafts with recipe links into the material planner. Garden and Museum are separate, explicit queries. Bestiary kills, Rift trophies/souls, personal Garden copper, available skill-tree XP keys, backpacks, wardrobe and vault are supported when present in the response.

- Account snapshots remain session-local, server summaries are cached in memory for 60 minutes, and no player history, automatic polling or new database tables are created. A new lookup may show cached data; the displayed timestamp is the upstream snapshot time.
- Collection omissions are unknown, not zero; counts are lifetime collection, not material inventory. Item ownership is only evidence from the returned containers; nested containers and museum/Rift items are not normal crafting stock.
- Accessory upgrade-family candidates are curated from exact NEU IDs and the factual relationships in [SkyCrypt's accessory reference](https://github.com/SkyCryptWebsite/SkyCrypt/blob/master/src/constants/accessories.js), filtered against current official catalog records or observed IDs. The family catalogue is not an authoritative reconstruction of the new in-game family menu. No ungrouped item is counted as a separate family.
- Minions use exact generator IDs, matching both API craft-ID spellings. Co-op contributions, uncatalogued crafts and shop/event-only tiers may differ. Legacy single-tier minion crafting recipes have a documented one-minion output; unrecorded acquisition costs remain unknown. Plan material stock against actual inventory, not craft history.
- Guide-derived HOTM thresholds and account milestones use the repository's audited December 18 guides; tier/XP requirements are not proof of quest completion. Heart of the Mountain can remain unknown if upstream omits the XP or uses an unrecognized field; inspect returned skill-tree XP keys. Gear paths are examples, not an optimized global gear ranking.
- Field names were cross-checked with the [Hypixel API reference](https://api.hypixel.net/) and [SkyCrypt Types](https://github.com/SkyCryptWebsite/SkyCrypt-Types). The API policy prohibits automated tracking of player histories; see [Hypixel API policies](https://developer.hypixel.net/policies/).
- Validate /api/health, /api/game/progression-catalog, /api/profile/lookup, /api/profile/garden and /api/profile/museum on the deployed VM. Garden, Museum and current HOTM field mapping require live verification after this release.

## Atlas visual refresh (v0.7.1)

The interface has an original dark/light palette, responsive navigation, self-hosted floating-island hero artwork, visual skill XP cards, profile statistics, and equipment/inventory grids. Artwork is served locally from the frontend container; game item artwork retains the existing attributed lookup. No profile data, tracker storage keys, recipe calculations, API access or guide URLs changed. Test the homepage and profile, both themes, item tooltips and mobile navigation after deployment.

## P2 validation checkpoint

Phase 2 validation is the active priority before P3. Farming stage tables clarify Garden 5 pest access, and the account minion checkpoint uses every crafted-slot threshold. After the usual deployment, run from the source checkout:

```bash
cd ~/skyblock-source
python3 scripts/validate-p2.py --base http://192.168.50.16
```

This read-only check fetches every deployed guide and checks source coverage, headings, anchors, item links/index consistency and a sample of cached item details. See [live validation protocol](docs/P2-LIVE-VALIDATION.md) for visual and gameplay evidence. No profile requests, server writes or in-game actions are performed. Passing is not proof that source facts or item matches are exhaustive.
