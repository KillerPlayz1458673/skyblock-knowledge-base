# Hypixel SkyBlock Progression Wiki

Phase 1 covers two fresh-profile routes, Mining and Combat foundations, starter gear and activity gates. The skill directory links to community references for the eleven other skills.

## Build and test

With Node.js 24, run `node build.mjs` followed by `node test.mjs`. Open `site/index.html` for an offline preview. Paths work under the repository subdirectory. The build has no external dependencies. Zensical offers Markdown navigation and search but requires a separate installation. This foundation uses a small static generator for the shared progression records and a reproducible local build.

## Edit a guide

Copy a Markdown file from `templates/` into `guides/`. Use JSON front matter between the delimiter lines and a plain-text Markdown introductory paragraph. The stable guide ID becomes the page filename. Link milestone IDs in display order and related guide IDs in `next`. Keep IDs stable to preserve bookmarks and browser-local checklist state.

In `data/milestones.json`, each stable key identifies a title, suggested action, primary source ID, numeric requirements and optional equipment upgrade. Requirements describe the gate for the stated outcome. Store profile applicability on the guide. Reference records in `data/sources.json` identify publisher, title, URL, revision where available, review date and supported claim. Check cited mechanics against the linked revision before merging an edit.

## GitHub Pages

Enable GitHub Actions under Settings → Pages → Build and deployment. Open a pull request for editorial review. Pull requests build and test. Merging to main deploys the tested artifact through the github-pages environment.
