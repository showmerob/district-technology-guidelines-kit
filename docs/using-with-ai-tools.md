# Using This Kit with AI Assistants

AI assistants can help a district team draft, adapt, summarize, and check documents from the District Technology Guidelines Kit much faster than starting from a blank page. **The kit stays the source of truth, and people make every decision.** Use an assistant as a drafting partner to shape local language, compare drafts against the nine technology domains, and tailor grade-band materials, then verify every line before anything goes to staff, families, or your governing board.

```mermaid
flowchart LR
    A["1. Use approved account<br/>Check privacy and settings"]
    B["2. Load kit files<br/>No PII or private contracts"]
    C["3. Run a starter prompt<br/>Keep placeholder tokens"]
    D["4. Human review<br/>Check sources, state, legal"]
    E["5. Publish locally<br/>District-owned final copy"]

    A --> B --> C --> D --> E

    classDef safe fill:#0F766E,stroke:#115E59,color:#FFFFFF
    classDef work fill:#1D4ED8,stroke:#1E3A8A,color:#FFFFFF
    classDef review fill:#92400E,stroke:#78350F,color:#FFFFFF
    classDef done fill:#166534,stroke:#14532D,color:#FFFFFF

    class A,B safe
    class C work
    class D review
    class E done
```

*Diagram description: A five-step horizontal workflow for using this kit with an AI assistant. Step 1 Use approved account connects to Step 2 Load kit files (no PII or private contracts), Step 3 Run a starter prompt (keep placeholder tokens), Step 4 Human review (check sources, state requirements, and legal counsel), and Step 5 Publish locally (district-owned final copy).*

## Before You Start: Data Privacy and Account Rules

> **Caution (Data Privacy):** Treat any AI assistant as an external drafting tool until your district technology and privacy leaders confirm its contract and data protections. Public kit files are open-source and safe to upload, but local student, staff, and vendor records are not.

Before uploading files or pasting local notes into any AI assistant:

- **Use only district-approved or enterprise/education accounts:** Work inside the education or enterprise tier your district has approved (not a personal consumer account).
- **Never upload sensitive data to consumer tools:** Do not upload or paste student personally identifiable information (PII), IEP or 504 records, staff personal data, incident reports, or confidential vendor contracts, proposals, or data privacy agreements (DPAs).
- **Check tool settings with your district administrator:** Confirm data-use, model-training, and chat-retention settings with your district IT or privacy lead before sharing local working drafts.
- **Follow local guidelines and privacy laws:** Comply with your district's AI guidelines, acceptable use policy, and federal and state student data privacy laws (such as FERPA, COPPA, and applicable state student data privacy statutes).
- **Remove identifying details before pasting:** Strip student names, staff names, specific school incidents, and non-public contact information from any draft or community survey notes you paste into a chat.

## Humans Review All Output

> **Important (Human Review Required):** AI assistants can misread policy nuances, flatten grade-band distinctions, or introduce wording that does not match state law. Every AI-generated draft must be reviewed and edited by district staff, checked side by side against the kit's verified sources ([docs/sources.md](sources.md)) and your state's alignment page ([docs/states/index.md](states/index.md)), and reviewed by the appropriate district leaders (and legal counsel where board policies, handbooks, or contracts are involved) before adoption or sharing.

Keep these checks in every review pass:

- Confirm that **Kit default (set locally)** items reflect actual decisions made by your district team, not guesses made by the assistant.
- Confirm that statutory dates, policy numbers, and access exceptions (such as IEP, Section 504, English learner, and medical accommodations) were not altered or omitted.
- Confirm that no citation, statute number, or statistic was invented.

## Quick-Start Prompt Pack (5 Minutes)

You do **not** need to read this entire guide before trying your first draft. (And if you prefer not to use AI at all, visit [Start here in 15 minutes](../start-here.md) to download and edit the Word templates directly.)

**Step 1 (Download the files in one click):** Grab the [AI Prompt Bundle (.zip)](../downloads/district-technology-guidelines-kit-ai-prompt-bundle.zip). It contains all 13 core district templates as ready-to-upload text/Markdown files plus a plain-text `README-AI-PROMPTS.txt` file with privacy reminders and these prompts.

**Step 2 (Upload and paste one prompt below):** Unzip the bundle, upload 1 to 3 relevant files to your district-approved AI assistant (no student or staff PII), and copy one of the four quick prompts below.

