# Customizing This Kit

This guide walks your district team step by step through turning the District Technology Guidelines Kit into your own locally adopted policy, plan, guidelines, family one-pagers, and printable cards.

## Step 1: Swap in Your District's Levels

Every grade-band level in this kit comes from **one configuration file**, `data/levels.json`, paired with per-level crosswalk details, staff tables, examples, family one-pager content, account/filter ladders, and skills-grid mappings in `data/crosswalk.json`. You do not have to hunt through dozens of documents to rename grade bands or change how your district groups schools.

### Default Levels Included

| ID | Name | Focus | Grades | Ages | ISTE Age Band (Approximate) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `kindergarten` | Kindergarten | Minimal technology | Kindergarten | Ages 5 to 6 | Ages 4 to 7 |
| `grades-1-2` | Grades 1-2 | Building foundations | Grades 1 to 2 | Ages 6 to 8 | Ages 4 to 7 (late Gr. 2 enters 8 to 11) |
| `grades-3-5` | Grades 3-5 | Expanding skills | Grades 3 to 5 | Ages 8 to 11 | Ages 8 to 11 |
| `grades-6-8` | Grades 6-8 | Developing independence | Grades 6 to 8 | Ages 11 to 14 | Ages 12 to 14 (Gr. 6 straddles 8 to 11) |
| `grades-9-12` | Grades 9-12 | Future-ready application | Grades 9 to 12 | Ages 14 to 18 | Full standards, 15+ (Gr. 9 straddles 12 to 14) |

> **Note on PreK:** PreK is not one of the five K-12 device levels by default; home guidance for ages 2 to 5 (AAP via Common Sense Media) appears as a reference note in [Daily Use and Screen-Time Crosswalk](docs/screen-time-by-grade-band.md) and [Family FAQ](docs/family-faq.md). If your district operates PreK classrooms and wants a sixth level, simply add a `prek` entry to `data/levels.json` and `data/crosswalk.json`.

### How to Rename or Re-Band Levels

1. **Edit `data/levels.json`:** Update the `levels` array to match your local structure. For example, if your district groups schools as Kindergarten, Elementary (1 to 4), Upper Elementary (5 to 6), Junior High (7 to 8), and High School (9 to 12), change `id`, `name`, `shortName`, `subtitle`, `grades`, `ages`, `isteAgeBand`, `label`, `summary`, and accessible colors.
2. **Update `data/crosswalk.json`:** Ensure every level `id` in `data/levels.json` has a matching key under `levels` (and matching column keys in `skillsGrid` rows) in `data/crosswalk.json`. Adjust any cell marked **Kit default (set locally)** to reflect your local device model, take-home rules, filtering tiers, and AI permissions. Keep verified external citations intact when citing AAP, APA, CoSN, ISTE, Common Sense Media, or state law.
3. **Regenerate the site and printable cards:** Run the generator from the repository root:

```bash
cd tools && npm install && cd ..
node tools/build-site.mjs
```

Running `node tools/build-site.mjs` automatically updates:
- The grade-band crosswalk table in `docs/screen-time-by-grade-band.md` (via `<!-- levels:table -->`)
- Per-level two-column staff guideline tables (`<!-- levels:staff-tables -->`), high-quality examples (`<!-- levels:examples-table -->`), account and filter ladder (`<!-- levels:accounts-table -->`), and digital citizenship table (`<!-- levels:digcit-table -->`) in `docs/staff-guidelines.md`
- Level badges, legends, and cards wherever `<!-- levels:legend -->` or `<!-- levels:cards -->` appears
- Per-level student sections in `docs/student-guidelines.md` (`<!-- levels:student-sections -->`)
- The K-12 `I` / `D` / `M` skills grid (`<!-- levels:skills-grid -->`) and per-level goals (`<!-- levels:scope -->`) in `docs/scope-and-sequence.md`
- Per-level quick-reference Markdown, HTML, and printable layouts (`docs/quick-reference-<level-id>.md`, `.html`, and `printables/quick-reference-<level-id>.html`)
- Per-level family one-pager Markdown, HTML, and printable layouts (`docs/family-guide-<level-id>.md`, `.html`, and `printables/family-guide-<level-id>.html`)
- Staff quick-reference card and all five student AI cards in `printables/`

See [tools/README.md](tools/README.md) for instructions on regenerating matching PDF and PNG printables.

## Step 2: Replace All Placeholders

Search the entire repository for `{{` and replace each placeholder token with your district's information.

