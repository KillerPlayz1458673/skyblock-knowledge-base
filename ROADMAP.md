# SkyBlock Atlas — project roadmap

**Baseline:** 2026-12-17 · application v0.5.2 · base commit `84c187eceab26199d76f0e8c255fdbf1c9675c4e`

This file is the project backlog and decision log. The goal is a progression-first, self-hosted Hypixel SkyBlock wiki with OSRS-Wiki-level depth, correctness and practical utility for Standard and Ironman. Tools support that goal; they do not replace completing the knowledge base.

## How to use this roadmap

- Resume the highest-priority unfinished workstream below unless the owner explicitly changes priorities. P2-01 through P2-11 received two source/math passes and the deployed automated checks passed. The owner elected to defer exhaustive in-game checks rather than require inaccessible progression. **P3-01: Location/island reference** is now the active development priority; P2 verification remains a maintenance backlog. The corpus-wide structure pass is shipped; no guide is marked fully verified without supporting evidence.
- Keep stable IDs. Add new tasks here before starting them; record scope changes and deferred work instead of dropping them.
- Statuses: **Done** = implementation delivered; **Partial** = implemented or written but scope/validation incomplete; **Planned** = not started or not established; **Deferred** = intentionally postponed. **Done** does not imply every game fact or deployment was independently verified.
- Treat a written guide, imported item record, working calculator and verified game mechanic as separate milestones.
- For each completed task, update its status, evidence (commit, tests, source/review date, or owner verification), remaining risks, and next task in this file. Don't mark a phase complete while its acceptance criteria are unmet.
- Update the roadmap in the same change as related work where practical. No arbitrary release dates or version promises; use the next appropriate release number when implementation is ready.

## Owner decisions and design standards

| Decision | Status |
| --- | --- |
| Personal progression resource; Standard and Ironman paths where strategies differ | Active |
| Self-host on the existing Ubuntu VM with Docker Compose; GitHub is source control | Active |
| Wiki-style navigation, concise useful tables, equipment images and clear ordered progression; avoid generic filler and artificial prose | Active |
| Reuse verified item IDs, source URLs, patch/review dates and explicit assumptions; distinguish game requirements from recommendations | Active |
| Cite and verify current mechanics. Compare official information, community wiki and relevant community testing; do not invent rates or gates | Active |
| Browser-local daily/planner state; server-side tracker persistence explicitly skipped | Active |
| Taming, Runecrafting, Carpentry and Social standalone progression coverage deferred | Deferred |
| Existing Dungeoneering Entrance–F7 guide set left intact as agreed; major planned expansions require review | Deferred from current guide rewrite |
| Master Mode and Kuudra advanced encounter-guide expansion not initially requested | Deferred |
| Public API integration first; authenticated profile lookup is a later separately scoped feature | Active |

## Baseline: what has actually shipped

Status is based on the repository README, code releases and previously reported server output. Runtime verification is only claimed where the owner supplied evidence.

