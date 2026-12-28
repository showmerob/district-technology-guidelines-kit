# Refreshing State Alignment Data

This guide explains the three datasets inside `data/states.json`, how `data/state-crosswalk.json` connects them to the District Technology Guidelines Kit, and how maintainers can refresh the data cleanly in future releases.

## How current is this data?

- Rob Dickson runs a full refresh of the state alignment data every quarter.
- Sources are rechecked right away when a state bill is signed or a rule changes.
- Each state's page shows its last-verified date (look for the **Last verified** date on every jurisdiction page).

For monthly archive snapshots and side-by-side state comparisons, see the [50-state K-12 research dashboard](https://showmerob.com/research/).

## Data Files Overview

- **`data/states.json`:** Single structured data file covering all 50 U.S. states plus the District of Columbia (51 entries). Each jurisdiction includes `learning_commons`, `cs_standards`, and `ai_guidance`.
- **`data/state-crosswalk.json`:** Hand-authored mapping connecting each category key in `data/states.json` (`tech_production`, `digital_research`, `media_literacy`, `technology_and_society`, `ai`) and each grade-band level (`K`, `1-2`, `3-5`, `6-8`, `9-12`) to concrete kit pages and sections in `docs/`.
- **`data/levels.json`:** Single source of truth for the kit's five K-12 grade-band level names.

## 1. Refreshing Learning Commons Standards (`learning_commons`)

### Open CDN JSONL Exports vs. REST API

- **Open CDN JSONL download (no API key required):** Learning Commons publishes open JSONL exports of the Knowledge Graph at:
  - `https://cdn.learningcommons.org/knowledge-graph/<version>/exports/nodes.jsonl`
  - `https://cdn.learningcommons.org/knowledge-graph/<version>/exports/relationships.jsonl`
  - Current version used in this kit: `v1.18.0` (`https://cdn.learningcommons.org/knowledge-graph/v1.18.0/exports/nodes.jsonl`, data updated `2026-12-17`).
- **REST API note:** The Learning Commons REST API requires registering for a free API key. The open CDN JSONL export URLs above require no API key and can be streamed directly line by line.
- **License:** [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/) (see [Learning Commons License Page](https://docs.learningcommons.org/knowledge-graph/resources/license)). Always preserve each framework's `attributionStatement` on generated pages.
- **Coverage boundary:** Learning Commons covers **English Language Arts, Mathematics, Science, and Social Studies** for 50 states and DC ([dataset documentation](https://docs.learningcommons.org/knowledge-graph/datasets/standards/us-academic-standards)). **It does not include computer science, technology, digital literacy, or AI standards frameworks.** Only ELA and Social Studies statements are scanned for the crosswalk categories.

### Running the Refresh Script

Run `tools/refresh-learning-commons.mjs` from the repository root whenever Learning Commons releases a new Knowledge Graph version:

```bash
node tools/refresh-learning-commons.mjs --version v1.18.0 --data-date 2026-12-17
```

Options:

- `--version <vX.Y.Z>`: Knowledge Graph export version on `cdn.learningcommons.org` (defaults to `v1.18.0`).
- `--data-date <YYYY-MM-DD>`: Optional release/data-update date recorded in `data/states.json` next to the version (for example `2026-12-17`).
- `--local-dir <path>`: Read previously downloaded `nodes.jsonl` and `relationships.jsonl` from a local folder instead of downloading from the CDN.
- `--dry-run`: Print summary counts without overwriting `data/states.json`.

The script streams `nodes.jsonl` and `relationships.jsonl` line by line, refreshes `sources.learning_commons` and every state's `learning_commons` block (frameworks, `match_counts`, and up to 3 CC BY 4.0 `examples` per category), and leaves `cs_standards` and `ai_guidance` untouched. Category matching regexes are documented directly in `tools/refresh-learning-commons.mjs`.

## 2. Refreshing K-12 AI Guidance (`ai_guidance`)

- **Source:** [K-12 AI Policy Tracker](https://k12aipolicy.org/) (`https://k12aipolicy.org/data/states.csv`), currently as of `2026-12-17`.
- **Terms:** Free to use with attribution (`AI guidance data: K-12 AI Policy Tracker (k12aipolicy.org)`); always verify linked policies against official state education agency publications.
- **Fields preserved per state:** `code`, `status`, `title`, `issuing_agency`, `source_url`, `publication_date`, `last_verified`, `needs_review`.

## 3. Verifying State Computer Science Standards (`cs_standards`)

- **Sources:** Official state education agency standards pages, cross-checked against the [CSTA and IACE K-12 Computer Science Standards Comparison Report](https://csteachers.org/wp-content/uploads/2026/03/State-K-12-Computer-Science-Standards-Comparison-Report.pdf).
- **Rules when updating `cs_standards`:**
  - Never invent a standards URL or adoption year.
  - Set `status` to `"state published standards"` or `"no statewide standard found"`.
  - Set `adoption_year` to `null` whenever the year cannot be confirmed from a public source (generated pages automatically display `"year not confirmed"`).
  - Keep the accuracy note reminding districts that adoption years come from public summaries and should be verified directly at each linked official source.

## 4. Rebuilding and Verifying the Site

After updating `data/states.json` or `data/state-crosswalk.json`, regenerate all Markdown and HTML pages and run the site verifier:

```bash
node tools/build-site.mjs
node tools/check-site.mjs
```

`tools/build-site.mjs` runs `tools/build-states.mjs` automatically to regenerate `docs/states/index.md` and all 51 jurisdiction pages (`docs/states/<code-lower>.md`), then renders HTML siblings and verifies internal links and content rules.

---

[Back to State Alignment (50 states + DC)](index.md) | [Sources and Attribution](../sources.md)
