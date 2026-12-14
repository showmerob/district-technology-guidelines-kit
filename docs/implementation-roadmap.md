# Implementation Roadmap

**District:** {{DISTRICT_NAME}}  
**Target Launch:** {{EFFECTIVE_DATE}} | **Annual Review:** {{REVIEW_DATE}}

Adopting a durable district technology policy takes deliberate collaboration, not an overnight memo. This six-phase roadmap moves your district from community listening through board adoption, state submission, family acknowledgment, and sustainable annual review.

<img src="../assets/roadmap.svg" alt="Six-phase implementation roadmap showing Design and adopt (Phase 1 Engage community, Phase 2 Draft policy and plan, Phase 3 Board adoption) and Publish, engage, and sustain (Phase 4 Post and submit by July 1, 2027, Phase 5 Family acknowledgment by 2028-2029, Phase 6 Annual review), supported by Standards anchor and Single-source levels foundation bars.">

## Workflow Overview

```mermaid
flowchart TD
    P1["Phase 1: Engage Community<br/>Families, teachers, students, specialists"]
    P2["Phase 2: Draft Policy and Plan<br/>Edit data/levels.json, build tables & cards"]
    P3["Phase 3: Board Adoption<br/>Legal review, board memo, board vote"]
    P4["Phase 4: Post and Submit<br/>District website + KSDE by July 1, 2027"]
    P5["Phase 5: Family Acknowledgment<br/>Access, sign-off, opt-out by 2028-2029"]
    P6["Phase 6: Annual Review<br/>Yearly check, share substantive updates,<br/>track July 1, 2030 KS sunset"]

    P1 --> P2 --> P3 --> P4 --> P5 --> P6
    P6 -. "Annual stakeholder feedback" .-> P1

    classDef pDesign fill:#0F766E,stroke:#115E59,color:#FFFFFF
    classDef pSustain fill:#1D4ED8,stroke:#1E3A8A,color:#FFFFFF
    class P1,P2,P3 pDesign
    class P4,P5,P6 pSustain
```

*Diagram description: A six-step vertical workflow from Phase 1 Engage Community through Phase 2 Draft Policy and Plan, Phase 3 Board Adoption, Phase 4 Post and Submit (by July 1, 2027 in Kansas), Phase 5 Family Acknowledgment (by 2028-2029 in Kansas), and Phase 6 Annual Review (tracking the July 1, 2030 Kansas policy sunset), with a dashed feedback loop returning annual stakeholder feedback to Phase 1.*

## Phase 1: Engage Community

**Goal:** Build shared ownership with families, educators, students, and community partners before finalizing rules. *(Required in Kansas under Directive 2026-1 Sections III.A and III.B.)*

1. **Convene a cross-functional drafting team:** Include teaching and learning, instructional technology, cybersecurity/privacy, special education, English learner services, library media, school counseling, principals, teachers from every grade band, parents/caregivers, and secondary students.
2. **Confirm existing statutory foundations:** In Kansas, verify that your district's **2026 HB 2299** personal device and employee social media policies (certified by September 1, 2026) are operating smoothly and aligned with school safety routines.
3. **Host listening sessions and a short family survey:** Ask families and teachers what is working well, where screen fatigue shows up, and what support they want on AI, social media, and home controls.
4. **Review national anchors together:** Walk the team through [Standards Crosswalk](standards-crosswalk.md) so decisions rest on CoSN, ISTE, APA, Common Sense Media, and AAP rather than assumptions.

## Phase 2: Draft Policy and Plan

**Goal:** Adapt the kit's single-source level configuration and nine technology domains to match your schools.

1. **Configure your grade bands once:** Edit `data/levels.json` and `data/crosswalk.json` to match your exact school groupings, device assignment models, take-home rules, and account/filter tiers. Review every **Kit default (set locally)** item.
2. **Replace all `{{...}}` placeholders:** Follow [CUSTOMIZE.md](../CUSTOMIZE.md) to fill in district names, policy numbers, support URLs, approved tool links, and reporting channels.
3. **Rebuild the site and printable cards:** Run `node tools/build-site.mjs` so crosswalk tables, per-level staff tables, student sections, skills grids, quick-reference cards, family one-pagers, and student AI cards stay completely in sync.
4. **Run the compliance check:** Walk through every row of the [Kansas Requirements Compliance Checklist](kansas-requirements.md) (or your own state checklist) to confirm zero gaps.

