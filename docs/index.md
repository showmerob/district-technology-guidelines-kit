# {{DISTRICT_NAME}} Technology Guidelines Hub

**School Year:** {{SCHOOL_YEAR}}  
**Effective Date:** {{EFFECTIVE_DATE}}  
**Questions:** {{CONTACT_EMAIL}}

This hub brings together the core guidelines, grade-band crosswalks, staff tables, student AI cards, per-level family one-pagers, skills-grid scope and sequence, and school board templates for {{DISTRICT_SHORT_NAME}}. Every document is built on a simple principle: **technology serves human learning, safety, and well-being, never the other way around.**

> **Note (How This Toolkit Was Built):** This toolkit is a practical compilation of existing research, national health advisories, K-12 technology standards, and practitioner guidance, translated into repeatable school and family workflows. Full citations and verified links appear in [Sources and Attribution](sources.md), and local operational choices are labeled **Kit default (set locally)**.

## Nine Named Technology Domains

Rather than squeezing every rule into one generic acceptable-use page, this kit separates school technology expectations into nine clear domains so staff, students, and families can find what they need quickly. Domains 2, 3, 5, 7, 8, and 9 map directly to Kansas Directive No. 2026-1 plan elements (with Domain 1 covering purpose/rationale and Domains 4 and 6 addressing Kansas 2026 HB 2299).

<img src="../assets/domains.svg" alt="Nine named technology domains in a three-by-three grid: 01 Purpose and Intentional Use, 02 Device Access and Take-Home, 03 Daily Use and Balance, 04 Personal Devices, 05 Digital Citizenship and Well-Being, 06 Accounts, Communication and Social Media, 07 Artificial Intelligence, 08 Privacy, Security and Filtering, and 09 Expectations and Violations, with badges indicating alignment to Kansas Directive 2026-1 plan elements and HB 2299.">

| Domain | Core Question | Primary Kit Pages |
| :--- | :--- | :--- |
| **1. Purpose and Intentional Use** | Does this digital tool add learning value a non-digital method cannot? | [Staff Guidelines](staff-guidelines.md), [Daily Use & Screen-Time Crosswalk](screen-time-by-grade-band.md) |
| **2. Device Access and Take-Home** | How are school devices assigned, supported, cared for, and taken home by level? | [Daily Use & Screen-Time Crosswalk](screen-time-by-grade-band.md), [Family FAQ](family-faq.md) |
| **3. Daily Use and Balance** | Do classroom rhythms balance active digital work with breaks, screens-down norms, and offline learning? | [Daily Use & Screen-Time Crosswalk](screen-time-by-grade-band.md), [Staff Guidelines](staff-guidelines.md) |
| **4. Personal Devices** | How do we uphold one consistent bell-to-bell rule keeping personal phones, watches, and earbuds off and stored? | [Kansas Requirements](kansas-requirements.md), [Staff Guidelines](staff-guidelines.md), [Student Guidelines](student-guidelines.md) |
| **5. Digital Citizenship and Well-Being** | How do students practice Be Safe, Be Responsible, Be Kind, and Be Balanced across K-12? | [K-12 Scope and Sequence](scope-and-sequence.md), [Student Guidelines](student-guidelines.md) |
| **6. Accounts, Communication and Social Media** | How do leveled accounts protect under-13 students and keep staff communication on approved channels? | [Staff Guidelines](staff-guidelines.md), [Kansas Requirements](kansas-requirements.md) |
| **7. Artificial Intelligence** | How does the K-12 AI ladder guide educator practice, student use, Assignment Levels 0 to 3, and honest disclosure? | [Staff Guidelines](staff-guidelines.md), [Student AI Cards](student-ai-cards.md), [Standards Crosswalk](standards-crosswalk.md) |
| **8. Privacy, Security and Filtering** | How do we protect student records and devices under FERPA, COPPA, CIPA, PPRA, state law, and CoSN safeguards? | [Staff Guidelines](staff-guidelines.md), [Board Policy Template](board-policy-template.md) |
| **9. Expectations and Violations** | How are expectations communicated, acknowledged by families, reported, and addressed fairly? | [Board Policy Template](board-policy-template.md), [Family FAQ](family-faq.md), [Student Guidelines](student-guidelines.md) |

