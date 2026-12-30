# District Technology Guidelines Kit

This kit compiles existing research and practitioner guidance into repeatable school processes.

An open-source, district-neutral K-12 technology guidelines kit built for real schools. It brings together five leveled K-12 grade bands framed around rhythms and proportions rather than stopwatch minute caps, separate staff and student guidelines across nine named technology domains, a skills-grid K-12 scope and sequence, printable quick-reference cards, per-level family one-pagers, student AI intention cards, a standards crosswalk, and school board policy templates.

This kit is a sibling to the District AI Guidelines Starter Kit, expanding the focus to all instructional and student technology while keeping expectations clear, purposeful, and locally adaptable.

## Start Without GitHub (15 Minutes)

You do **not** need GitHub or coding tools to use this kit. Pick a document, download an editable Word copy (or open it in Google Docs), and replace the plain-language `[Your ...]` blanks with your district's information:

- **[Start here in 15 minutes](start-here.md):** Three-step plain-language onboarding and a quick picker table for every district role.
- **[Download a free editable copy: Starter Word Kit (.zip)](downloads/district-technology-guidelines-kit-starter-word-kit.zip):** All 13 core district templates as ready-to-edit Microsoft Word (`.docx`) files.
- **[Default first document: Staff Technology Guidelines (.docx)](downloads/word/staff-guidelines.docx)** ([PDF](downloads/pdf/staff-guidelines.pdf) | [Read online](docs/staff-guidelines.md)).
- **[See a completed sample (Oak Ridge Public Schools)](docs/sample-staff-guidelines.md):** A filled-in fictional example showing what a finished district document looks like.
- **[Print the One-Page Getting Started Checklist (PDF)](printables/getting-started-checklist.pdf):** Five steps on one sheet for your leadership team.

> **Note (How This Toolkit Was Built):** This toolkit is a practical compilation of existing peer-reviewed research, national pediatric and psychological advisories, K-12 technology standards, and practitioner guidance, translated into repeatable school and family workflows. It does not claim original research; every external framework is cited and linked to its publisher in [docs/sources.md](docs/sources.md), and local operational defaults are marked **Kit default (set locally)**.

## How to Use This Kit

<img src="assets/roadmap.svg" alt="Six-phase implementation roadmap for the District Technology Guidelines Kit. Row 1, Design and adopt (Phases 1 to 3), connects Phase 1 Engage community (consult families, caregivers, teachers, students, and stakeholders on local priorities, grade bands, and existing personal device rules), Phase 2 Draft policy and plan (set grade-band levels and adapt staff and student guides, screen-time crosswalk, scope and sequence, and printable cards), and Phase 3 Board adoption (legal and community review, board memo, and local board vote). Row 2, Publish, engage, and sustain (Phases 4 to 6), connects Phase 4 Post and submit by July 1, 2027 (publish on district website, submit plan to KSDE or state agency, launch rollout), Phase 5 Family acknowledgment by 2028-2029 (share plan with families and collect parent acknowledgment before issuing devices with concern and opt-out procedures), and Phase 6 Annual review (review yearly, communicate substantive updates, and track the July 1, 2030 Kansas sunset check). Two supporting foundation bars sit underneath: Standards anchor (CoSN, ISTE, APA, Common Sense Media, and AAP) and Single-source levels (data/levels.json and data/crosswalk.json).">

Follow six practical phases, adapting dates to match your state and district calendar:

1. **Engage community ([docs/implementation-roadmap.md](docs/implementation-roadmap.md)):** Gather input from families, caregivers, teachers, students, and community partners on what purposeful technology looks like in each grade band. Confirm existing personal device rules (for Kansas districts, 2026 HB 2299 certification was due September 1, 2026).
2. **Draft policy and plan ([start-here.md](start-here.md) and [docs/index.md](docs/index.md)):** Download the editable Word templates (or open them in Google Docs), fill in your district's details, and adapt [Staff Guidelines](docs/staff-guidelines.md), [Student Guidelines](docs/student-guidelines.md), [Daily Use and Screen-Time Crosswalk](docs/screen-time-by-grade-band.md), and the [K-12 Scope and Sequence](docs/scope-and-sequence.md).
3. **Board adoption ([docs/board-policy-template.md](docs/board-policy-template.md)):** Complete legal counsel and stakeholder review, then bring the [Board Policy Template](docs/board-policy-template.md) and [Board Memo Template](docs/board-memo-template.md) to your governing board.
4. **Post and submit ([docs/kansas-requirements.md](docs/kansas-requirements.md)):** Publish your adopted policy and plan on the district website and submit the plan to your state education agency (in Kansas, due to KSDE no later than **July 1, 2027** under Board Directive No. 2026-1).
5. **Family acknowledgment ([docs/family-faq.md](docs/family-faq.md)):** Give parents and caregivers access to the plan and per-level family one-pagers, and collect parent/guardian acknowledgment before issuing school devices, alongside clear concern and opt-out procedures (required in Kansas no later than the **2028-2029** school year).
6. **Annual review ([CUSTOMIZE.md](CUSTOMIZE.md)):** Review the policy and plan every year, communicate substantive revisions to families, students, and staff, and submit updates as required.