## Phase 3: Board Adoption

**Goal:** Secure informed legal review and formal local board approval of both the policy and the plan.

1. **Legal and policy-service review:** Submit [Board Policy Template](board-policy-template.md) and the draft plan to legal counsel to confirm alignment with FERPA, COPPA, CIPA, PPRA, state privacy law, and local handbooks.
2. **First reading and public feedback window:** Share draft per-level Family One-Pagers and Staff Guidelines publicly so families and staff can spot practical edge cases before final adoption.
3. **Board vote:** Present [Board Memo Template](board-memo-template.md) and attachments for formal {{BOARD_NAME}} approval of both Policy `{{BOARD_POLICY_NUMBER}}` and the District Instructional Technology Plan.

## Phase 4: Post and Submit (Kansas Deadline: July 1, 2027)

**Goal:** Publish accessible, plain-language resources for every audience and complete required state filing.

1. **Post publicly on the district website:** Publish the adopted policy, plan, [Family FAQ](family-faq.md), all five per-level Family One-Pagers (translated into primary home languages), approved tools directory (`{{APPROVED_TOOLS_URL}}`), and reporting/parental-control links.
2. **Submit to state agency:** Submit the adopted plan to `{{STATE_AGENCY_NAME}}` (in Kansas, due to KSDE no later than **July 1, 2027** under Directive 2026-1 III.C).
3. **Equip every classroom:** Print and distribute the [Staff Quick Reference](quick-reference-staff.md), grade-band Quick-Reference Cards, and [Student AI Cards](student-ai-cards.md) during back-to-school professional learning.
4. **Launch the K-12 Scope and Sequence:** Assign grade-band ownership (homeroom, library media, advisory, or content courses) for the [K-12 Skills Grid](scope-and-sequence.md) and free Common Sense Digital Literacy & Well-Being lessons.

## Phase 5: Family Acknowledgment (Kansas Deadline: 2028-2029 School Year)

**Goal:** Ensure every family receives the plan, has a clear voice, and acknowledges expectations before a student receives a school-issued device.

1. **Integrate into enrollment and device checkout:** Present the grade-band Family One-Pager and link to the full plan during registration or device pickup, capturing documented parent/guardian acknowledgment (digital or paper) before issuing school-owned devices (Directive 2026-1 III.D).
2. **Operationalize parent concern and opt-out workflows:** Train building offices and counselors on how to handle parent questions, take-home opt-out requests, parental control setup (`{{PARENTAL_CONTROLS_URL}}`), and site-block requests (`{{REPORTING_CHANNEL}}`).
3. **Maintain clear documentation:** Store acknowledgment records and concern resolutions securely per district record-retention schedules.
4. **Host family education nights:** Offer accessible sessions sharing peer-reviewed guidance (AAP Family Media Plan, APA 2023 social media and 2025 AI advisories) and home coaching strategies.

## Phase 6: Annual Review and Continuous Improvement

**Goal:** Keep policies fresh as classroom tools, research, and state requirements evolve.

1. **Schedule the annual review before `{{REVIEW_DATE}}`:** Reconvene your cross-functional stakeholder group each spring to review classroom feedback, help-desk/filtering tickets, student well-being indicators, and newly vetted tools.
2. **Communicate substantive updates:** Whenever the {{BOARD_NAME}} approves substantive revisions, notify families, students, and staff clearly and submit the updated plan to `{{STATE_AGENCY_NAME}}` (Directive 2026-1 III.E).
3. **Monitor state reauthorization milestones:** In Kansas, track State Board action ahead of the **July 1, 2030** sunset date in Directive No. 2026-1 Section IV.