### Quick Prompt 1: Customize Staff Technology Guidelines

```text
Using ONLY the uploaded staff-guidelines.md file, tailor a plain-language Staff Technology Guidelines draft for our school district.

Our local context (no student or staff names):
- State: [Your state]
- Grade-band setup: [e.g., K, 1-2, 3-5, 6-8, 9-12 or your local building groupings]
- Device setup: [e.g., shared carts K-5, school-day laptops 6-8, take-home 9-12]

Keep all [Your ...] blanks intact, preserve the IEP/504/EL/medical access exception, list any local choices our team must still confirm, and never invent laws, citations, or statistics.
```

### Quick Prompt 2: Tailor a One-Page Family Guide

```text
Using ONLY the uploaded family-guide file for our target grade band, adapt this into a warm, one-page handout families can read in 2 minutes.

Our local context (no PII):
- Target grade band: [e.g., Grades 3-5]
- Take-home device rule for this band: [e.g., devices stay at school overnight]

Keep the six one-pager headings intact, keep all [Your ...] blanks intact, use plain everyday language suitable for translation, and flag any items our district needs to confirm.
```

### Quick Prompt 3: Check Our Existing Draft Against the Kit and Our State

```text
Using ONLY the uploaded kit templates and our state's alignment page, compare our anonymized local draft pasted below against the nine technology domains and our state's requirements.

Return a short table showing: (1) Domain or Requirement, (2) Status (Covered, Partial, or Missing), and (3) One concrete fix we should review with our team and legal counsel. Do not invent laws or citations.

[Paste your anonymized local draft here with all personal names removed.]
```

### Quick Prompt 4: Draft a Short Board Summary Memo

```text
Using ONLY the uploaded board-memo-template.md and board-policy-template.md files, draft a concise two-page superintendent memo introducing our proposed Instructional Technology Policy to the school board.

Our local context (no PII):
- State: [Your state]
- Target board vote date: [Month and year]
- Stakeholder input planned: [e.g., parent survey, teacher workgroup, legal review]

Keep all [Your ...] blanks intact, include a short Legal Counsel Review checklist at the end, and flag anything our leadership team must verify directly.
```

*Want tool-by-tool setup steps (Gemini, NotebookLM, ChatGPT, Claude, Copilot) or more detailed prompts? Keep reading below.*

## Which Files to Load

Most AI assistants produce much better drafts when you give them **3 to 6 focused files** for the task at hand rather than uploading the entire repository at once.

**General ways to give kit files to an assistant:**

- **Upload or attach Markdown and JSON files directly:** Select the specific `.md` or `.json` files you need from your local copy of the kit.
- **Download the repository as a ZIP from GitHub:** Open the kit on GitHub, download the repository ZIP, unzip it on your computer, and upload only the relevant files to your assistant.
- **Paste the text of a document:** If your tool does not accept `.md` or `.json` uploads (or you only want to work on one page), copy the plain text of the file and paste it into your prompt.

Use the table below to choose the right files for your task:

