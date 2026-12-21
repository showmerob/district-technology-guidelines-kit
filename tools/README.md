# Build Tools for District Technology Guidelines Kit

This directory contains the Node.js static site generator (`build-site.mjs`) and helper scripts that turn Markdown files and single-source JSON grade-band data into a complete static website and print-ready cards.

## Prerequisites

- Node.js 18 or newer
- npm (to install `marked`)
- Optional for PDF/PNG rendering: Microsoft Edge installed at `/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge` (macOS) or Chromium/Playwright

## Install Dependencies

Run once from the repository root:

```bash
cd tools && npm install && cd ..
```

## Rebuild the Site and Generated Cards

Whenever you edit `data/levels.json`, `data/crosswalk.json`, or any Markdown document, run:

```bash
node tools/build-site.mjs
```

### What `tools/build-site.mjs` Generates Automatically

1. **Per-level Markdown and HTML pages (from `data/levels.json` and `data/crosswalk.json`):**
   - `docs/quick-reference-<level-id>.md` and `.html` (one per grade band)
   - `docs/family-guide-<level-id>.md` and `.html` (one-page family guide per grade band)
2. **Data-driven Markdown markers expanded inside hand-authored docs:**
   - `<!-- levels:legend -->` (color-coded grade-band badge strip)
   - `<!-- levels:cards -->` (grade-band overview cards with links to quick-reference and family guides)
   - `<!-- levels:table -->` (full sourced grade-band crosswalk table on `docs/screen-time-by-grade-band.md`)
   - `<!-- levels:staff-tables -->` (two-column `Guideline | What This Looks Like` tables per level on `docs/staff-guidelines.md`, adding `Screens down` for Grades 6 to 12)
   - `<!-- levels:examples-table -->` (`Grade Band | High-Quality Example | Why It Works`)
   - `<!-- levels:accounts-table -->` (leveled account and content-filtering ladder)
   - `<!-- levels:digcit-table -->` (`Grade Band | Key Focus Areas | Classroom Integration Ideas`)
   - `<!-- levels:skills-grid -->` (`I` / `D` / `M` K-12 scope-and-sequence skills grid mapped to ISTE and Common Sense)
   - `<!-- levels:scope -->` (per-level ISTE, Common Sense, and learning goals summary)
   - `<!-- levels:student-sections -->` (student-friendly per-level sections on `docs/student-guidelines.md`)
   - `<!-- levels:family-links -->` (links to all five per-level family one-pagers)
   - `<!-- levels:ai-cards -->` (web view of all four Student AI Cards plus the AI-Use Statement Card)
   - `<!-- levels:ai-levels -->` (High School Assignment AI Use Levels 0 to 3)
   - `<!-- levels:quality-test -->` (5-question lesson quality test)
   - `<!-- levels:use-frame -->` (Active / Transitional / Passive three-column frame)
3. **Print-ready HTML cards in `printables/`:**
   - `printables/quick-reference-<level-id>.html` (all 5 grade bands)
   - `printables/family-guide-<level-id>.html` (all 5 grade bands)
   - `printables/quick-reference-staff.html`
   - `printables/student-ai-card-k-2.html`, `student-ai-card-3-5.html`, `student-ai-card-middle.html`, `student-ai-card-high.html`, and `student-ai-statement-card.html`
4. **State Alignment Markdown and HTML pages (via `tools/build-states.mjs` from `data/states.json` and `data/state-crosswalk.json`):**
   - `docs/states/index.md` and `.html` (50 states + DC tile grid map, national summary table, Featured: Kansas callout, and sortable jurisdiction directory)
   - `docs/states/<code-lower>.md` and `.html` for all 51 jurisdictions
5. **Rendered HTML next to every `.md` file** in the root, `docs/`, and `docs/states/`, complete with responsive navigation, breadcrumbs, phase progress indicator, accessible callouts, placeholder highlighting (`{{...}}`), printables preview panels, and vendored Mermaid diagrams.

## Refreshing State Alignment Data

To regenerate the `learning_commons` section of `data/states.json` from the open Learning Commons Knowledge Graph CDN JSONL exports (CC BY 4.0, no API key required):

```bash
node tools/refresh-learning-commons.mjs --version v1.18.0 --data-date 2026-12-17
node tools/build-site.mjs
node tools/check-site.mjs
```

See [docs/states/README-data.md](../docs/states/README-data.md) for details on Learning Commons exports, K-12 AI Policy Tracker updates, and verifying official CS standards links.

## Generate Printable PDFs and PNG Previews

After `node tools/build-site.mjs`, render matching `.pdf` and `.png` files for every HTML card in `printables/`:

```bash
node tools/render-printables.mjs
```

`render-printables.mjs` uses headless Microsoft Edge (`--headless=new --print-to-pdf` and `--screenshot`) to generate one-page US Letter PDFs and crisp PNG previews next to each `printables/*.html` file, then re-run `node tools/build-site.mjs` if you want newly created PNG previews embedded automatically into the quick-reference web pages.

## Swapping In Your District's Levels

To rename grade bands or change how grades are grouped:

1. Edit `data/levels.json` (update `id`, `name`, `shortName`, `subtitle`, `grades`, `ages`, `isteAgeBand`, `color`, `bg`, `border`, `label`, `summary`).
2. Update matching keys in `data/crosswalk.json` (under `levels` and in each `skillsGrid` row).
3. Remove any obsolete generated `docs/quick-reference-*.md`, `docs/family-guide-*.md`, or `printables/*.html` files for old level IDs, then run `node tools/build-site.mjs` and `node tools/render-printables.mjs`.