| ID | Work | Status | Evidence / remaining gap |
| --- | --- | --- | --- |
| F-01 | Self-hosted wiki migration, FastAPI, Next.js, PostgreSQL, Caddy, installer, backups and health endpoint | Done | Existing VM works; preserve local edits, credentials and volumes; future releases still need deployment checks |
| F-02 | Standard/Ironman guide routes, skill/account navigation, search, article contents, templates | Done | Initial corpus shipped; guide quality and consistency remain P2/P5 |
| F-03 | Initial guide corpus and audit | Done | 111 guide pages plus audit at original baseline; user-reported item audit scanned 112 pages. This is coverage, not factual validation |
| D-01 | Hypixel public items, skills, collections, Bazaar snapshots and cached status | Done | v0.2; current freshness and errors visible; broader data work in P3 |
| D-02 | Item matching, item search, item references and in-game-style hover tooltips | Partial | v0.3–0.4; exact ID matching implemented, variants/ambiguities require manual review |
| D-03 | NEU supplement, community-only items, lore, crafting and Forge recipes | Partial | v0.4.4; owner reported 9,359 supplement records, 5,356 matched official items, 1,635 matched with ingredients on 2026-12-16. Other acquisition types and record completeness remain unverified |
| D-04 | Item images in guides, references, tooltips and item pages | Partial | v0.4.8; dynamic wiki image lookup, missing images not fabricated; comprehensive coverage unverified |
| D-05 | World references, item acquisition links, related guide links and world search | Partial | v0.4–0.4.7; curated subset only; P3/P4 remain |
| D-06 | Item reference audit | Done | Owner reported 112/112 pages, 2,347 mentions and 450 unique items scanned on 2026-12-16; unresolved candidates still need editorial review |
| T-01 | Skill XP from cumulative thresholds and user-entered XP/hour | Done | v0.3; does not provide validated activity rates |
| T-02 | Expandable recipes, combined ingredient quantities, ownership deductions, batch rounding, alternate routes, indicative Bazaar subtotal, summed Forge time | Done | v0.4.9–v0.5.1; calculation tests passed; missing recipes/prices and cycles explicit |
| T-03 | Homepage daily tracker (64 built-in daily and recurring check-in tasks) | Done | v0.5.0; browser-local midnight and localStorage; not a complete mapping of all game-specific reset times |
| T-04 | Multi-target upgrade planner, shared material and inventory calculations, browser-local plan saving | Done | v0.5.2; 27 JS regression tests passed; full frontend build/live deployment verification pending |

## Ordered remaining work

Priority order is deliberate. Finish a coherent vertical slice before adding unrelated tools. Dependencies describe the data or validation needed; not every parent workstream must be fully complete before useful incremental releases.

### P2 — Phase 2 progression-guide optimization (development delivered; validation backlog)

**Goal:** Turn the existing guide corpus into actionable, tested, progression-first advice.

**2026-12-19 validation checkpoint:** [Targeted source checks and corrections](audits/phase-2-validation-2026-12-19.md) and the [live validation protocol](docs/P2-LIVE-VALIDATION.md) are available. P2 verification remains open: owner confirmed the deployed corpus validator passed all 116 routes on revision `eab5197`; all 175 reported item ambiguities replay cleanly against a local exact-ID fixture. Owner-confirmed deployment of `bd565ae` passed 116 routes, 503 unique items, 2,722 mentions, zero errors and ten non-item editorial candidates. Final owner-confirmed revision `8033b2b` passed all 116 routes with zero remaining review candidates and zero errors. Automated reference-index gate complete; initial four-record Forge and artwork metadata checks implemented, including source-conflicted unlocks and variant artwork corrections. Owner-confirmed bounded media validator: four Forge recipes and eight artwork URLs verified, no errors; seven-plate drill total confirmed. Two Forge unlocks remain source-conflicted. Inspect remaining live display and collect gameplay evidence opportunistically, without blocking P3.

**2026-12-17 editorial release:** all 100 in-scope skill, activity, Slayer, system and index pages received uniform front matter, profile-specific action/exit criteria and activity measurement guidance. Both master drafts received a dependency reconciliation, not a full P5 rewrite. The [Phase 2 revision audit](audits/phase-2-revision-2026-12-17.md) records source checks and remaining verification gates; [Guide standard](docs/GUIDE-STANDARD.md) establishes the format. All P2 tasks remain Partial until independent mechanics/rate verification and live checks are evidenced. The [P2-09–11 follow-up](audits/phase-2-combat-systems-2026-12-18.md) records the Combat, system and cross-skill checks. The [P2-01–08 mechanics follow-up](audits/phase-2-mechanics-2026-12-17.md) records the second pass, calculable budgets and explicit unresolved gates.