<details>
<summary>Text-friendly version of the roadmap</summary>

```mermaid
flowchart LR
    subgraph D["Design and adopt"]
        P1["1. Engage community<br/>Families, staff, students"]
        P2["2. Draft policy and plan<br/>Levels, 9 domains, cards"]
        P3["3. Board adoption<br/>Legal review and vote"]
        P1 --> P2 --> P3
    end

    subgraph S["Publish, engage, and sustain"]
        P4["4. Post and submit<br/>By July 1, 2027 (KS)"]
        P5["5. Family acknowledgment<br/>By 2028-2029 (KS)"]
        P6["6. Annual review<br/>Yearly check and updates"]
        P4 --> P5 --> P6
    end

    P3 --> P4
    P6 -.-> P1

    classDef design fill:#0F766E,stroke:#115E59,color:#FFFFFF
    classDef sustain fill:#1D4ED8,stroke:#1E3A8A,color:#FFFFFF
    class P1,P2,P3 design
    class P4,P5,P6 sustain
```

*Diagram description: A horizontal six-step flowchart grouped into two stages. Design and adopt links Phase 1 Engage community to Phase 2 Draft policy and plan and Phase 3 Board adoption. Publish, engage, and sustain links Phase 4 Post and submit (by July 1, 2027 in Kansas) to Phase 5 Family acknowledgment (by 2028-2029 in Kansas) and Phase 6 Annual review, with a dashed feedback line returning from Annual review to Engage community.*

</details>

### Using This Kit with AI Assistants

District teams can also pair these files with a district-approved AI assistant (such as Google Gemini and NotebookLM, ChatGPT, Claude, or Microsoft 365 Copilot) to draft local adaptations, tailor grade-band family one-pagers, check existing drafts against the nine domains and state pages, or build a local timeline. See [docs/using-with-ai-tools.md](docs/using-with-ai-tools.md) for data privacy rules, file-loading instructions, setup steps, and ready-to-paste starter prompts.

## What Is Inside

### Five K-12 Grade-Band Levels

The kit organizes daily-use rhythms, device expectations, accounts, and family guides across five default K-12 levels:

1. **Kindergarten:** Minimal technology
2. **Grades 1-2:** Building foundations
3. **Grades 3-5:** Expanding skills
4. **Grades 6-8:** Developing independence
5. **Grades 9-12:** Future-ready application

Every core document is available as an editable Microsoft Word (`.docx`) file and PDF in [Start here in 15 minutes](start-here.md) so you can adjust grade-band names directly in Word or Google Docs. (Technical teams can also edit all levels at once in JSON; see the Advanced section below.)

### Core Documents