## Five Grade-Band Levels at a Glance

All grade-band expectations across this kit come from a single configuration file (`data/levels.json`). Select any level below to jump straight to its quick-reference card or family one-pager.

<!-- levels:cards -->

> **Note:** District teams can rename or re-band these five levels in `data/levels.json` and `data/crosswalk.json`, then run `node tools/build-site.mjs` to update every table, card, family one-pager, and student section at once. See [Customizing This Kit](../CUSTOMIZE.md), or see [Using This Kit with AI Assistants](using-with-ai-tools.md) for privacy-safe drafting and gap-checking prompts.

## How the Kit Connects Policy, Instruction, and Families

```mermaid
flowchart TD
    Policy["Board Policy & District Plan<br/>(Board Policy Template + Board Memo)"]
    Standards["National & State Alignment<br/>(Standards Crosswalk + State Spotlight)"]
    Staff["Staff Version<br/>(Staff Guidelines + Staff Tables + Staff Card)"]
    Students["Student Version<br/>(Student Guidelines + Level Cards + AI Cards)"]
    Scope["K-12 Scope and Sequence<br/>(Skills Grid + ISTE Age Bands + Common Sense)"]
    Families["Family Partnership<br/>(Family FAQ + 5 Level One-Pagers + Acknowledgment)"]

    Standards --> Policy
    Policy --> Staff
    Policy --> Students
    Policy --> Families
    Staff --> Scope
    Students --> Scope

    classDef gov fill:#0F766E,stroke:#115E59,color:#FFFFFF
    classDef ref fill:#6D28D9,stroke:#4C1D95,color:#FFFFFF
    classDef aud fill:#1D4ED8,stroke:#1E3A8A,color:#FFFFFF
    classDef fam fill:#166534,stroke:#14532D,color:#FFFFFF

    class Policy gov
    class Standards ref
    class Staff,Students,Scope aud
    class Families fam
```

*Diagram description: A vertical flowchart showing how National and State Alignment feeds into the Board Policy and District Plan, which branches into three audience-specific tracks: Staff Version (Staff Guidelines, Staff Tables, and Staff Card), Student Version (Student Guidelines, Level Quick-Reference Cards, and Student AI Cards), and Family Partnership (Family FAQ, Five Level One-Pagers, and Parent Acknowledgment). Both Staff and Student versions connect to the K-12 Scope and Sequence.*

## Separate Documents for Each Audience

- **For teachers and staff:** Start with [Staff Guidelines](staff-guidelines.md), [Daily Use and Screen-Time Crosswalk](screen-time-by-grade-band.md), and the [Staff Quick Reference](quick-reference-staff.md).
- **For students:** Read [Student Guidelines](student-guidelines.md), post the color-coded quick-reference card for each grade band, and use the [Student AI Cards](student-ai-cards.md).
- **For families and caregivers:** Share the [Family FAQ](family-faq.md) and the tailored one-page Family Guide for your child's grade band.
- **For district leaders and boards:** Review [State Alignment (50 States and DC)](states/index.md), [Kansas Requirements](kansas-requirements.md) (or replace with your state's rules), [Standards Crosswalk](standards-crosswalk.md), [Implementation Roadmap](implementation-roadmap.md), [Board Policy Template](board-policy-template.md), and [Board Memo Template](board-memo-template.md).
- **For teams adapting and drafting locally:** Follow [Customizing This Kit](../CUSTOMIZE.md) to configure levels and placeholders, and see [Using This Kit with AI Assistants](using-with-ai-tools.md) for privacy rules, file-loading steps, and starter prompts.

## Contact and Support

- **Guidelines questions:** {{CONTACT_EMAIL}}
- **Student data privacy and tool review:** {{PRIVACY_CONTACT_EMAIL}}
- **Approved tools list:** {{APPROVED_TOOLS_URL}}
- **Device and family tech support:** {{TECH_SUPPORT_URL}}