| ID | Task | Status | Acceptance criteria |
| --- | --- | --- | --- |
| P2-01 | Mining: Standard and Ironman | Source/math pass shipped; live verification open | Audit gear milestones, HotM requirements, tools/drills, powder paths, activity routes and relevant perk trees. Validate early/mid/late game choices, unlock gates, upgrades, stat breakpoints, realistic XP/profit assumptions and Ironman acquisition. Link exact items and activity guides. |
| P2-02 | Mining activity guides | Source/math pass shipped; live verification open | Validate powder methods, commission paths, gemstone/ore activities, relevant mineshaft and other supported methods; indicate prerequisites and alternatives. Separate measured rates from estimates. |
| P2-03 | Farming: Standard and Ironman | Source/math pass shipped; live verification open | Verify Garden progression, equipment milestones, crops, contests, visitors, pests, fortune, costs and activity-specific paths; quantify rates with assumptions. |
| P2-04 | Fishing: Standard and Ironman | Source/math pass shipped; live verification open | Validate fishing equipment, water/lava routes, trophies, contests, sea creatures, requirements and rates by progression bracket. |
| P2-05 | Foraging: Standard and Ironman | Source/math pass shipped; live verification open | Verify current progression, sweep, contests, forests/activities, gear, unlock gates, XP and alternate routes. |
| P2-06 | Hunting: Standard and Ironman | Source/math pass shipped; live verification open | Audit shard/attribute progression, traps, critter safari, charm/forest/water/combat hunting, shard fusion, fortune and XP guides. |
| P2-07 | Enchanting | Source/math pass shipped; live verification open | Validate experiments, progression, XP sources, gates and accessible gear/enchant guidance, with profile distinctions where material. |
| P2-08 | Alchemy | Source/math pass shipped; live verification open | Verify brewing routes, ingredient costs, XP calculations, and Ironman alternatives. |
| P2-09 | Combat and Slayer guides | Source/math pass shipped; live verification open | Validate practical gear/loadouts, boss tier readiness, slayer progression, actual requirements versus suggested thresholds, cost/rates, Standard/Ironman alternatives and item links. |
| P2-10 | Account-wide systems | Source/math pass shipped; live verification open | Revisit accessories/Magical Power, pets, equipment, minions, economy, SkyBlock Levels, collections, Bestiary, Museum, Rift, mayors/events and recurring activities. Add milestone targets, requirements, tradeoffs and cross-skill effects. |
| P2-11 | Cross-skill and progression consistency pass | Source/math pass shipped; live verification open | Ensure later guides do not assume gear or levels unavailable on the recommended earlier path. Audit duplicated/contradictory advice and terminology. |

**Definition of a completed guide (all six gates):**

1. Editorial: concise wiki formatting, useful tables, readable progression images, source links, no inaccessible equipment recommended without a prior route.
2. Mechanical: current patch requirements, unlocks, drops, formulas, perk effects and item identities checked against sources; mark unresolved facts explicitly.
3. Progression: clear ordered paths with starting conditions, recommended gear, milestones, activities and alternate choices instead of a generic gear list.
4. Mathematical: formula inputs, units, rounding and assumptions documented; XP/time/profit/material estimates tested or clearly labeled as provisional. No fictional measurements.
5. Profile-specific: distinguish Standard purchasing options from Ironman acquisition; identify relevant account constraints.
6. Final validation: links, artwork, item IDs, presentation and navigation checked. Record sources/review date, test evidence and outstanding uncertainties.

**Owner decision (2026-12-19):** move forward to Phase 3. The delivered guide/source/math work and automated reference validation will not be repeated wholesale. Keep the six-gate definition and the P2 rows' outstanding verification statuses; live gameplay cannot be required at the owner's current progression stage.

**Non-blocking P2 maintenance backlog**
- Confirm the source-conflicted Forge unlock levels and remaining specific mechanics from reliable evidence as available.
- Collect representative gameplay rates as the owner naturally unlocks relevant activities; distinguish measured results from estimates.
- Inspect remaining visual/rendering, tooltip, artwork, item-recall and recipe samples; correct reproducible defects.
- Preserve earlier audit findings and apply targeted fixes when game patches or stronger evidence warrant them.

### P3 — Interconnected world reference database (current priority)

**Dependencies:** public/supplement data and exact IDs already imported. Expand in research-backed batches, starting with Mining while retaining P2 verification as a non-blocking maintenance backlog. Mining and cross-skill batches: 334 curated world records, including 176 locations (up from the original 114/40). Hierarchy, typed relationships, 67 curated guide links and selected acquisition/shop routes are implemented; production validation is pending. See [Mining batch notes](docs/P3-MINING.md) and [cross-skill batch notes](docs/P3-WORLD.md). Extend existing canonical records and routes rather than rebuilding the system.