| Kit File | What It Contains | Load When You Want To... |
| :--- | :--- | :--- |
| [docs/index.md](index.md) | Overview of the nine named technology domains, five grade-band levels, and document map. | Ground any drafting task in the kit's structure and domain names. |
| `data/levels.json` and `data/crosswalk.json` | Single-source grade-band levels (`K`, `1-2`, `3-5`, `6-8`, `9-12`), crosswalk cells, staff tables, family one-pager data, account/filter ladder, student AI cards, and skills grid. | Adapt or re-band grade levels, compare rules across K-12, or update family one-pagers. |
| [docs/screen-time-by-grade-band.md](screen-time-by-grade-band.md) | Rhythms-and-proportions framework, "purpose before minutes", five-question quality test, active/transitional/passive frame, and personal device rule. | Draft district screen-use guidance, staff talking points, or family explanations. |
| [docs/staff-guidelines.md](staff-guidelines.md) | Staff expectations across all nine domains, educator AI rules, and high school Assignment AI Use Levels 0 to 3. | Draft staff handbook sections, building rollout notes, or principal talking points. |
| [docs/student-guidelines.md](student-guidelines.md) and [docs/student-ai-cards.md](student-ai-cards.md) | Four digital citizenship pillars (Be Safe, Be Responsible, Be Kind, Be Balanced), leveled student expectations, and Student AI Cards. | Draft student handbook language or classroom poster summaries by grade band. |
| [docs/scope-and-sequence.md](scope-and-sequence.md) | K-12 digital citizenship and technology skills grid (`I` / `D` / `M`) mapped to ISTE Students and Common Sense topics. | Plan instructional ownership across homeroom, library media, advisory, or core classes. |
| [docs/family-faq.md](family-faq.md) and `docs/family-guide-<level>.md` | Plain-language parent FAQ plus per-level family one-pagers (`kindergarten`, `grades-1-2`, `grades-3-5`, `grades-6-8`, `grades-9-12`). | Draft or adapt family FAQs, newsletters, and grade-band one-pagers. |
| [docs/board-policy-template.md](board-policy-template.md) and [docs/board-memo-template.md](board-memo-template.md) | Model school board policy and superintendent/staff board presentation memo templates. | Prepare a board policy draft, executive summary, or board presentation memo. |
| [docs/implementation-roadmap.md](implementation-roadmap.md) | Six-phase rollout guide from community engagement through annual review. | Build a dated local implementation timeline with roles and milestones. |
| `docs/states/<state>.md` (see [docs/states/index.md](states/index.md)) and [docs/kansas-requirements.md](kansas-requirements.md) | Your state's standards and AI guidance alignment page (all 50 states and DC), plus the replaceable Kansas statutory spotlight. | Audit a district draft for gaps against state standards, AI guidance, or state requirements. |
| [docs/standards-crosswalk.md](standards-crosswalk.md) and [docs/sources.md](sources.md) | Nine-domain matrix across CoSN, ISTE, APA, Common Sense Media, and AAP, plus verified citations. | Check source accuracy or summarize the research base for leadership and families. |
| [CUSTOMIZE.md](../CUSTOMIZE.md) | Full list of `{{PLACEHOLDER}}` tokens and step-by-step customization workflow. | Keep district placeholders consistent across every drafted document. |

> **Note:** Several pages in `docs/` (such as `docs/screen-time-by-grade-band.md`, `docs/staff-guidelines.md`, `docs/student-guidelines.md`, and `docs/scope-and-sequence.md`) pull their per-level tables from `data/levels.json` and `data/crosswalk.json` when the site builds. Uploading `data/levels.json` and `data/crosswalk.json` alongside the Markdown files ensures the assistant sees the complete per-level tables.

## Setup Steps by AI Assistant

The four assistant families below are common examples used in K-12 districts. This kit does not endorse any specific vendor or product. Product menus and labels change over time, so look for the general options described in your district's version of each tool.

### Google Gemini (Gems and NotebookLM)

Use your district's Google Workspace for Education or enterprise Google account.

**Option 1: Create a Gem in Gemini**

1. Sign in to Gemini with your district-approved Google account.
2. Look for the option to create a new **Gem** and give it a clear name (for example, "District Tech Guidelines Assistant").
3. In the instructions area, tell the Gem to use only the uploaded kit files, keep all `{{PLACEHOLDER}}` tokens intact, flag anything it is unsure about, and never invent laws, citations, or statistics.
4. Look for the option to add files or knowledge and upload the relevant kit Markdown and JSON files from the table above.
5. Save the Gem and start a conversation using one of the starter prompts below.

**Option 2: Create a notebook in NotebookLM**

1. Sign in to NotebookLM with your district-approved Google account.
2. Create a new notebook and give it a descriptive title for your drafting project.
3. Look for the option to add sources and upload the relevant kit files (if your version prefers Google Docs, PDFs, or plain text rather than `.md` or `.json`, copy the kit files into Docs or paste them as text sources).
4. Use the notebook chat to ask questions, check alignment across files, or generate summaries and study guides grounded directly in those sources.

### ChatGPT (Projects and Custom GPTs)

Where your district provides **ChatGPT Edu** or **ChatGPT for Teachers**, prefer those district-managed options over personal consumer accounts.

**Option 1: Create a Project**

1. Sign in to your district-approved ChatGPT account.
2. Look for the option to create a new **Project** and name it for your technology guidelines work.
3. Look for the option to add project instructions and instruct the assistant to use only the uploaded kit files, keep `{{PLACEHOLDER}}` tokens intact, flag uncertainties, and avoid inventing laws, citations, or statistics.
4. Look for the option to add files to the Project and upload the kit files needed for your task.
5. Start a new chat inside that Project and paste a starter prompt.