| Placeholder | What to put here | Example |
| :--- | :--- | :--- |
| `{{DISTRICT_NAME}}` | Official legal name of your school district | Prairie View Unified School District |
| `{{DISTRICT_SHORT_NAME}}` | Everyday short name used with families and staff | Prairie View Schools |
| `{{SCHOOL_YEAR}}` | Active school year | 2026-2027 |
| `{{EFFECTIVE_DATE}}` | Date policy and guidelines take effect | July 1, 2027 |
| `{{REVIEW_DATE}}` | Next scheduled annual review date | May 1, 2028 |
| `{{CONTACT_EMAIL}}` | General email for technology guidelines questions | techguidelines@example.k12.us |
| `{{PRIVACY_CONTACT_EMAIL}}` | Email for privacy questions and app vetting requests | privacy@example.k12.us |
| `{{TECH_SUPPORT_URL}}` | Family and student device help desk or support page | https://example.k12.us/tech-support |
| `{{APPROVED_TOOLS_URL}}` | Public list of district-approved apps and AI tools | https://example.k12.us/approved-tools |
| `{{REPORTING_CHANNEL}}` | How families, staff, or students report violations or request site blocks | Online concern form at https://example.k12.us/report or building principal |
| `{{PARENTAL_CONTROLS_URL}}` | District page explaining family device oversight and opt-out options | https://example.k12.us/family-controls |
| `{{BOARD_NAME}}` | Official name of your governing board | Board of Education |
| `{{BOARD_POLICY_NUMBER}}` | Local policy code for the instructional technology policy | Policy IIBG |
| `{{PERSONAL_DEVICE_POLICY_NUMBER}}` | Local policy code for personal electronic devices | Policy JDDAA |
| `{{BOARD_MEETING_DATE}}` | Date of board presentation or adoption vote | May 10, 2027 |
| `{{SUPERINTENDENT_NAME}}` | Name of the Superintendent | Alex Rivera |
| `{{MEMO_AUTHOR_NAME}}` | Name and title of the administrator submitting the memo | Morgan Chen, Director of Instructional Technology |
| `{{STATE_AGENCY_NAME}}` | Your state education agency (default in Kansas: KSDE) | Kansas State Department of Education (KSDE) |
| `{{STUDENT_HANDBOOK_POLICY}}` | Reference to student code of conduct | Student Handbook, Technology Expectations |
| `{{EMPLOYEE_HANDBOOK_POLICY}}` | Reference to staff conduct and acceptable use policy | Employee Handbook, Staff Technology Use |

After editing, search the repository for `{{` to confirm no placeholder was missed.

## Step 3: Set Your Local Policy Choices ("Kit default (set locally)")

Anywhere this kit reads **Kit default (set locally)**, the recommendation is a practical starting point rather than a legal mandate. Review and confirm your district's decisions on:

1. **Device assignment and take-home rules by level:** Confirm whether Kindergarten uses shared displays only, Grades 1-2 and 3-5 use shared classroom tablets, Grades 6-8 use school-day laptops staying at school, and Grades 9-12 use take-home laptops, and document how families request a take-home opt-out.
2. **Account and filter tiers:** Confirm login methods, internal vs. external district email rules, filter settings, and family site-block request procedures for each level.
3. **Personal device storage procedures:** Define where student phones, watches, and wireless earbuds are stored bell to bell (such as lockers, classroom caddies, pouches, or backpacks off in lockers) and document how families reach students through school-designated phones.
4. **Educator and student AI permissions:** Confirm the K-2 / 3-5 / 6-8 / 9-12 student AI ladder, Assignment AI Use Levels 0 to 3, and educator AI rules referencing `{{APPROVED_TOOLS_URL}}`.
5. **State spotlight page:** If your district is outside Kansas, replace `docs/kansas-requirements.md` with a summary of your own state's statutes and state board rules, and adjust the compliance checklist and milestone dates accordingly.

## Step 4: Consult Stakeholders and Legal Counsel

Effective policies are built with your community, not handed down without warning. In Kansas, consultation with families, caregivers, and stakeholders is also required for both the policy and the plan under Board Directive No. 2026-1.

1. **Families and caregivers:** Share `docs/family-faq.md` and the five per-level family one-pagers with parent groups and multilingual family liaisons. Translate final family documents into your district's primary home languages.
2. **Educators and support staff:** Test `docs/staff-guidelines.md`, the 5-question quality test, the screen-time decision flow, and `docs/scope-and-sequence.md` with teachers across every grade band, plus special education, multilingual learner, library, and counseling staff.
3. **Students:** Ask a small group of upper-elementary, middle, and high school students to test `docs/student-guidelines.md`, the student AI cards, and their grade-band quick-reference card for clarity.
4. **Legal counsel and board policy service:** Have legal counsel review `docs/board-policy-template.md` against state statutes, federal laws (FERPA, PPRA, COPPA, CIPA), and existing local policies before first reading.

## Step 5: Publish, Collect Acknowledgments, and Review Annually

- Publish the adopted policy, plan, family FAQ, per-level family one-pagers, and quick-reference cards on your district website.
- Submit the plan to `{{STATE_AGENCY_NAME}}` if required by state rules (by **July 1, 2027** in Kansas).
- Build parent/guardian plan acknowledgment and concern procedures into your back-to-school device distribution workflow (no later than the **2028-2029** school year in Kansas).
- Place an annual review on the district and board calendar before `{{REVIEW_DATE}}` each year. Communicate substantive changes to families, students, and staff.