| ID | Task | Status | Acceptance criteria |
| --- | --- | --- | --- |
| P3-01 | Location/island reference | Partial | Searchable records for relevant islands/regions and sublocations, access requirements, activities, linked NPCs, mobs and drops; sources and review dates. |
| P3-02 | NPC and shop reference | Partial | Names, locations, services, unlocks, verified shop items and price/currency or explicitly unknown terms; reciprocal item and location links. |
| P3-03 | Mobs, bosses and loot tables | Partial | Verified entity, location, requirements, drops, probability/conditions where known, related activities and guide links. No invented odds. |
| P3-04 | Collections and unlock browser | Partial | Browser implemented with cached thresholds, exact/unique unlock links, selected profile estimates, verified variant mappings, associated minion families and selected world sources. Production and exhaustive source coverage remain pending. See [collection browser notes](docs/P3-COLLECTIONS.md). |
| P3-05 | Enchantments, reforges, gemstones, upgrades | Planned | Structured type/tier, legal targets, prerequisites, effects, stacking rules, acquisition, costs and links where verified. |
| P3-06 | Pets, accessories, power stones, attributes, equipment | Partial | Add canonical variant/tier handling, abilities/stats/requirements as available, source data and reciprocal progression references. Keep community-only or historical variants labeled. |
| P3-07 | Activities, events, mayors and game mechanics reference | Partial | Link game activities to locations, NPCs, prerequisites, rewards and relevant guides; record true schedule rules with sources. |
| P3-08 | Coverage dashboard and data audit | Partial | Show counts by entity kind, verified/partial/missing status, stale review dates, unresolved IDs, missing art and missing links. Identify actionable editorial queues; don't imply 100% coverage from import counts. |

### P4 — Item acquisition and recipes

| ID | Task | Status | Acceptance criteria |
| --- | --- | --- | --- |
| P4-01 | Complete acquisition routes progressively | Partial | For progression-relevant items link crafting/Forge, NPC trade/shop, mob/boss drop, quest, collection/unlock and other applicable routes. Include verified quantity/currency, gates, chances and conditional requirements or explicit unknowns. |
| P4-02 | Extend structured recipes and variants | Partial | Review unsupported recipe types, ambiguous output counts, variant IDs and cyclic/reversible recipes; preserve alternatives, attribution and missing branches without guessing. |
| P4-03 | Item image/tooltip/link coverage | Partial | Audit all guide references against canonical item IDs; prioritize progression equipment, variants, missing art and false positives; preserve attribution and distinguish official stats/community lore. |
| P4-04 | Acquisition and calculator cross-check | Planned | Sample major upgrade paths across skills, verify amounts, costs, batch rounding, duration, direct routes and unknowns against current records. Test regressions. |

### P5 — Master account progression

**Dependencies:** validated skill and account-system progression slices (P2) and the acquisition/reference data relevant to those slices (P3/P4).

| ID | Task | Status | Acceptance criteria |
| --- | --- | --- | --- |
| P5-01 | Standard master progression | Partial | Coherent ordered account roadmap from a new profile through major milestones with gear, prerequisite skills, system unlocks, budgets, alternatives and links to deeper guides. |
| P5-02 | Ironman master progression | Partial | Independent self-sufficient path with material/coin sourcing, mandatory cross-skill unlocks, grinds, branching activity choices and realistic milestone sequence. |
| P5-03 | Personal progression checklist | Planned | Milestones with explicit prerequisites, manual completion, profile-appropriate paths, ability to skip optional goals, links to guides/upgrade planner; browser-local persistence. |
| P5-04 | Progression coverage/consistency matrix | Planned | Test representative starting and established profiles against all in-scope paths; identify blocked/missing/contradictory steps. Avoid pretending a single path is optimal for every player. |

### P6 — Equipment and stat comparison tools

**Dependencies:** verified gear data and stat mechanics (P2, P3-05/06, P4).