**Option 2: Create a Custom GPT (where available)**

1. If your district plan includes Custom GPT creation, open the option to create a new GPT.
2. Enter clear instructions grounding the GPT on the District Technology Guidelines Kit and requiring human review notes on any local choices.
3. Look for the option to upload knowledge files and attach the relevant kit files.
4. Set access permissions according to your district's rules (private or shared only with your drafting team), save, and test with a starter prompt.

### Claude (Projects)

1. Sign in to your district-approved enterprise or education Claude account.
2. Look for the option to create a new **Project** and give it a clear name (for example, "District Technology Guidelines Kit").
3. Look for the option to add project instructions and tell Claude to rely only on the uploaded kit files, preserve all `{{PLACEHOLDER}}` tokens, flag anything it is unsure about, and never invent laws, citations, or statistics.
4. Look for the option to add files or project knowledge and upload the relevant kit Markdown and JSON files.
5. Start a conversation inside the Project and paste one of the starter prompts below.

### Microsoft Copilot (Microsoft 365 Copilot)

1. Sign in to your district's **Microsoft 365 Copilot** account.
2. Create a dedicated folder in your district's Microsoft 365 storage (for example, in SharePoint or OneDrive) with permissions limited to your drafting team, and upload the relevant kit files there.
3. Where available in your district's Microsoft 365 Copilot environment, look for the option to create an **agent** or **notebook** grounded on that folder or those specific kit files.
4. Add short instructions telling the agent or notebook to use only the kit files in that folder, keep all `{{PLACEHOLDER}}` tokens intact, flag uncertainties, and never invent laws, citations, or statistics.
5. If agents or notebooks are not enabled in your tenant, open Microsoft 365 Copilot chat, attach or reference the kit files from OneDrive or SharePoint, and paste a starter prompt.

## Starter Prompts

Copy and paste any prompt below into your configured assistant, then fill in the bracketed local context lines (without student or staff PII).

### 1. Draft District Technology and Screen-Use Guidelines

*When to use:* Use when building your district's first full working draft of K-12 technology and screen-use guidelines grounded in the kit's rhythms-and-proportions framework.

```text
Using ONLY the uploaded District Technology Guidelines Kit files (especially docs/index.md, data/levels.json, data/crosswalk.json, docs/screen-time-by-grade-band.md, and docs/staff-guidelines.md), draft a clear, plain-language District Technology and Screen-Use Guidelines document for our district.

Local context (no PII):
- Our grade-band groupings: [e.g., K, 1-2, 3-5, 6-8, 9-12 or your local structure]
- Our device model: [e.g., shared carts in elementary, school-day laptops in middle, take-home in high school]
- Our state: [State name]

Requirements:
1. Keep the kit's "purpose before minutes" framing, rhythms and proportions approach, five-question quality test, active/transitional/passive frame, and IEP/504/EL/medical access exception.
2. Organize expectations across the kit's nine named technology domains.
3. Keep all {{PLACEHOLDER}} tokens intact (such as {{DISTRICT_NAME}}, {{EFFECTIVE_DATE}}, {{APPROVED_TOOLS_URL}}).
4. Mark every local decision as "Kit default (set locally)" and list open questions our leadership team must decide.
5. Flag anything you are unsure about. Do not invent laws, citations, or statistics.
```

### 2. Adapt Guidance and Family One-Pagers by Grade Band

