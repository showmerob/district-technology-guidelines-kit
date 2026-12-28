# Changelog

All notable changes to the District Technology Guidelines Kit are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### December 28, 2026

#### Added
- **How current is this data?:** Added a plain-language data currency section to `docs/states/index.md` (via `tools/build-states.mjs`) and `docs/states/README-data.md` documenting quarterly full refreshes, immediate rechecks when state bills or rules change, and per-state last-verified dates.
- **Nebraska LB 937 (2026):** Added a data-driven "Related state law" subsection to `docs/states/ne.md` summarizing LB 937 (2026) and the LB 599 K-12 Education Cybersecurity Act provisions from the Nebraska Legislature Unicameral Update (April 13, 2026), keeping Nebraska's AI guidance status as "none found".
- **Florida Rule 6A-1.0957 rule development notice:** Added a data-driven note on `docs/states/fl.md` for the December 18, 2026 Florida Administrative Register Notice of Rule Development (notice 31734634), noting that the October 29, 2026 adopted rule and July 1, 2027 adoption deadline still stand.
- **Google Search without AI notes (PR #1):** Added the `ftc-google-search` reference to `data/crosswalk.json` (K, 1-2, and 3-5 accounts and filtering), `docs/staff-guidelines.md`, `docs/quick-reference-staff.md`, and a "Federal Enforcement and Platform Controls" section in `docs/sources.md`.

#### Changed
- **Learning Commons v1.18.0 and Florida 18 requirements (PR #1):** Ported PR #1 onto `main`, refreshing Learning Commons Knowledge Graph data to v1.18.0 (data updated 2026-12-17), updating `data/case-link-map.json`, updating K-12 AI Policy Tracker metadata to 2026-12-17, and adding Florida Rule 6A-1.0957 details (final rule ID 31488060, 18 minimum policy requirements, and summary) while preserving all later `main` research, print CSS, dashboard, and Maryland AI page updates.
- **Minnesota AI guidance date:** Updated Minnesota Department of Education AI guidance publication date to June 2026 (`2026-06`) and `last_verified` to `2026-12-22`.

## [0.3.0] - 2026-12-16

### Added
- **Using This Kit with AI Assistants (`docs/using-with-ai-tools.md`):** Step-by-step, vendor-neutral guide for using district-approved AI assistants (Google Gemini and NotebookLM, ChatGPT, Claude, and Microsoft 365 Copilot) to draft, adapt, summarize, and check kit documents. Includes a workflow diagram, data privacy and account guardrails, a prominent human-review requirement, a file-loading table of real kit files, general setup steps per assistant family, seven ready-to-paste starter prompts grounded in this kit, and practical drafting tips.
- Added links to the new AI assistants guide from `README.md`, `docs/index.md`, root `index.html`, and the "Start here" navigation group and pager in `tools/build-site.mjs`.
- Updated `tools/check-site.mjs` to allow references to Gemini, ChatGPT, and Claude in documentation while keeping all other checks intact.

### Fixed
- State alignment pages: replaced about 500 dead standards links (CASE records on the bare satchelcommons.com host now return 404). Each record now points to a verified working CASE record (the state's own Satchel Commons or CommonGood host where it still exists, otherwise the public OpenSALT CASE resolver). Where a record no longer exists anywhere, the link goes to the state education agency's official standards page.
- tools/refresh-learning-commons.mjs now applies data/case-link-map.json so a data refresh does not bring the dead links back.

## [0.2.0] - 2026-12-13

### Added
- **State Alignment section covering all 50 states plus DC (`docs/states/`):**
  - `data/state-crosswalk.json` mapping all five standards categories from `data/states.json` (`tech_production`, `digital_research`, `media_literacy`, `technology_and_society`, `ai`) and the five grade-band levels from `data/levels.json` to concrete staff, student, scope-and-sequence, screen-time, family guide, and quick-reference pages in `docs/`.
  - `tools/build-states.mjs` generating `docs/states/index.md` (with an honest "How this alignment works" box, a "Featured: Kansas" callout, national summary count table, 11x8 color-coded tile grid map of all 51 jurisdictions, and sortable jurisdiction directory) and 51 per-jurisdiction alignment pages (`docs/states/<code-lower>.md`) with status badges, honest alignment lines, official CS standards links, K-12 AI guidance metadata, Learning Commons framework tables, category-by-level crosswalks, representative CC BY 4.0 example standards linked to CASE URIs, district action checklists, and full Learning Commons and K-12 AI Policy Tracker attribution statements.
  - `docs/states/README-data.md` documenting how to refresh Learning Commons open CDN JSONL exports (CC BY 4.0, noting the REST API requires a free API key), K-12 AI Policy Tracker data, and official CS standards links.
  - `tools/refresh-learning-commons.mjs` streaming script to download `nodes.jsonl` and `relationships.jsonl` from `https://cdn.learningcommons.org/knowledge-graph/<version>/exports/` and regenerate the `learning_commons` portion of `data/states.json` with documented category regexes while preserving `cs_standards` and `ai_guidance`.
- Hooked `tools/build-states.mjs` directly into `tools/build-site.mjs`, added "State alignment" to site navigation, breadcrumbs, landing page (`index.html`), `README.md`, `docs/index.md`, `docs/kansas-requirements.md`, and `docs/standards-crosswalk.md`, and added progressive-enhancement column sorting in `assets/js/site.js`.
- Added Learning Commons Knowledge Graph (CC BY 4.0), K-12 AI Policy Tracker (`k12aipolicy.org`), and the CSTA and IACE K-12 Computer Science Standards Comparison Report to `docs/sources.md`.

## [0.1.0] - 2026-12-13

### Added
- Initial release of the open-source, district-neutral District Technology Guidelines Kit.
- Single-source grade-band configuration (`data/levels.json`) with five K-12 default levels (`kindergarten`, `grades-1-2`, `grades-3-5`, `grades-6-8`, `grades-9-12`) paired with sourced crosswalk, staff-table, family-guide, account/filter ladder, student AI card, and skills-grid data (`data/crosswalk.json`) driving `tools/build-site.mjs`.
- Nine named technology domains with separate staff guidelines (`docs/staff-guidelines.md`, including per-level two-column staff tables, high-quality classroom examples, account and filter ladder, and educator/student AI rules) and leveled student guidelines (`docs/student-guidelines.md`).
- Rhythms-and-proportions daily use and screen-time guide (`docs/screen-time-by-grade-band.md`) with "purpose before minutes", the 5-question quality test, active/transitional/passive three-column frame, Common Sense four kinds of screen time, a Mermaid lesson decision flow, and sourced grade-band crosswalk cells.
- Required K-12 digital citizenship and technology skills grid (`docs/scope-and-sequence.md`) using `I` / `D` / `M` progression across four pillars (Be Safe, Be Responsible, Be Kind, Be Balanced) plus Technology Fundamentals and AI Literacy, mapped to ISTE Students indicators, approximate ISTE age bands (`assets/iste-age-bands.svg`), and Common Sense Digital Literacy & Well-Being topic areas.
- Kansas state spotlight (`docs/kansas-requirements.md`) covering Kansas State Board Directive No. 2026-1, 2026 HB 2299, Blue Ribbon Task Force guidance, and a compliance checklist (replaceable for other states).
- Standards crosswalk (`docs/standards-crosswalk.md`) aligning CoSN, ISTE, APA (2023 social media and 2025 AI advisories), Common Sense Media, AAP, and Kansas across all nine domains.
- Family FAQ (`docs/family-faq.md`) plus five generated per-level Family One-Pagers (`docs/family-guide-<level>.md` and printable HTML/PDF/PNG).
- Four leveled Student AI Cards (K-2, 3-5, 6-8, 9-12) plus the Student AI-Use Statement Card (`docs/student-ai-cards.md` and printable HTML/PDF/PNG).
- Per-level Quick-Reference Cards (`docs/quick-reference-<level>.md` and printable HTML/PDF/PNG) plus the Staff Quick-Reference Card (`docs/quick-reference-staff.md` and printables).
- School board policy template (`docs/board-policy-template.md`), board memo template (`docs/board-memo-template.md`), implementation roadmap (`docs/implementation-roadmap.md`), and full sources directory (`docs/sources.md`).
- Accessible SVG graphics (`assets/roadmap.svg`, `assets/domains.svg`, `assets/iste-age-bands.svg`, `assets/kit-icon.svg`), hand-maintained landing page (`index.html`), and error page (`404.html`).