| ID | Task | Status | Acceptance criteria |
| --- | --- | --- | --- |
| P6-01 | Side-by-side gear comparisons | Planned | Compare items by supported stats, rarity, category, actual unlocks, sources and indicative costs; display category/variant limitations. |
| P6-02 | Loadout and stat calculator | Planned | Compare combined gear/pets/equipment and supported modifiers using verified formulas; distinguish base stats, conditional modifiers and assumptions; test breakpoints and rounding. |
| P6-03 | Gear upgrade recommendations | Planned | Compare marginal benefit/cost or material/time investment using transparent assumptions and relevant stat thresholds, not universal best-in-slot claims. |

### P7 — Hypixel profile integration (later separate scope)

| ID | Task | Status | Acceptance criteria |
| --- | --- | --- | --- |
| P7-01 | Read-only profile lookup | Core lookup verified on Papaya; expanded fields awaiting live verification | Review current official API access/policies first; opt-in profile selection and clear missing/disabled API fields. Keep secrets server-side and avoid excessive polling. No server-side tracker persistence is authorized by this task. |
| P7-02 | Personal progression recommendations | Skill gates and gear paths implemented; exhaustive optimization pending P5 | Compare available skill, gear and account unlock data against verified P5 milestones. Explain why each suggestion appears and what remains unknown. Manual fallback for unavailable data. |
| P7-03 | Ironman-aware tracking | Profile mode and inventory data live verified; expanded trackers pending live verification | Show profile-specific progress and material goals based on available data or manual inputs; no automatic inventory completeness claim. Browser-local tracker preferences. |
| P7-04 | Collection completion | Implemented; live catalog verification pending | Compare reported amounts with current public collection tiers. Unknown values must not be zeroed. |
| P7-05 | Accessory completion | Implemented; family coverage audit pending | Observed ownership, curated exact-ID upgrade families and searchable official accessory catalog. |
| P7-06 | Minion tier tracker | Implemented; live catalog verification pending | Match recorded crafts to available IDs and link recorded acquisition recipes; preserve co-op and catalog limitations. |
| P7-07 | Expanded account systems | Implemented; live verification pending | Backpack, wardrobe, vault, HOTM/HOTF diagnostic fields, Bestiary, Rift, Garden and Museum; no continuous polling. |

### P8 — Calculators and market tools

| ID | Task | Status | Acceptance criteria |
| --- | --- | --- | --- |
| P8-01 | Skill/activity XP and time planners | Partial | Extend existing XP calculator with validated skill-specific activity assumptions, optional user-measured rates and milestone breakpoints. |
| P8-02 | Craft-versus-obtain estimates | Partial | Build on material/upgrade planner; compare recorded crafting, direct sourcing and available Bazaar price estimates consistently; flag partial estimates and fees/slippage assumptions. |
| P8-03 | Bazaar and market comparison | Planned | Verify API price semantics, snapshot freshness, quantities, supported fees and limits. Auction data only where authorized and reliable; avoid treating headline prices as guaranteed trades. |
| P8-04 | Resource and profit/time calculators | Planned | Activity-specific formulas based on verified inputs (e.g. fortune, rates, powder, XP, Forge time); user-supplied measurements/assumptions; test units and math. |

### P9 — Tracker and calendar expansion (after core guide/data work)

| ID | Task | Status | Acceptance criteria |
| --- | --- | --- | --- |
| P9-01 | Weekly tracker | Planned | Source-backed weekly activities, actual reset/cooldown rules, progress counters and browser-local settings. Distinguish game resets from user-defined check-ins. |
| P9-02 | SkyBlock event calendar | Planned | Verified game-calendar conversion and schedules where supported, upcoming/active events and countdowns, source/update labels, guide links; indicate uncertain/random schedules instead of promising them. |
| P9-03 | Custom cooldowns and Forge timers | Planned | Browser-local manual timers with accurate persisted deadlines and reload/sleep handling; distinguish summed Forge slot time from actual concurrent completion. |
| P9-04 | Daily tracker completeness | Partial | Audit existing 64 tasks against sources/current patch, include unlock/customization options and distinguish actual daily allowances, seasonal activities and manual reminders. Preserve explicit local-midnight checklist behavior unless owner approves changing it. |

### P10 — Maintainability, administration and final validation