*When to use:* Use when tailoring grade-band expectations and family one-pagers for Kindergarten, Grades 1-2, Grades 3-5, Grades 6-8, and Grades 9-12 (or when adjusting to your district's own grade-band splits).

```text
Using ONLY the uploaded kit files (especially data/levels.json, data/crosswalk.json, docs/family-guide-kindergarten.md, docs/family-guide-grades-1-2.md, docs/family-guide-grades-3-5.md, docs/family-guide-grades-6-8.md, and docs/family-guide-grades-9-12.md), adapt the family one-pager and grade-band summary for the grade band below.

Local context (no PII):
- Target grade band: [e.g., Grades 3-5, or your local band such as Grades 4-5]
- Local device and take-home setup for this band: [describe briefly]
- Reading level and tone: Warm, plain language suitable for all families and easy to translate.

Requirements:
1. Preserve the kit's one-pager structure: The Device in One Sentence, What Families Should See, What Families Should Not See, One Question to Ask Your Child, What to Talk About at Home, and Our Partnership.
2. Keep all {{PLACEHOLDER}} tokens intact (such as {{DISTRICT_SHORT_NAME}}, {{PARENTAL_CONTROLS_URL}}, {{TECH_SUPPORT_URL}}, {{REPORTING_CHANNEL}}).
3. Keep the output concise enough to fit on a single printed page.
4. Flag any points that depend on local decisions or anything you are unsure about. Do not invent laws, citations, or statistics.
```

### 3. Draft Staff Talking Points

*When to use:* Use when preparing principals, instructional coaches, or department chairs to introduce the guidelines at a staff meeting or back-to-school professional learning session.

```text
Using ONLY the uploaded kit files (especially docs/staff-guidelines.md, docs/screen-time-by-grade-band.md, docs/quick-reference-staff.md, and docs/student-ai-cards.md), draft a 10-minute set of staff meeting talking points for building leaders.

Local context (no PII):
- Audience: [e.g., Elementary teachers / Middle school staff / High school staff / All K-12 staff]
- Meeting focus: [e.g., Introducing the five-question quality test, screens-down routines, personal device rules, and Assignment AI Use Levels 0 to 3]

Requirements:
1. Include: (a) a short opening framing "purpose before minutes", (b) 4 to 6 key practical expectations for daily classroom routines, (c) a reminder on IEP/504/EL/medical access exceptions and educator AI boundaries, and (d) 3 likely staff questions with brief answers grounded in the kit.
2. Keep all {{PLACEHOLDER}} tokens intact (such as {{APPROVED_TOOLS_URL}}, {{PRIVACY_CONTACT_EMAIL}}, {{CONTACT_EMAIL}}).
3. Flag anything that requires a local district decision or anything you are unsure about. Do not invent laws, citations, or statistics.
```

### 4. Write a Plain-Language Family FAQ

*When to use:* Use when creating or updating a parent-friendly website FAQ or handout addressing screen balance, take-home devices, personal devices, filtering, AI, and opt-out options.

```text
Using ONLY the uploaded kit files (especially docs/family-faq.md, data/crosswalk.json, docs/screen-time-by-grade-band.md, and docs/student-guidelines.md), draft a plain-language Family FAQ tailored to our district's setup.

Local context (no PII):
- Top 3 family questions we are hearing locally: [list general themes without names or student details]
- Our state: [State name]

Requirements:
1. Write in clear, welcoming, jargon-free language (short paragraphs and bullet points).
2. Cover why the district focuses on rhythms and quality rather than stopwatch minute limits, how device access changes across K, 1-2, 3-5, 6-8, and 9-12, how personal devices are handled, how families can opt out or request site blocks, and how AI is guided by grade band.
3. Keep all {{PLACEHOLDER}} tokens intact (such as {{DISTRICT_NAME}}, {{PARENTAL_CONTROLS_URL}}, {{REPORTING_CHANNEL}}, {{TECH_SUPPORT_URL}}).
4. Flag any question that cannot be answered from the uploaded kit files and needs local confirmation. Do not invent laws, citations, or statistics.
```

### 5. Draft a Board Policy Memo from the Templates

*When to use:* Use when preparing a superintendent or leadership memo and policy summary for board study sessions, legal review, or formal board adoption.

```text
Using ONLY the uploaded kit files (especially docs/board-memo-template.md, docs/board-policy-template.md, docs/standards-crosswalk.md, and our state's file in docs/states/), draft a board presentation memo introducing our proposed Instructional Technology Policy and District Technology Plan.

Local context (no PII):
- Our state: [State name]
- Target adoption window: [e.g., Spring 2027]
- Stakeholder groups we plan to consult (or have consulted): [e.g., family survey, teacher workgroup, student focus group, legal counsel]

Requirements:
1. Follow the structure of docs/board-memo-template.md: Executive Summary, Regulatory Context and Alignment, What Changes for Students, Staff, and Families, Stakeholder Consultation, and Recommended Board Action.
2. Clearly separate national research anchors (CoSN, ISTE, APA, Common Sense Media, AAP) from state-specific requirements found in the uploaded state file.
3. Keep all {{PLACEHOLDER}} tokens intact (such as {{BOARD_NAME}}, {{BOARD_POLICY_NUMBER}}, {{SUPERINTENDENT_NAME}}, {{EFFECTIVE_DATE}}).
4. Add a short "Items for Legal Counsel Review" checklist at the end and flag anything you are unsure about. Do not invent laws, citations, or statistics.
```

### 6. Check a District Draft Against the Nine Domains and Your State's Page

*When to use:* Use when reviewing an existing district policy or local draft to spot missing domains, grade-band gaps, or state alignment gaps before board or legal review.

```text
Using ONLY the uploaded kit files (especially docs/index.md, docs/standards-crosswalk.md, docs/board-policy-template.md, and our state's alignment page docs/states/[state-code].md), review the anonymized district draft pasted below and produce a structured gap analysis.

Requirements:
1. Check the draft against all nine technology domains in the kit and report each domain as Covered, Partially Covered, or Missing, with brief evidence from the draft.
2. Check the draft against the standards categories, CS standards notes, and K-12 AI guidance notes listed on our uploaded state alignment page (and docs/kansas-requirements.md if applicable).
3. List specific gaps, unclear expectations, or missing protections (such as IEP/504 access exceptions, under-13 account safeguards, or family acknowledgment steps).
4. Keep any {{PLACEHOLDER}} tokens intact in suggested wording.
5. Flag anything you are unsure about or cannot verify from the uploaded files. Do not invent laws, citations, or statistics.

[Paste your anonymized district draft here, with all personal names and non-public details removed.]
```

### 7. Turn the Implementation Roadmap into a Local Timeline

*When to use:* Use when converting the kit's six-phase implementation roadmap into a dated local project plan with roles, deliverables, and board milestones.

```text
Using ONLY the uploaded kit files (especially docs/implementation-roadmap.md, CUSTOMIZE.md, and our state's page in docs/states/), convert the six-phase implementation roadmap into a practical local rollout timeline table.

Local context (no PII):
- Target start month: [e.g., January 2027]
- Target board adoption month: [e.g., May 2027]
- Target full school-year launch: [e.g., August 2027]
- Roles on our planning team (titles only, no names): [e.g., Teaching and Learning, Instructional Tech, Privacy/IT, Special Education, Library Media, Principals, Communications]

Requirements:
1. Build a phase-by-phase table with columns for Phase, Target Window, Key Deliverable (linked to the kit file name), Suggested Role Owner (by title), and Verification Check.
2. Include customization of data/levels.json and {{PLACEHOLDER}} replacement, stakeholder consultation, legal review, public posting, family acknowledgment setup, and annual review before {{REVIEW_DATE}}.
3. Keep all {{PLACEHOLDER}} tokens intact.
4. Flag any state deadlines or local calendar constraints that our team must verify directly. Do not invent laws, citations, or statistics.
```

## Tips for Better Results

- **Ask for one document at a time:** Draft a single grade-band one-pager, one staff talking-points sheet, or one board memo per prompt. Smaller, focused requests stay much closer to the kit's wording and structure.
- **Give helpful local context without PII:** Share general facts like your grade-band structure, device assignment model, or target board month, while leaving out names, student details, and confidential vendor records.
- **Ask the assistant to surface open questions:** Add a line asking for a short list of unresolved local decisions (especially items labeled **Kit default (set locally)**) so your team knows exactly what needs human sign-off.
- **Compare outputs side by side with the kit:** Check drafted tables and policy clauses directly against the original Markdown files, `data/crosswalk.json`, and your state's page in `docs/states/` to make sure nothing important was dropped.
- **Keep your source of truth in district files:** Once your team approves a draft, move it into your district's own document repository or update `data/levels.json` and `data/crosswalk.json` following [CUSTOMIZE.md](../CUSTOMIZE.md).

## Related

- [Customizing This Kit](../CUSTOMIZE.md)
- [Guidelines Hub](index.md)
- [Daily Use and Screen-Time Crosswalk](screen-time-by-grade-band.md)
- [Staff Guidelines](staff-guidelines.md)
- [Family FAQ](family-faq.md)
- [State Alignment (50 States and DC)](states/index.md)
- [Board Policy Template](board-policy-template.md) and [Board Memo Template](board-memo-template.md)
- [Implementation Roadmap](implementation-roadmap.md)
- [Sources and Attribution](sources.md)