| File | What it provides |
| :--- | :--- |
| [docs/index.md](docs/index.md) | Guidelines hub introducing the nine named technology domains, five grade-band levels, and document map. |
| [docs/screen-time-by-grade-band.md](docs/screen-time-by-grade-band.md) | Sourced grade-band crosswalk framed around rhythms and proportions (not minute caps), "purpose before minutes", the 5-question quality test, active/transitional/passive frame, four kinds of screen time, and a Mermaid lesson decision flow. |
| [docs/staff-guidelines.md](docs/staff-guidelines.md) | Complete staff expectations across all nine domains, per-level two-column staff tables, high-quality classroom examples, account and filter ladder, educator AI rules, and high school Assignment AI Use Levels 0 to 3. |
| [docs/sample-staff-guidelines.md](docs/sample-staff-guidelines.md) | Completed fictional sample for Oak Ridge Public Schools showing what a finished Staff Technology Guidelines document looks like. |
| [docs/student-guidelines.md](docs/student-guidelines.md) | Student-friendly expectations built on the four digital citizenship pillars (Be Safe, Be Responsible, Be Kind, Be Balanced) with a tailored section for every grade band. |
| [docs/student-ai-cards.md](docs/student-ai-cards.md) | Four leveled student AI cards (K-2, 3-5, 6-8, 9-12) plus the Student AI-Use Statement card, formatted for classroom posters or half-size desk cards. |
| [docs/scope-and-sequence.md](docs/scope-and-sequence.md) | Required K-12 digital citizenship and technology skills grid (`I` / `D` / `M`) mapped to ISTE Students indicators, ISTE age bands, and Common Sense Digital Literacy & Well-Being topic areas. |
| [docs/states/index.md](docs/states/index.md) | **State alignment (all 50 states and DC):** Color-coded tile grid map, sortable directory, and 51 jurisdiction pages mapping kit sections and levels to Learning Commons ELA and Social Studies standards, official state CS standards, and K-12 AI guidance. For companion state policy context on interoperability and personal devices, see the [50-state K-12 research dashboard](https://showmerob.com/research/). |
| [docs/kansas-requirements.md](docs/kansas-requirements.md) | State spotlight explaining Kansas State Board Directive 2026-1, 2026 HB 2299, Blue Ribbon Task Force guidance, and a compliance checklist (replaceable for other states). |
| [docs/standards-crosswalk.md](docs/standards-crosswalk.md) | Alignment matrix mapping all nine domains across CoSN, ISTE, APA (2023 and 2025), Common Sense Media, AAP, and Kansas. |
| [docs/family-faq.md](docs/family-faq.md) | Plain-language answers for parents and caregivers, plus links to all five per-level family one-pagers. |
| [docs/board-policy-template.md](docs/board-policy-template.md) | Model school board policy template ready for local adaptation and legal review. |
| [docs/board-memo-template.md](docs/board-memo-template.md) | Ready-to-edit superintendent or staff memo presenting the policy and plan to the board. |
| [docs/implementation-roadmap.md](docs/implementation-roadmap.md) | Phase-by-phase rollout guide from community engagement through annual review. |
| [docs/using-with-ai-tools.md](docs/using-with-ai-tools.md) | Step-by-step guide, privacy guardrails, file-loading table, and starter prompts for drafting and checking local adaptations with AI assistants. |
| [docs/sources.md](docs/sources.md) | Complete directory of every verified source, publisher, date, usage note, and license note. |

### Print-Ready Cards and One-Pagers

Every printable resource has a web Markdown/HTML page in `docs/` and a color-coded, print-ready layout in `printables/` (HTML, PDF, and PNG):

| Audience or Level | Quick-Reference Page | Quick-Reference Printable | Family One-Pager | Family Printable |
| :--- | :--- | :--- | :--- | :--- |
| Kindergarten | [Web](docs/quick-reference-kindergarten.md) | [HTML](printables/quick-reference-kindergarten.html) / [PDF](printables/quick-reference-kindergarten.pdf) | [Web](docs/family-guide-kindergarten.md) | [HTML](printables/family-guide-kindergarten.html) / [PDF](printables/family-guide-kindergarten.pdf) |
| Grades 1-2 | [Web](docs/quick-reference-grades-1-2.md) | [HTML](printables/quick-reference-grades-1-2.html) / [PDF](printables/quick-reference-grades-1-2.pdf) | [Web](docs/family-guide-grades-1-2.md) | [HTML](printables/family-guide-grades-1-2.html) / [PDF](printables/family-guide-grades-1-2.pdf) |
| Grades 3-5 | [Web](docs/quick-reference-grades-3-5.md) | [HTML](printables/quick-reference-grades-3-5.html) / [PDF](printables/quick-reference-grades-3-5.pdf) | [Web](docs/family-guide-grades-3-5.md) | [HTML](printables/family-guide-grades-3-5.html) / [PDF](printables/family-guide-grades-3-5.pdf) |
| Grades 6-8 | [Web](docs/quick-reference-grades-6-8.md) | [HTML](printables/quick-reference-grades-6-8.html) / [PDF](printables/quick-reference-grades-6-8.pdf) | [Web](docs/family-guide-grades-6-8.md) | [HTML](printables/family-guide-grades-6-8.html) / [PDF](printables/family-guide-grades-6-8.pdf) |
| Grades 9-12 | [Web](docs/quick-reference-grades-9-12.md) | [HTML](printables/quick-reference-grades-9-12.html) / [PDF](printables/quick-reference-grades-9-12.pdf) | [Web](docs/family-guide-grades-9-12.md) | [HTML](printables/family-guide-grades-9-12.html) / [PDF](printables/family-guide-grades-9-12.pdf) |
| Staff (All Grades) | [Web](docs/quick-reference-staff.md) | [HTML](printables/quick-reference-staff.html) / [PDF](printables/quick-reference-staff.pdf) | See [Family FAQ](docs/family-faq.md) | Per-level guides above |

Plus five print-ready **Student AI Cards** (see [docs/student-ai-cards.md](docs/student-ai-cards.md)): [K-2](printables/student-ai-card-k-2.html), [Grades 3-5](printables/student-ai-card-3-5.html), [Grades 6-8](printables/student-ai-card-middle.html), [Grades 9-12](printables/student-ai-card-high.html), and the [Student AI-Use Statement Card](printables/student-ai-statement-card.html).

## Grounded in Verified National and State Sources

This kit synthesizes and links to verified guidance from:

- **CoSN (Consortium for School Networking):** Purposeful technology policies, three anchors (Centered on Learning, Students Are Protected Online, Locally Led), "purpose before minutes", Screens in Balance, student cell phone guidance, and responsible use conditions (summarized only; no text copied).
- **ISTE (ISTE+ASCD):** Standards for Students (1.1 through 1.7) with approximate age-band articulations (ages 4 to 7, 8 to 11, 12 to 14, and full standards 15+), Educators, Education Leaders, and Essential Conditions.
- **APA (American Psychological Association):** Health Advisory on Social Media Use in Adolescence (April 2023) and Health Advisory on AI and Adolescent Well-being (June 2025).
- **Common Sense Media and Common Sense Education:** Screen-time quality guidance (four kinds of screen time), *Constant Companion* (2023) smartphone notification research, *The Common Sense Census* (2021), and the K-12 Digital Literacy & Well-Being Curriculum.
- **AAP (American Academy of Pediatrics) and CDC Healthy Schools:** Screen Time Guidelines Q&A (updated 2025), Family Media Plan (2024), Media and Young Minds (2016), Healthy Sleep Habits, and CDC school-age sleep guidance.
- **U.S. Surgeon General and UNESCO:** *Social Media and Youth Mental Health: The U.S. Surgeon General's Advisory* (2023) and UNESCO's *Global Education Monitoring Report 2023: Technology in Education*.
- **Kansas Public Policy (replaceable state spotlight):** Kansas State Board of Education Instructional Technology Policy (Board Directive No. 2026-1, approved November 9 to 10, 2026), 2026 HB 2299, and the Kansas Blue Ribbon Task Force on Student Screen Time report (November 8, 2024).
- **50-State and DC Alignment Datasets:** [Learning Commons Knowledge Graph](https://docs.learningcommons.org/knowledge-graph/datasets/standards/us-academic-standards) (CC BY 4.0, ELA and Social Studies standards; does not include CS, technology, digital literacy, or AI frameworks), [K-12 AI Policy Tracker](https://k12aipolicy.org/), official state education agency Computer Science standards pages, and the CSTA and IACE K-12 Computer Science Standards Comparison Report.
- **50-state K-12 research dashboard (companion reference):** The [50-state K-12 research dashboard](https://showmerob.com/research/) tracks nine K-12 policy topics across the 50 states, with Washington, D.C. listed separately. For this kit, the most relevant topics are K-12 Interoperability (28 states) and Elementary & Personal Devices (40 states with bell-to-bell or instructional-day rules). The December 2026 archive is the latest snapshot, with links to primary state sources.

Where the kit offers a starting operational setting not mandated by law or a cited framework, it is clearly marked **Kit default (set locally)**. Full citations and links appear in [docs/sources.md](docs/sources.md).

> **Independence notice:** This kit is an independent open-source project. It is not affiliated with, sponsored by, or endorsed by CoSN, ISTE+ASCD, APA, Common Sense Media, AAP, or the Kansas State Department of Education.

## Advanced: For Technical Teams and GitHub Users

District communications or IT teams who want to host a customized copy of this website, bulk-rename grade bands across every page at once, or regenerate all printables and downloads programmatically can fork or clone this repository and run the build scripts:

1. Edit `data/levels.json` and `data/crosswalk.json` to match custom grade-band groupings (for example, K-4, 5-6, 7-8, 9-12) and replace `{{PLACEHOLDER}}` tokens (see [CUSTOMIZE.md](CUSTOMIZE.md)).
2. Install Node tools once and rebuild the static site, state pages, downloadable Word/PDF/ZIP files, and printable PDFs:

```bash
cd tools && npm install && cd ..
node tools/build-states.mjs
uv run --with python-docx --with openpyxl python3 tools/build_downloads.py
node tools/build-site.mjs
node tools/render-printables.mjs
node tools/check-site.mjs
```

See [tools/README.md](tools/README.md) for full details on the generator scripts and state data refresh workflow.

## License Summary

This repository uses two open licenses:

- **Code, static site generator, stylesheets, and HTML (`index.html`, `404.html`, `assets/`, `tools/`):** MIT License. See [LICENSE](LICENSE).
- **Written guidelines, crosswalks, templates, and cards (`docs/`, `data/`, Markdown guides):** Creative Commons Attribution 4.0 International (CC BY 4.0). See [LICENSE-CONTENT.md](LICENSE-CONTENT.md).