| ID | Task | Status | Acceptance criteria |
| --- | --- | --- | --- |
| P10-01 | Content maintenance and administration | Planned | Define safe editing workflow, source/review tracking and rollback; preserve Git-authoritative guide content. If admin UI is approved, protect editing and secrets with access control; avoid exposing editing publicly. |
| P10-02 | Automated regression and deployment checks | Partial | Existing Python/Node tests; add repeatable frontend build and browser smoke checks, verified health/snapshot endpoints, navigation/search/item/tooltip/recipe/planner/daily checks. Record owner verification separately. |
| P10-03 | Data freshness, failure and security checks | Partial | Validate last-good snapshot behavior, update failure reporting, rate limits, locked/repeatable dependencies where practical, backups/restore and intended LAN/VPN deployment. |
| P10-04 | Comprehensive accuracy and UX audit | Planned | Review every in-scope guide using six gates, verify cross-links/coverage, sample calculations and inaccessible states, test desktop/mobile layouts, publish remaining limitations/actionable findings. Not a substitute for per-release audits. |

## Explicitly deferred / not authorized

- Server-side tracker storage or cross-device tracker synchronization (owner explicitly skipped it).
- Standalone Taming, Runecrafting, Carpentry and Social guide expansion.
- Rewrite of existing Entrance–F7 dungeon guides, Master Mode or dedicated Kuudra advanced encounter guides until separately prioritized.
- Automatic game inventory reading, mod/overlay development, public multi-user accounts, monetization or public exposure: not part of the approved current scope. Do not treat ideas as commitments.
- Replacing the self-hosted project with edits to another wiki: discussed as a possibility, not an approved migration.

## Decision log and handoff

| Date | Decision / milestone |
| --- | --- |
| 2026-12-05 | Original scope: progression-first wiki, Standard/Ironman, skill/activity/gear progression, verified sources and templates. |
| 2026-12-15 | Initial guide corpus and account systems, followed by repository-wide audit. Phase 2 approved: optimize rates, milestones, gear, profit/time, Ironman routes and cross-skill ordering; Mining first. |
| 2026-12-16 | Self-hosted wiki and data integration developed, including NEU supplement, item audit, artwork, expandable recipes and acquisition links. |
| 2026-12-17 | Owner requested homepage daily tracker and then skipped server-side tracker storage in favor of calculations. v0.5.1 materials calculator and v0.5.2 browser-local upgrade planner shipped. |
| 2026-12-17 | Owner flagged roadmap drift. Establish this living roadmap and resume the original progression/data objectives before further dashboard expansion. |
| 2026-12-19 | Owner approved moving on to P3; P2 development is delivered and remaining live/exhaustive checks are retained in a non-blocking maintenance backlog. |
| 2026-12-19 | Owner directed P2 validation first; corrected minion thresholds and Farming unlock wording, added deployed per-page checks and gameplay evidence protocol. |
| 2026-12-18 | Completed the additional P2-09–11 source/math and dependency pass; Phase 2 development pass proceeds to P3 while empirical and exhaustive validation remains open. |
| 2026-12-17 | Owner approved the full Phase 2 revision. All 100 in-scope pages structurally revised, two master drafts reconciled, selected patch/mechanics checked and corpus tests added. Empirical and exhaustive fact verification remains open; no dashboard expansion. |

### Immediate next tasks

- **P3-01–03/07 (active):** Mining and cross-skill world expansion delivered (334 records). Validate on the deployed VM with `scripts/validate-p3.py`; remaining detailed NPCs, shop stock, loot tables, Rift subregions and art are pending. P3-04 collection browser implemented; validate on the VM with `scripts/validate-collections.py`. Next: equipment and upgrades (P3-05/06), then data coverage dashboard. Preserve historical records and canonical routes. P3-08 now has a representative smoke validator with optional exhaustive record detail checks; full coverage dashboard remains pending.
- P2-01–11 maintenance: the 116-route API validator passed; collect remaining visual, item-identity, gameplay and conflicting-source evidence as available without requiring the owner to grind or holding up P3.

The initial roadmap-only commit did not require deployment. The Phase 2 editorial/content release does require the established installer to import the revised guide snapshot; it does not change the application API version. Run the guide-corpus checks and live post-deployment validation.
