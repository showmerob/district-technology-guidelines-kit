# Daily Use, Rhythms, and Screen Time by Grade Band

**District:** {{DISTRICT_NAME}}  
**School Year:** {{SCHOOL_YEAR}}  
**Core Principle:** Purpose before minutes. Rhythms and proportions, not stopwatch caps.

Across national pediatric, psychological, and school-networking guidance, one conclusion stands out clearly: **a single stopwatch limit does not measure learning quality.** Neither the [Kansas State Board of Education Instructional Technology Policy (Directive No. 2026-1)](https://www.ksde.gov/docs/default-source/state-board/kboe-draft-of-instructional-tech-policy-v-final-ii.pdf), the [American Academy of Pediatrics (AAP 2025 Screen Time Q&A)](https://www.aap.org/en/patient-care/media-and-children/center-of-excellence-on-social-media-and-youth-mental-health/qa-portal/qa-portal-library/qa-portal-library-questions/screen-time-guidelines/), nor [ISTE Standards](https://iste.org/standards) establishes fixed daily minute caps for K-12 classrooms. Instead, [CoSN's 2026 Purposeful Technology Guidance](https://www.cosn.org/from-screen-time-mandates-to-purposeful-technology-policies-and-guidance/) and [UNESCO's 2023 Global Education Monitoring Report on Technology in Education](https://gem-report-2023.unesco.org/technology-in-education/) urge districts to put **purpose before minutes**, keeping human instruction at the center and distinguishing passive watching from active creation, unsupervised scrolling from teacher-guided inquiry, and optional apps from essential accessibility tools.

> **Important (Access Exception):** Curriculum-required digital platforms and assistive technology written into a student's IEP, Section 504 plan, English learner support, assessment accommodation, translation tool, or medical plan sit **outside** daily-use guidance. Assistive technology on a learning plan is educational access, never discretionary screen time.

## Grade-Band Legend

<!-- levels:legend -->

## Grade-Band Crosswalk: Rhythms, Devices, Accounts, AI, and Wellness

The table below is generated directly from `data/levels.json` and `data/crosswalk.json`. Every cell cites its verified public source or is labeled **Kit default (set locally)** so your district team can distinguish statutory requirements and research findings from local operational choices.

<!-- levels:table -->

> **Note on PreK and Early Childhood (Home Guidance):** PreK is not one of the five K-12 device levels in this kit by default. For families with children ages 2 to 5, [Common Sense Media (2024)](https://www.commonsensemedia.org/articles/how-much-screen-time-is-ok-for-my-kids) summarizes [AAP early-childhood guidance (2016)](https://publications.aap.org/pediatrics/article/138/5/e20162591/60503/): avoid screens under 18 months except video chat; for 18 to 24 months choose high-quality content and watch together; and for ages 2 to 5 limit screen time to about 1 hour per day of high-quality programs, co-viewed with an adult. Districts operating PreK programs can add a sixth level in `data/levels.json` if needed (see [CUSTOMIZE.md](../CUSTOMIZE.md)).

### Constant Rule Across All Levels: Personal Electronic Devices

Personal devices are governed by **one consistent rule across every grade band**, not a grade-by-grade ladder:

- **Classroom and school-day standard:** Personal phones, tablets, computers, smartwatches, and wireless earbuds stay turned off and securely stored away from the student during the school day. Research explains why consistent storage matters: in [Common Sense Media's *Constant Companion* study (2023)](https://about.commonsensemedia.org/research/reports/constant-companion-week-life-young-persons-smartphone-use), typical adolescents (ages 11 to 17) received a median of 237 smartphone notifications per day, with nearly a quarter arriving during school hours, and [UNESCO (2023)](https://gem-report-2023.unesco.org/technology-in-education/) found that reducing classroom smartphone interruptions helps protect student focus and learning.
- **Kansas statutory rule (2026 HB 2299 Sec. 2):** Applies bell to bell (start of school to dismissal, including class, recess, lunch, and passing periods). Students may leave devices at home or in a vehicle and contact parents via a school-designated phone. Exceptions apply only when required by an IEP or 504 plan, or approved by a licensed physician as a medical necessity and intervention of last resort. The statute does not apply to travel to off-site learning (CTE, postsecondary, work-based) or virtual schools. See [Kansas Requirements](kansas-requirements.md).

## Purpose Before Minutes: Active, Transitional, and Passive Use

Every K-12 classroom uses two complementary lenses to evaluate screen quality:

### 1. The Classroom Three-Column Frame

<!-- levels:use-frame -->

### 2. Common Sense Media's Four Kinds of Screen Time

[Common Sense Media (2024)](https://www.commonsensemedia.org/articles/how-much-screen-time-is-ok-for-my-kids) emphasizes that there is "no magic number" for school-age children; what matters is content quality, how students engage, and balance with sleep, family, and outdoor play. They identify **four distinct kinds of screen time**:

1. **Passive consumption:** Watching videos, reading without interaction, or listening passively. Keep brief, teacher-framed, and paired with discussion.
2. **Interactive consumption:** Playing learning games, using simulations, or working through adaptive checks. Use selectively with clear learning goals and active teacher monitoring.
3. **Communication:** Video calls, structured classroom collaboration, or peer feedback. Always use district-managed, monitored tools (never private social media).
4. **Content creation:** Writing, coding, making digital art, recording audio explanations, or analyzing data. This is the highest-value classroom use of school technology.

Similarly, CoSN's [Screens in Balance (2025 Blaschke Report)](https://www.cosn.org/2025-blaschke-report-toolkit/) separates school screens into three distinct categories: smartphones and social media, educational technology, and screen-based entertainment, reminding communities not to treat purposeful educational tools the same way as social media feeds. Because [The Common Sense Census (2021)](https://about.commonsensemedia.org/research/reports/common-sense-census-media-use-tweens-and-teens-2021) found that youth out-of-school media time is heavily weighted toward passive video viewing, schools intentionally tilt classroom screen use toward active creation, inquiry, and communication rather than more passive watching.

## The Five-Question Quality Test

Teachers apply the same five-question check at every grade band before building a screen into a lesson:

<!-- levels:quality-test -->

## Lesson-Design Decision Flow: Should This Lesson Use a Screen?

```mermaid
flowchart TD
    Start["Plan lesson objective<br/>(Standard or learning goal)"]
    Q1{"1. Does a student's IEP, 504,<br/>EL, medical, or assessment plan<br/>require this tech?"}
    Access["Provide immediately as access<br/>(Outside daily-use guidance)"]
    Q2{"2. Would a non-digital method<br/>do the same job just as well?"}
    Offline["Choose the non-digital method<br/>(Books, talk, labs, paper)"]
    Q3{"3. Is the tool district-approved<br/>and safe under FERPA/COPPA/CIPA?"}
    Vet["Pause: use an approved alternative<br/>or submit for privacy review"]
    Q4{"4. Are students actively thinking,<br/>creating, or analyzing (not passive)?"}
    Redesign["Redesign for active engagement<br/>or keep brief and teacher-framed"]
    Run["Run lesson with active monitoring,<br/>screens-down cues, and screen breaks"]
    Debrief["Close screens and debrief<br/>learning together offline"]

    Start --> Q1
    Q1 -- "Yes" --> Access
    Q1 -- "No" --> Q2
    Q2 -- "Yes" --> Offline
    Q2 -- "No" --> Q3
    Q3 -- "No" --> Vet
    Q3 -- "Yes" --> Q4
    Q4 -- "No" --> Redesign
    Redesign --> Run
    Q4 -- "Yes" --> Run
    Run --> Debrief

    classDef go fill:#0F766E,stroke:#115E59,color:#FFFFFF
    classDef access fill:#1D4ED8,stroke:#1E3A8A,color:#FFFFFF
    classDef offline fill:#166534,stroke:#14532D,color:#FFFFFF
    classDef warn fill:#BE123C,stroke:#881337,color:#FFFFFF
    classDef neutral fill:#FFFBEB,stroke:#92400E,color:#0F172A

    class Start,Run,Debrief go
    class Access access
    class Offline offline
    class Vet warn
    class Q1,Q2,Q3,Q4,Redesign neutral
```

*Diagram description: A vertical decision flowchart asking whether a lesson should use a screen. Starting from the lesson objective, Question 1 checks whether an IEP, 504, English learner, medical, or assessment plan requires the technology; if yes, provide it immediately as access outside daily-use guidance. If no, Question 2 asks whether a non-digital method works just as well; if yes, choose the non-digital method. If no, Question 3 verifies district approval and privacy compliance; if not approved, pause for vetting. If approved, Question 4 checks whether students are actively thinking or creating; if not, redesign or keep brief and teacher-framed, then run the lesson with active monitoring, screens-down cues, and regular screen breaks, finishing by closing screens to debrief offline.*

## Screen Breaks and Healthy Classroom Rhythms

Following recommendations from the [Kansas Blue Ribbon Task Force on Student Screen Time (2024)](https://sunflowerstatejournal.com/wp-content/uploads/2025/11/Blue-Ribbon-Task-Force-on-Student-Screen-Time-Report.pdf), [AAP (2025)](https://www.aap.org/en/patient-care/media-and-children/center-of-excellence-on-social-media-and-youth-mental-health/qa-portal/qa-portal-library/qa-portal-library-questions/screen-time-guidelines/), [APA (2023)](https://www.apa.org/topics/social-media-internet/health-advisory-adolescent-social-media-use), the [U.S. Surgeon General Advisory on Social Media and Youth Mental Health (2023)](https://www.ncbi.nlm.nih.gov/books/NBK594761/), and [CDC Healthy Schools Sleep and Health guidance](https://www.cdc.gov/healthy-schools/sleep/index.html), schools build predictable physical and mental pauses into the school day:

- **Regular visual and movement breaks:** Build brief look-away, stretch, and stand-up pauses between digital segments, especially in elementary and middle school blocks, and practice calm, predictable device transitions ([AAP Kids & Tech Tips](https://www.healthychildren.org/English/family-life/Media/Pages/Tips-for-Parents-Digital-Age.aspx)).
- **Screens-down routines (Grades 6 to 12):** Close laptop lids or tilt them halfway down whenever teachers give directions, lead class discussions, or facilitate offline group work so attention stays on human dialogue instead of background tabs ([Common Sense Media, 2023](https://about.commonsensemedia.org/research/reports/constant-companion-week-life-young-persons-smartphone-use); [UNESCO, 2023](https://gem-report-2023.unesco.org/technology-in-education/)).
- **Daily non-tech expectations:** Protect hands-on labs, paper writing, seminar discussion, physical education, arts, and face-to-face collaboration across every week so digital tools do not crowd out essential developmental activities (AAP 5 Cs: Crowding Out).
- **Home sleep and balance partnership:** Share the [AAP Family Media Plan](https://www.healthychildren.org/English/fmp/Pages/MediaPlan.aspx), [AAP Healthy Sleep Habits](https://www.healthychildren.org/English/healthy-living/sleep/Pages/Healthy-Sleep-Habits-How-Many-Hours-Does-Your-Child-Need.aspx), and per-level Family One-Pagers so families can reinforce screen-free bedrooms, device-free mealtimes, and age-appropriate sleep (9 to 12 hours for ages 6 to 12 and 8 to 10 hours for ages 13 to 18 per [CDC](https://www.cdc.gov/healthy-schools/sleep/index.html) and [U.S. Surgeon General, 2023](https://www.ncbi.nlm.nih.gov/books/NBK594761/)).

## Next Steps

- **For teachers:** Review the per-level two-column classroom tables and examples in [Staff Guidelines](staff-guidelines.md).
- **For students:** Read [Student Guidelines](student-guidelines.md) and post the color-coded quick-reference card for your grade band.
- **For families:** Explore [Family FAQ](family-faq.md) and download your child's grade-band Family One-Pager.
