#!/usr/bin/env node
/**
 * Static site and printables generator for the District Technology Guidelines Kit.
 * Reads single-source grade-band configuration from data/levels.json and data/crosswalk.json.
 * Run from the repository root: node tools/build-site.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Marked } from "marked";
import { buildStates } from "./build-states.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const KIT_NAME = "District Technology Guidelines Kit";

const JOURNEY_STEPS = [
  { num: 1, label: "Engage community" },
  { num: 2, label: "Draft policy and plan" },
  { num: 3, label: "Board adoption" },
  { num: 4, label: "Post and submit" },
  { num: 5, label: "Family acknowledgment" },
  { num: 6, label: "Annual review" }
];

const JOURNEY_MAP = {
  "docs/implementation-roadmap.md": { steps: [1, 2, 3, 4, 5, 6], pill: "Phases 1 to 6", tone: "primary" },
  "docs/index.md": { steps: [2], pill: "Phase 2 of 6", tone: "guidelines" },
  "docs/screen-time-by-grade-band.md": { steps: [2], pill: "Phase 2 of 6", tone: "guidelines" },
  "docs/staff-guidelines.md": { steps: [2], pill: "Phase 2 of 6", tone: "guidelines" },
  "docs/student-guidelines.md": { steps: [2], pill: "Phase 2 of 6", tone: "guidelines" },
  "docs/student-ai-cards.md": { steps: [2], pill: "Phase 2 of 6", tone: "guidelines" },
  "docs/scope-and-sequence.md": { steps: [2], pill: "Phase 2 of 6", tone: "guidelines" },
  "docs/quick-reference-staff.md": { steps: [2], pill: "Phase 2 of 6", tone: "guidelines" },
  "docs/board-policy-template.md": { steps: [3], pill: "Phase 3 of 6", tone: "adoption" },
  "docs/board-memo-template.md": { steps: [3], pill: "Phase 3 of 6", tone: "adoption" },
  "docs/kansas-requirements.md": { steps: [4], pill: "Phase 4 of 6", tone: "kansas" },
  "docs/family-faq.md": { steps: [5], pill: "Phase 5 of 6", tone: "adoption" },
  "CUSTOMIZE.md": { steps: [2, 6], pill: "Customize & Review", tone: "primary" }
};

const WIDE_PAGES = new Set([
  "docs/screen-time-by-grade-band.md",
  "docs/standards-crosswalk.md",
  "docs/scope-and-sequence.md",
  "docs/staff-guidelines.md",
  "docs/sample-staff-guidelines.md",
  "docs/kansas-requirements.md"
]);

const CORE_TEMPLATE_SLUGS = {
  "docs/staff-guidelines.md": "staff-guidelines",
  "docs/student-guidelines.md": "student-guidelines",
  "docs/family-faq.md": "family-faq",
  "docs/board-policy-template.md": "board-policy-template",
  "docs/board-memo-template.md": "board-memo-template",
  "docs/scope-and-sequence.md": "scope-and-sequence",
  "docs/screen-time-by-grade-band.md": "screen-time-by-grade-band",
  "docs/implementation-roadmap.md": "implementation-roadmap",
  "docs/family-guide-kindergarten.md": "family-guide-kindergarten",
  "docs/family-guide-grades-1-2.md": "family-guide-grades-1-2",
  "docs/family-guide-grades-3-5.md": "family-guide-grades-3-5",
  "docs/family-guide-grades-6-8.md": "family-guide-grades-6-8",
  "docs/family-guide-grades-9-12.md": "family-guide-grades-9-12"
};

const CALLOUT_ICONS = {
  "callout-note": '<svg class="callout-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  "callout-warning": '<svg class="callout-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
  "callout-attribution": '<svg class="callout-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Google Drive copies of the editable templates (data/google-drive-copies.json).
// Each entry maps a template slug to the native Google Doc or Sheet that backs its
// "Make a Google Docs copy" or "Make a Google Sheets copy" link.
const GOOGLE_DRIVE_COPIES = (() => {
  const file = path.join(ROOT, "data", "google-drive-copies.json");
  if (!fs.existsSync(file)) return { docs: {}, sheets: {} };
  return JSON.parse(fs.readFileSync(file, "utf8"));
})();

function googleDocsCopyButton(slug) {
  const entry = GOOGLE_DRIVE_COPIES.docs && GOOGLE_DRIVE_COPIES.docs[slug];
  if (!entry || !entry.id) return "";
  const href = "https://docs.google.com/document/d/" + entry.id + "/copy";
  return '<a class="btn btn-secondary" href="' + escapeAttr(href) + '" target="_blank" rel="noopener">Make a Google Docs copy</a>';
}

function appendGoogleDocsCopyLinks(html, mdRelPath) {
  // On the Start Here page, add a one-click Google Docs copy beside each mapped Word template.
  if (mdRelPath !== "start-here.md") return html;
  const docs = GOOGLE_DRIVE_COPIES.docs || {};
  let featured = false;
  let featuredLink = "";
  let featuredOffset = -1;
  const updated = html.replace(/<strong><a href="downloads\/word\/([a-z0-9-]+)\.docx">[^<]*<\/a><\/strong>|<a href="downloads\/word\/([a-z0-9-]+)\.docx">[^<]*<\/a>/gi, (match, boldSlug, plainSlug, offset) => {
    const slug = boldSlug || plainSlug;
    const entry = docs[slug];
    if (!entry || !entry.id) return match;
    const label = "Make a Google Docs copy of " + (entry.title || slug);
    const href = "https://docs.google.com/document/d/" + entry.id + "/copy";
    const common = ' href="' + escapeAttr(href) + '" target="_blank" rel="noopener" aria-label="' + escapeAttr(label) + '">Make a Google Docs copy</a>';
    if (!featured) {
      featured = true;
      featuredLink = '<a class="btn btn-secondary"' + common;
      featuredOffset = offset + match.length;
      return match;
    }
    return match + ' | <a' + common;
  });
  if (featuredLink) {
    const endOfItem = updated.indexOf("</li>", featuredOffset);
    if (endOfItem !== -1) {
      const insertAt = endOfItem + "</li>".length;
      return updated.slice(0, insertAt) + "<li>" + featuredLink + "</li>" + updated.slice(insertAt);
    }
    return updated.slice(0, featuredOffset) + " " + featuredLink + updated.slice(featuredOffset);
  }
  return updated;
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/'/g, "&#39;");
}

function stripHtml(html) {
  return String(html)
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function slugify(text) {
  const base = stripHtml(text)
    .toLowerCase()
    .replace(/\{\{|\}\}/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || "section";
}

function toPosix(p) {
  return p.split(path.sep).join("/");
}

function fileExists(relPath) {
  return fs.existsSync(path.join(ROOT, ...relPath.split("/")));
}

function relHref(fromHtmlPath, targetPath) {
  const fromDir = path.posix.dirname(fromHtmlPath);
  const rel = path.posix.relative(fromDir, targetPath);
  return rel || path.posix.basename(targetPath);
}

function loadConfig() {
  const levelsData = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "levels.json"), "utf8"));
  const crosswalkData = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "crosswalk.json"), "utf8"));
  if (!Array.isArray(levelsData.levels) || levelsData.levels.length === 0) {
    throw new Error("data/levels.json must contain a non-empty 'levels' array.");
  }
  for (const lvl of levelsData.levels) {
    if (!crosswalkData.levels[lvl.id]) {
      throw new Error(`Missing crosswalk entry in data/crosswalk.json for level id '${lvl.id}'.`);
    }
  }
  return { levels: levelsData.levels, crosswalk: crosswalkData };
}

function renderSourceLinksHtml(sourceIds, catalog) {
  if (!Array.isArray(sourceIds) || sourceIds.length === 0) return "";
  const items = sourceIds
    .map((id) => catalog[id])
    .filter(Boolean)
    .map(
      (s) =>
        `<a href="${escapeAttr(s.url)}" rel="noopener">${escapeHtml(s.label)}<span class="external-indicator" aria-hidden="true">&#8599;</span><span class="sr-only"> (opens external site)</span></a>`
    );
  if (items.length === 0) return "";
  return `<span class="cell-sources">Sources: ${items.join("; ")}</span>`;
}

/* ============================================================================
 * DATA-DRIVEN MARKDOWN GENERATORS (per-level Quick References & Family Guides)
 * ========================================================================== */

function generatePerLevelMarkdown(levels, crosswalk) {
  const generated = [];

  for (const lvl of levels) {
    const data = crosswalk.levels[lvl.id];

    // 1. Per-level Quick Reference Markdown
    const qrPath = `docs/quick-reference-${lvl.id}.md`;
    const qrMd = `# Quick Reference: ${lvl.name} (${lvl.subtitle})

**Grade Band:** ${lvl.grades} (${lvl.ages}) | **ISTE Age Band:** ${lvl.isteAgeBand}  
**District:** {{DISTRICT_SHORT_NAME}} | **School Year:** {{SCHOOL_YEAR}}

> **Summary:** ${data.quickRef.tagline}

## At School

${data.quickRef.atSchool.map((item) => `- ${item}`).join("\n")}

## At Home (Family Partnership)

${data.quickRef.atHome.map((item) => `- ${item}`).join("\n")}

## Ask Yourself First

${data.quickRef.askFirst.map((item, i) => `${i + 1}. ${item}`).join("\n")}

## AI Rule and Four Digital Citizenship Pillars

- **AI expectation:** ${data.quickRef.aiRule}
- **Four pillars (Be Safe, Be Responsible, Be Kind, Be Balanced):** ${data.quickRef.pillarsNote}
- **Personal devices (all grades):** ${crosswalk.personalDeviceRule.summary}
- **Access exception:** Assistive technology and platforms on an IEP, Section 504, English learner, assessment, or medical plan are educational access, not discretionary screen time.

## Related Pages

- [Family One-Pager for ${lvl.name}](family-guide-${lvl.id}.md)
- [Daily Use and Screen-Time Crosswalk](screen-time-by-grade-band.md)
- [Student Guidelines](student-guidelines.md#${lvl.id})
- [Student AI Cards](student-ai-cards.md)
- **Tech support:** {{TECH_SUPPORT_URL}} | **Questions:** {{CONTACT_EMAIL}}
`;
    fs.writeFileSync(path.join(ROOT, qrPath), qrMd, "utf8");
    generated.push(qrPath);

    // 2. Per-level Family One-Pager Markdown
    const fgPath = `docs/family-guide-${lvl.id}.md`;
    const fp = data.familyOnePager;
    const fgMd = `# Family One-Pager: ${lvl.name} (${lvl.subtitle})

**Grade Band:** ${lvl.grades} (${lvl.ages})  
**District:** {{DISTRICT_SHORT_NAME}} | **School Year:** {{SCHOOL_YEAR}}

## The Device in One Sentence

> **Key Takeaway:** ${fp.deviceInOneSentence}

## What Families Should See

${fp.whatYouShouldSee.map((item) => `- ${item}`).join("\n")}

## What Families Should Not See

${fp.whatYouShouldNotSee.map((item) => `- ${item}`).join("\n")}

## One Question to Ask Your Child

> **Tip:** "${fp.questionToAsk}"

## What to Talk About at Home

${fp.talkAboutAtHome.map((item) => `- ${item}`).join("\n")}

## Our Partnership

${fp.partnershipLine}

---

**Helpful Links:** [Family FAQ](family-faq.md) | [Quick Reference for ${lvl.name}](quick-reference-${lvl.id}.md) | **Parental Controls & Opt-Out:** {{PARENTAL_CONTROLS_URL}} | **Tech Support:** {{TECH_SUPPORT_URL}} | **Report a Concern:** {{REPORTING_CHANNEL}}
`;
    fs.writeFileSync(path.join(ROOT, fgPath), fgMd, "utf8");
    generated.push(fgPath);
  }

  return generated;
}

/* ============================================================================
 * DATA-DRIVEN HTML COMPONENT RENDERERS FOR <!-- levels:... --> MARKERS
 * ========================================================================== */

function renderLevelsLegend(levels, currentHtmlPath) {
  const badges = levels
    .map((lvl) => {
      const href = relHref(currentHtmlPath, `docs/quick-reference-${lvl.id}.html`);
      return `<a class="level-badge" href="${escapeAttr(href)}" style="--lvl-color:${lvl.color};--lvl-bg:${lvl.bg};--lvl-border:${lvl.border}"><span class="level-dot" aria-hidden="true"></span>${escapeHtml(lvl.name)}: ${escapeHtml(lvl.subtitle)} (${escapeHtml(lvl.ages)})</a>`;
    })
    .join("\n  ");
  return `<div class="level-legend" aria-label="Grade-band levels">\n  ${badges}\n</div>`;
}

function renderLevelsCards(levels, currentHtmlPath) {
  const cards = levels
    .map((lvl) => {
      const qrHref = relHref(currentHtmlPath, `docs/quick-reference-${lvl.id}.html`);
      const fgHref = relHref(currentHtmlPath, `docs/family-guide-${lvl.id}.html`);
      const printHref = relHref(currentHtmlPath, `printables/quick-reference-${lvl.id}.html`);
      return `<article class="level-card" style="--lvl-color:${lvl.color};--lvl-bg:${lvl.bg};--lvl-border:${lvl.border}">
  <span class="level-card-meta">${escapeHtml(lvl.grades)} | ${escapeHtml(lvl.ages)}</span>
  <h3>${escapeHtml(lvl.name)}: ${escapeHtml(lvl.subtitle)}</h3>
  <p>${escapeHtml(lvl.summary)}</p>
  <div class="level-card-links">
    <a href="${escapeAttr(qrHref)}">Quick reference</a>
    <a href="${escapeAttr(fgHref)}">Family one-pager</a>
    <a href="${escapeAttr(printHref)}">Printable card</a>
  </div>
</article>`;
    })
    .join("\n");
  return `<div class="level-cards-grid">\n${cards}\n</div>`;
}

function renderFamilyLinks(levels, currentHtmlPath) {
  const cards = levels
    .map((lvl) => {
      const fgHref = relHref(currentHtmlPath, `docs/family-guide-${lvl.id}.html`);
      const htmlHref = relHref(currentHtmlPath, `printables/family-guide-${lvl.id}.html`);
      const pdfHref = relHref(currentHtmlPath, `printables/family-guide-${lvl.id}.pdf`);
      return `<article class="level-card" style="--lvl-color:${lvl.color};--lvl-bg:${lvl.bg};--lvl-border:${lvl.border}">
  <span class="level-card-meta">${escapeHtml(lvl.grades)} | ${escapeHtml(lvl.ages)}</span>
  <h3>${escapeHtml(lvl.name)} Family One-Pager</h3>
  <p>${escapeHtml(lvl.summary)}</p>
  <div class="level-card-links">
    <a href="${escapeAttr(fgHref)}">Read web page</a>
    <a href="${escapeAttr(htmlHref)}">Printable HTML</a>
    <a href="${escapeAttr(pdfHref)}">PDF</a>
  </div>
</article>`;
    })
    .join("\n");
  return `<div class="level-cards-grid">\n${cards}\n</div>`;
}

function renderCrosswalkTable(levels, crosswalk, currentHtmlPath) {
  const cat = crosswalk.sourceCatalog;
  const rows = levels
    .map((lvl) => {
      const d = crosswalk.levels[lvl.id];
      const qrHref = relHref(currentHtmlPath, `docs/quick-reference-${lvl.id}.html`);
      return `<tr>
  <th scope="row" style="border-left:5px solid ${lvl.color};background:${lvl.bg}">
    <strong><a href="${escapeAttr(qrHref)}" style="color:${lvl.color}">${escapeHtml(lvl.name)}</a></strong><br>
    <small>${escapeHtml(lvl.subtitle)}<br>${escapeHtml(lvl.ages)}<br>ISTE: ${escapeHtml(lvl.isteAgeBand)}</small>
  </th>
  <td>${escapeHtml(d.screenTimeRhythm)}${renderSourceLinksHtml(d.sources.screenTimeRhythm, cat)}</td>
  <td>${escapeHtml(d.deviceModel)} ${escapeHtml(d.takeHome)}${renderSourceLinksHtml(d.sources.deviceModel, cat)}</td>
  <td>${escapeHtml(d.screenTimeHome)}${renderSourceLinksHtml(d.sources.screenTimeHome, cat)}</td>
  <td>${escapeHtml(d.accountsAndFiltering)}${renderSourceLinksHtml(d.sources.accountsAndFiltering, cat)}</td>
  <td>${escapeHtml(d.digitalCitizenship)}${renderSourceLinksHtml(d.sources.digitalCitizenship, cat)}</td>
  <td>${escapeHtml(d.aiUse)}${renderSourceLinksHtml(d.sources.aiUse, cat)}</td>
  <td>${escapeHtml(d.supervision)} ${escapeHtml(d.supervisionWellness)}${renderSourceLinksHtml(d.sources.supervisionWellness, cat)}</td>
</tr>`;
    })
    .join("\n");

  const pd = crosswalk.personalDeviceRule;
  const pdRow = `<tr style="background:#FFF1F2">
  <th scope="row" style="border-left:5px solid #BE123C;background:#FFE4E6">
    <strong style="color:#9F1239">All Grade Bands (Constant Rule)</strong><br>
    <small>Personal Devices</small>
  </th>
  <td colspan="7"><strong>${escapeHtml(pd.summary)}</strong> ${escapeHtml(pd.kansasDetail)}${renderSourceLinksHtml(pd.sources, cat)}</td>
</tr>`;

  return `<div class="table-wrap table-wrap--wide" role="region" aria-label="Grade-band technology crosswalk table" tabindex="0">
<table>
<thead>
<tr>
  <th scope="col">Grade Band</th>
  <th scope="col">School-Day Rhythm (Not Minutes)</th>
  <th scope="col">Device Model &amp; Take-Home</th>
  <th scope="col">Home Screen Guidance (Families)</th>
  <th scope="col">Accounts &amp; Filtering</th>
  <th scope="col">Digital Citizenship (4 Pillars)</th>
  <th scope="col">AI Use Ladder</th>
  <th scope="col">Supervision &amp; Wellness</th>
</tr>
</thead>
<tbody>
${rows}
${pdRow}
</tbody>
</table>
</div>`;
}

function renderStaffTables(levels, crosswalk) {
  return levels
    .map((lvl) => {
      const st = crosswalk.levels[lvl.id].staffTable;
      const screensDownRow = st.screensDown
        ? `<tr><th scope="row">Screens Down</th><td>${escapeHtml(st.screensDown)}</td></tr>\n`
        : "";
      return `<section class="staff-level-block" id="staff-${escapeAttr(lvl.id)}" style="--lvl-color:${lvl.color};--lvl-bg:${lvl.bg};--lvl-border:${lvl.border}">
<h3>${escapeHtml(lvl.name)}: ${escapeHtml(lvl.subtitle)} (${escapeHtml(lvl.ages)})</h3>
<div class="table-wrap" role="region" aria-label="${escapeAttr(lvl.name)} staff guidelines table" tabindex="0">
<table>
<thead>
<tr><th scope="col" style="width:24%">Guideline</th><th scope="col">What This Looks Like</th></tr>
</thead>
<tbody>
<tr><th scope="row">Daily Use</th><td>${escapeHtml(st.dailyUse)}</td></tr>
<tr><th scope="row">Acceptable Uses</th><td>${escapeHtml(st.acceptableUses)}</td></tr>
<tr><th scope="row">${escapeHtml(st.teacherRoleLabel)}</th><td>${escapeHtml(st.teacherRole)}</td></tr>
${screensDownRow}<tr><th scope="row">Digital Citizenship</th><td>${escapeHtml(st.digitalCitizenship)}</td></tr>
<tr><th scope="row">Key Principle</th><td><strong>${escapeHtml(st.keyPrinciple)}</strong></td></tr>
</tbody>
</table>
</div>
</section>`;
    })
    .join("\n");
}

function renderExamplesTable(levels, crosswalk) {
  const rows = levels
    .map((lvl) => {
      const ex = crosswalk.levels[lvl.id].highQualityExample;
      return `<tr>
  <th scope="row" style="border-left:4px solid ${lvl.color};background:${lvl.bg}"><strong style="color:${lvl.color}">${escapeHtml(lvl.name)}</strong></th>
  <td>${escapeHtml(ex.example)}</td>
  <td>${escapeHtml(ex.whyItWorks)}</td>
</tr>`;
    })
    .join("\n");

  return `<div class="table-wrap" role="region" aria-label="High-quality classroom examples by grade band" tabindex="0">
<table>
<thead>
<tr><th scope="col">Grade Band</th><th scope="col">High-Quality Example</th><th scope="col">Why It Works</th></tr>
</thead>
<tbody>
${rows}
</tbody>
</table>
</div>`;
}

function renderAccountsTable(levels, crosswalk) {
  const cat = crosswalk.sourceCatalog;
  const rows = levels
    .map((lvl) => {
      const d = crosswalk.levels[lvl.id];
      return `<tr>
  <th scope="row" style="border-left:4px solid ${lvl.color};background:${lvl.bg}"><strong style="color:${lvl.color}">${escapeHtml(lvl.name)}</strong><br><small>${escapeHtml(lvl.ages)}</small></th>
  <td>${escapeHtml(d.accountsAndFiltering)}${renderSourceLinksHtml(d.sources.accountsAndFiltering, cat)}</td>
</tr>`;
    })
    .join("\n");

  return `<div class="table-wrap" role="region" aria-label="Account and content-filtering ladder by grade band" tabindex="0">
<table>
<thead>
<tr><th scope="col" style="width:22%">Grade Band</th><th scope="col">Account Access, Communication, and Filtering Tier (Kit Default, Set Locally)</th></tr>
</thead>
<tbody>
${rows}
</tbody>
</table>
</div>`;
}

function renderDigCitTable(crosswalk) {
  const rows = crosswalk.digitalCitizenshipTable
    .map(
      (r) => `<tr>
  <th scope="row">${escapeHtml(r.band)}</th>
  <td>${escapeHtml(r.focusAreas)}</td>
  <td>${escapeHtml(r.classroomIdeas)}<span class="cell-sources">Common Sense mapping: ${escapeHtml(r.commonSenseMapping)}</span></td>
</tr>`
    )
    .join("\n");

  return `<div class="table-wrap" role="region" aria-label="Digital citizenship focus areas and classroom integration" tabindex="0">
<table>
<thead>
<tr><th scope="col" style="width:18%">Grade Band</th><th scope="col" style="width:36%">Key Focus Areas (4 Pillars)</th><th scope="col">Classroom Integration Ideas</th></tr>
</thead>
<tbody>
${rows}
</tbody>
</table>
</div>`;
}

function renderSkillsGrid(levels, crosswalk) {
  const headerCols = levels
    .map((lvl) => `<th scope="col" style="text-align:center;color:${lvl.color}">${escapeHtml(lvl.shortName)}</th>`)
    .join("");

  const bodyRows = [];
  for (const grp of crosswalk.skillsGrid) {
    bodyRows.push(
      `<tr class="skill-group-row" style="--grp-color:${grp.color}"><td colspan="${3 + levels.length}">${escapeHtml(grp.group)}</td></tr>`
    );
    for (const row of grp.rows) {
      const lvlCells = levels
        .map((lvl) => {
          const code = row[lvl.id] || "";
          if (!code) return '<td style="text-align:center;color:#94A3B8">-</td>';
          const title = code === "I" ? "Introduce" : code === "D" ? "Develop" : "Mastery / Apply";
          return `<td style="text-align:center"><span class="skill-pill skill-pill--${code}" title="${title}">${code}</span></td>`;
        })
        .join("");
      bodyRows.push(`<tr>
  <td>${escapeHtml(row.skill)}</td>
  <td><small>${escapeHtml(row.iste)}</small></td>
  <td><small>${escapeHtml(row.cs)}</small></td>
  ${lvlCells}
</tr>`);
    }
  }

  return `<div class="table-wrap table-wrap--wide" role="region" aria-label="K-12 digital citizenship and technology skills grid" tabindex="0">
<table>
<thead>
<tr>
  <th scope="col">Skill / Competency</th>
  <th scope="col">ISTE Students</th>
  <th scope="col">Common Sense Topic</th>
  ${headerCols}
</tr>
</thead>
<tbody>
${bodyRows.join("\n")}
</tbody>
</table>
</div>`;
}

function renderScopeByLevel(levels, crosswalk) {
  return levels
    .map((lvl) => {
      const sc = crosswalk.levels[lvl.id].scope;
      const goals = sc.learningGoals.map((g) => `<li>${escapeHtml(g)}</li>`).join("\n");
      return `<section class="student-level-section" style="--lvl-color:${lvl.color};--lvl-bg:${lvl.bg};--lvl-border:${lvl.border}">
<h3>${escapeHtml(lvl.name)}: ${escapeHtml(lvl.subtitle)} (${escapeHtml(lvl.ages)})</h3>
<p><strong>ISTE Alignment:</strong> ${escapeHtml(sc.isteFocus)}</p>
<p><strong>Common Sense Digital Literacy &amp; Well-Being Topics:</strong> ${escapeHtml(sc.commonSenseTopics)}</p>
<ul>
${goals}
</ul>
</section>`;
    })
    .join("\n");
}

function renderStudentSections(levels, crosswalk, currentHtmlPath) {
  return levels
    .map((lvl) => {
      const d = crosswalk.levels[lvl.id];
      const qrHref = relHref(currentHtmlPath, `docs/quick-reference-${lvl.id}.html`);
      const fgHref = relHref(currentHtmlPath, `docs/family-guide-${lvl.id}.html`);
      const habits = d.studentHabits.map((h) => `<li>${escapeHtml(h)}</li>`).join("\n");
      return `<section class="student-level-section" id="${escapeAttr(lvl.id)}" style="--lvl-color:${lvl.color};--lvl-bg:${lvl.bg};--lvl-border:${lvl.border}">
<h3>${escapeHtml(lvl.name)}: ${escapeHtml(lvl.subtitle)} (${escapeHtml(lvl.ages)})</h3>
<p>${escapeHtml(d.studentSummary)}</p>
<p><strong>Daily habits for ${escapeHtml(lvl.name)}:</strong></p>
<ul>
${habits}
</ul>
<p><strong>AI expectation:</strong> ${escapeHtml(d.quickRef.aiRule)}</p>
<p><strong>Need help?</strong> ${escapeHtml(d.studentHelp)}</p>
<p><a href="${escapeAttr(qrHref)}"><strong>Open ${escapeHtml(lvl.name)} Quick-Reference Card</strong></a> | <a href="${escapeAttr(fgHref)}"><strong>Open ${escapeHtml(lvl.name)} Family One-Pager</strong></a></p>
</section>`;
    })
    .join("\n");
}

function renderAiCardsWeb(crosswalk, currentHtmlPath) {
  const cards = crosswalk.studentAiCards
    .map((c) => {
      const htmlHref = relHref(currentHtmlPath, `printables/${c.slug}.html`);
      const pdfHref = relHref(currentHtmlPath, `printables/${c.slug}.pdf`);
      return `<section class="student-level-section" style="--lvl-color:${c.color};--lvl-bg:${c.bg};--lvl-border:${c.border}">
<h3>${escapeHtml(c.title)}</h3>
<ul>
  <li><strong>Why:</strong> ${escapeHtml(c.why)}</li>
  <li><strong>Tool and ask rule:</strong> ${escapeHtml(c.askOrTool)}</li>
  <li><strong>Check and consequence:</strong> ${escapeHtml(c.checkOrConsequence)}</li>
  <li><strong>What stays mine:</strong> ${escapeHtml(c.whatStaysMine)}</li>
</ul>
<p><a href="${escapeAttr(htmlHref)}"><strong>Open Printable Card (HTML)</strong></a> | <a href="${escapeAttr(pdfHref)}"><strong>Download PDF</strong></a></p>
</section>`;
    })
    .join("\n");

  const st = crosswalk.aiStatementCard;
  const stHtmlHref = relHref(currentHtmlPath, `printables/${st.slug}.html`);
  const stPdfHref = relHref(currentHtmlPath, `printables/${st.slug}.pdf`);
  const prompts = st.prompts
    .map((p) => `<li><strong>${escapeHtml(p.label)}:</strong> ${escapeHtml(p.guide)}</li>`)
    .join("\n");

  const stCard = `<section class="student-level-section" style="--lvl-color:#0F766E;--lvl-bg:#F0FDFA;--lvl-border:#99F6E4">
<h3>${escapeHtml(st.title)}</h3>
<p>${escapeHtml(st.subtitle)}</p>
<ul>
${prompts}
</ul>
<p><em>${escapeHtml(st.exampleStatement)}</em></p>
<p><a href="${escapeAttr(stHtmlHref)}"><strong>Open Printable Statement Card (HTML)</strong></a> | <a href="${escapeAttr(stPdfHref)}"><strong>Download PDF</strong></a></p>
</section>`;

  return `${cards}\n${stCard}`;
}

function renderAiLevels(crosswalk) {
  const boxes = crosswalk.aiUseLevels
    .map(
      (a) => `<div class="ai-level-box" style="--lvl-color:${a.color};--lvl-bg:${a.bg};--lvl-border:${a.border}">
  <strong>Level ${escapeHtml(a.level)}: ${escapeHtml(a.title)}</strong>
  <p>${escapeHtml(a.summary)}</p>
</div>`
    )
    .join("\n");
  return `<div class="ai-levels-grid">\n${boxes}\n</div>`;
}

function renderQualityTest(crosswalk) {
  const items = crosswalk.qualityTest.map((q) => `<li>${escapeHtml(q)}</li>`).join("\n");
  return `<ol>\n${items}\n</ol>`;
}

function renderUseFrame(crosswalk) {
  const cols = crosswalk.useFrame
    .map(
      (u) => `<div class="use-frame-card use-frame-card--${u.tone}">
  <h3>${escapeHtml(u.category)}</h3>
  <p>${escapeHtml(u.description)}</p>
</div>`
    )
    .join("\n");
  return `<div class="use-frame-grid">\n${cols}\n</div>`;
}

function expandMarkers(mdText, levels, crosswalk, outHtmlPath) {
  return mdText
    .replace(/<!--\s*levels:legend\s*-->/g, () => renderLevelsLegend(levels, outHtmlPath))
    .replace(/<!--\s*levels:cards\s*-->/g, () => renderLevelsCards(levels, outHtmlPath))
    .replace(/<!--\s*levels:family-links\s*-->/g, () => renderFamilyLinks(levels, outHtmlPath))
    .replace(/<!--\s*levels:table\s*-->/g, () => renderCrosswalkTable(levels, crosswalk, outHtmlPath))
    .replace(/<!--\s*levels:staff-tables\s*-->/g, () => renderStaffTables(levels, crosswalk))
    .replace(/<!--\s*levels:examples-table\s*-->/g, () => renderExamplesTable(levels, crosswalk))
    .replace(/<!--\s*levels:accounts-table\s*-->/g, () => renderAccountsTable(levels, crosswalk))
    .replace(/<!--\s*levels:digcit-table\s*-->/g, () => renderDigCitTable(crosswalk))
    .replace(/<!--\s*levels:skills-grid\s*-->/g, () => renderSkillsGrid(levels, crosswalk))
    .replace(/<!--\s*levels:scope\s*-->/g, () => renderScopeByLevel(levels, crosswalk))
    .replace(/<!--\s*levels:student-sections\s*-->/g, () => renderStudentSections(levels, crosswalk, outHtmlPath))
    .replace(/<!--\s*levels:ai-cards\s*-->/g, () => renderAiCardsWeb(crosswalk, outHtmlPath))
    .replace(/<!--\s*levels:ai-levels\s*-->/g, () => renderAiLevels(crosswalk))
    .replace(/<!--\s*levels:quality-test\s*-->/g, () => renderQualityTest(crosswalk))
    .replace(/<!--\s*levels:use-frame\s*-->/g, () => renderUseFrame(crosswalk));
}

/* ============================================================================
 * PRINT-READY HTML CARD GENERATORS (printables/*.html)
 * ========================================================================== */

const PRINTABLE_BASE_CSS = `
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    @page { size: letter portrait; margin: 0.35in; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      font-size: 10.5pt;
      line-height: 1.28;
      color: #0F172A;
      background: #E2E8F0;
    }
    @media screen {
      body { min-height: 100vh; display: flex; justify-content: center; align-items: flex-start; padding: 20px 14px; }
      .page { width: 8.5in; min-height: 11in; background: #FFFFFF; padding: 0.35in; display: flex; flex-direction: column; box-shadow: 0 12px 32px rgba(15, 23, 42, 0.16); border-radius: 6px; }
    }
    @media print {
      html, body { background: #FFFFFF !important; margin: 0; padding: 0; }
      .page { width: 100%; min-height: 10.15in; padding: 0; display: flex; flex-direction: column; box-shadow: none; border-radius: 0; }
      h1, h2, h3, h4, .panel-head { break-after: avoid; page-break-after: avoid; }
      .card-header, .panel, .strip, .ai-prompt-card, .box-q, .mini-box, .print-tip, .card-footer, .grid-2, .grid-3, .grid-4, .grid-5, .meta-row, .level-checks, table, tr, td, th { break-inside: avoid; page-break-inside: avoid; }
      table { width: 100%; border-collapse: collapse; font-size: 9.5pt; }
      thead { display: table-header-group; }
    }
    .card-header {
      background: var(--accent, #0F766E);
      color: #FFFFFF;
      border-radius: 10px 10px 0 0;
      padding: 12px 16px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }
    .badge {
      display: inline-block;
      background: #FFFFFF;
      color: var(--accent, #0F766E);
      font-size: 8.2pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      padding: 2px 8px;
      border-radius: 999px;
      margin-bottom: 4px;
    }
    h1 { font-size: 18pt; font-weight: 800; line-height: 1.12; color: #FFFFFF; }
    .meta { font-size: 8.5pt; color: rgba(255,255,255,0.9); margin-top: 3px; }
    .tagline-box {
      background: rgba(15, 23, 42, 0.22);
      border: 1.5px solid rgba(255,255,255,0.35);
      border-radius: 8px;
      padding: 7px 10px;
      width: 2.5in;
      flex-shrink: 0;
      font-size: 9pt;
      line-height: 1.25;
      color: #FFFFFF;
    }
    .stripe { height: 5px; background: var(--accent-border, #99F6E4); margin-bottom: 11px; border-radius: 0 0 4px 4px; }
    main { flex: 1; display: flex; flex-direction: column; gap: 10px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .panel {
      border: 1.5px solid #CBD5E1;
      border-top: 4px solid var(--panel-accent, var(--accent, #0F766E));
      border-radius: 8px;
      padding: 10px 12px;
      background: #FFFFFF;
    }
    .panel--tint { background: var(--accent-bg, #F0FDFA); border-color: var(--accent-border, #99F6E4); }
    .panel--rose { background: #FFF1F2; border-color: #FECDD3; --panel-accent: #BE123C; }
    .panel--green { background: #F0FDF4; border-color: #BBF7D0; --panel-accent: #166534; }
    .panel--amber { background: #FFFBEB; border-color: #FDE68A; --panel-accent: #B45309; }
    .panel-head {
      display: flex;
      align-items: center;
      gap: 7px;
      font-size: 10.5pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      color: var(--panel-accent, var(--accent, #0F766E));
      margin-bottom: 6px;
    }
    .panel-head svg { width: 18px; height: 18px; flex-shrink: 0; }
    ul.list, ol.list { padding-left: 16px; display: flex; flex-direction: column; gap: 5px; font-size: 10.2pt; }
    .big-quote {
      font-size: 12pt;
      font-weight: 700;
      color: #0F172A;
      line-height: 1.3;
    }
    .strip {
      border-radius: 8px;
      padding: 9px 12px;
      border: 1.5px solid #CBD5E1;
      background: #F8FAFC;
      font-size: 9.8pt;
      line-height: 1.28;
    }
    .strip strong { color: #0F172A; }
    .pillars-bar {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
    }
    .pillar-chip {
      border-radius: 6px;
      padding: 6px 8px;
      text-align: center;
      font-size: 9pt;
      font-weight: 800;
      color: #FFFFFF;
    }
    .card-footer {
      margin-top: auto;
      padding-top: 8px;
      border-top: 1.5px solid #CBD5E1;
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10px;
      font-size: 8.2pt;
      color: #475569;
    }
    .card-footer a { color: #0F766E; font-weight: 700; }
`;

function generatePrintables(levels, crosswalk) {
  const dir = path.join(ROOT, "printables");
  fs.mkdirSync(dir, { recursive: true });
  const generated = [];

  const ICON_SCHOOL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10l9-6 9 6"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/></svg>';
  const ICON_HOME = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10"/></svg>';
  const ICON_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/></svg>';
  const ICON_SPARK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/></svg>';
  const ICON_ALERT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
  const ICON_CHAT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
  const ICON_SHIELD = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l7 4v6c0 5-3.2 8.4-7 10-3.8-1.6-7-5-7-10V6l7-4z"/></svg>';

  // 1. Per-level Quick Reference Card + Per-level Family One-Pager
  for (const lvl of levels) {
    const d = crosswalk.levels[lvl.id];

    // Quick Reference Card
    const qrFile = `printables/quick-reference-${lvl.id}.html`;
    const qrHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Quick Reference: ${escapeHtml(lvl.name)} | ${KIT_NAME}</title>
  <style>
    :root { --accent: ${lvl.color}; --accent-bg: ${lvl.bg}; --accent-border: ${lvl.border}; }
${PRINTABLE_BASE_CSS}
  </style>
</head>
<body>
  <div class="page">
    <header class="card-header">
      <div>
        <span class="badge">Quick Reference Card | ${escapeHtml(lvl.grades)}</span>
        <h1>${escapeHtml(lvl.name)}: ${escapeHtml(lvl.subtitle)}</h1>
        <div class="meta">{{DISTRICT_SHORT_NAME}} | ${escapeHtml(lvl.ages)} | ISTE: ${escapeHtml(lvl.isteAgeBand)} | {{SCHOOL_YEAR}}</div>
      </div>
      <div class="tagline-box"><strong>Core Focus:</strong><br>${escapeHtml(d.quickRef.tagline)}</div>
    </header>
    <div class="stripe" aria-hidden="true"></div>

    <main>
      <div class="grid-2">
        <section class="panel">
          <h2 class="panel-head">${ICON_SCHOOL}<span>At School (Rhythms, Not Minutes)</span></h2>
          <ul class="list">
            ${d.quickRef.atSchool.map((x) => `<li>${escapeHtml(x)}</li>`).join("\n            ")}
          </ul>
        </section>

        <section class="panel panel--tint">
          <h2 class="panel-head">${ICON_HOME}<span>At Home (Family Partnership)</span></h2>
          <ul class="list">
            ${d.quickRef.atHome.map((x) => `<li>${escapeHtml(x)}</li>`).join("\n            ")}
          </ul>
        </section>
      </div>

      <section class="panel">
        <h2 class="panel-head">${ICON_CHECK}<span>Ask Yourself First (Daily Check)</span></h2>
        <ol class="list">
          ${d.quickRef.askFirst.map((x) => `<li><strong>${escapeHtml(x)}</strong></li>`).join("\n          ")}
        </ol>
      </section>

      <div class="grid-2">
        <section class="panel" style="--panel-accent:#6D28D9;background:#F5F3FF;border-color:#DDD6FE">
          <h2 class="panel-head">${ICON_SPARK}<span>AI Expectation (${escapeHtml(lvl.shortName)})</span></h2>
          <p style="font-size:10.2pt">${escapeHtml(d.quickRef.aiRule)}</p>
        </section>

        <section class="panel panel--rose">
          <h2 class="panel-head">${ICON_ALERT}<span>Personal Devices (All Grades)</span></h2>
          <p style="font-size:9.8pt">Phones, smartwatches, and wireless earbuds stay <strong>off and stored bell to bell</strong> (Kansas HB 2299). Narrow IEP/504/physician exceptions only. Reach families via a school phone.</p>
        </section>
      </div>

      <section class="strip">
        <div style="font-weight:800;text-transform:uppercase;font-size:9pt;color:#334155;margin-bottom:6px;letter-spacing:0.03em">Four Digital Citizenship Pillars at Every Grade</div>
        <div class="pillars-bar" style="margin-bottom:6px">
          <div class="pillar-chip" style="background:#0E7490">Be Safe</div>
          <div class="pillar-chip" style="background:#1D4ED8">Be Responsible</div>
          <div class="pillar-chip" style="background:#C2410C">Be Kind</div>
          <div class="pillar-chip" style="background:#166534">Be Balanced</div>
        </div>
        <p style="font-size:9.5pt;color:#334155">${escapeHtml(d.quickRef.pillarsNote)}</p>
        <p style="font-size:9pt;color:#475569;margin-top:4px"><strong>Access Exception:</strong> Assistive technology and curriculum platforms on an IEP, Section 504, English learner, assessment, or medical plan are educational access, not discretionary screen time.</p>
      </section>
    </main>

    <footer class="card-footer">
      <div>Adapted from ${KIT_NAME}, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</div>
      <div>Support: {{TECH_SUPPORT_URL}} | Questions: {{CONTACT_EMAIL}} | Report: {{REPORTING_CHANNEL}}</div>
    </footer>
  </div>
</body>
</html>`;
    fs.writeFileSync(path.join(ROOT, qrFile), qrHtml, "utf8");
    generated.push(qrFile);

    // Family One-Pager Printable
    const fp = d.familyOnePager;
    const fgFile = `printables/family-guide-${lvl.id}.html`;
    const fgHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Family One-Pager: ${escapeHtml(lvl.name)} | ${KIT_NAME}</title>
  <style>
    :root { --accent: ${lvl.color}; --accent-bg: ${lvl.bg}; --accent-border: ${lvl.border}; }
${PRINTABLE_BASE_CSS}
  </style>
</head>
<body>
  <div class="page">
    <header class="card-header">
      <div>
        <span class="badge">Family One-Pager | ${escapeHtml(lvl.grades)}</span>
        <h1>Technology in ${escapeHtml(lvl.name)}</h1>
        <div class="meta">{{DISTRICT_SHORT_NAME}} | ${escapeHtml(lvl.subtitle)} | ${escapeHtml(lvl.ages)} | {{SCHOOL_YEAR}}</div>
      </div>
      <div class="tagline-box"><strong>Purpose before minutes.</strong><br>Healthy habits, active learning, and strong human connection.</div>
    </header>
    <div class="stripe" aria-hidden="true"></div>

    <main>
      <section class="panel panel--tint">
        <h2 class="panel-head">${ICON_SCHOOL}<span>The Device in One Sentence</span></h2>
        <p class="big-quote">${escapeHtml(fp.deviceInOneSentence)}</p>
      </section>

      <div class="grid-2">
        <section class="panel panel--green">
          <h2 class="panel-head">${ICON_CHECK}<span>What Families Should See</span></h2>
          <ul class="list">
            ${fp.whatYouShouldSee.map((x) => `<li>${escapeHtml(x)}</li>`).join("\n            ")}
          </ul>
        </section>

        <section class="panel panel--rose">
          <h2 class="panel-head">${ICON_ALERT}<span>What Families Should Not See</span></h2>
          <ul class="list">
            ${fp.whatYouShouldNotSee.map((x) => `<li>${escapeHtml(x)}</li>`).join("\n            ")}
          </ul>
        </section>
      </div>

      <section class="panel panel--amber">
        <h2 class="panel-head">${ICON_CHAT}<span>One Question to Ask Your Child Tonight</span></h2>
        <p class="big-quote">"${escapeHtml(fp.questionToAsk)}"</p>
      </section>

      <section class="panel">
        <h2 class="panel-head">${ICON_HOME}<span>What to Talk About at Home</span></h2>
        <ul class="list">
          ${fp.talkAboutAtHome.map((x) => `<li>${escapeHtml(x)}</li>`).join("\n          ")}
        </ul>
      </section>

      <section class="strip" style="background:${lvl.bg};border-color:${lvl.border}">
        <p style="font-size:10.5pt;font-weight:700;color:${lvl.color}">${escapeHtml(fp.partnershipLine)}</p>
        <p style="font-size:9pt;color:#334155;margin-top:5px"><strong>Family Options:</strong> View parental controls and take-home opt-out info at <strong>{{PARENTAL_CONTROLS_URL}}</strong>. Request a website block or share a concern at <strong>{{REPORTING_CHANNEL}}</strong>. Need device help? Visit <strong>{{TECH_SUPPORT_URL}}</strong>.</p>
      </section>
    </main>

    <footer class="card-footer">
      <div>Adapted from ${KIT_NAME}, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</div>
      <div>Questions: {{CONTACT_EMAIL}} | Policy: {{BOARD_POLICY_NUMBER}}</div>
    </footer>
  </div>
</body>
</html>`;
    fs.writeFileSync(path.join(ROOT, fgFile), fgHtml, "utf8");
    generated.push(fgFile);
  }

  // 2. Staff Quick Reference Card
  const staffFile = "printables/quick-reference-staff.html";
  const staffHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Staff Quick Reference | ${KIT_NAME}</title>
  <style>
    :root { --accent: #0F172A; --accent-bg: #F0FDFA; --accent-border: #0F766E; }
${PRINTABLE_BASE_CSS}
    @page { size: letter portrait; margin: 0.3in; }
    body { font-size: 9pt; line-height: 1.2; }
    @media print { .page { min-height: 10.1in; } }
    .card-header { padding: 9px 14px; }
    h1 { font-size: 16pt; }
    .stripe { margin-bottom: 8px; }
    .panel { padding: 7px 10px; }
    .panel-head { font-size: 9.4pt; margin-bottom: 4px; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
    .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
    .grid-5 { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; }
    .mini-box { border: 1.25px solid #CBD5E1; border-top: 3.5px solid var(--c, #0F766E); border-radius: 6px; padding: 5px 7px; background: var(--bg, #FFFFFF); font-size: 8.3pt; line-height: 1.18; }
    .mini-box strong { display: block; color: var(--c, #0F172A); font-size: 8.6pt; margin-bottom: 2px; }
    .q-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 10px; }
    .q-item { display: flex; gap: 6px; align-items: flex-start; font-size: 8.8pt; }
    .q-num { width: 17px; height: 17px; border-radius: 999px; background: #0F766E; color: #FFFFFF; font-size: 8pt; font-weight: 800; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
  </style>
</head>
<body>
  <div class="page">
    <header class="card-header">
      <div>
        <span class="badge" style="color:#0F766E">Staff Quick Reference | All Grades K-12</span>
        <h1>Classroom Technology Guidelines</h1>
        <div class="meta">{{DISTRICT_SHORT_NAME}} | {{SCHOOL_YEAR}} | Effective: {{EFFECTIVE_DATE}}</div>
      </div>
      <div class="tagline-box"><strong>Purpose before minutes.</strong><br>Rhythms and proportions, not stopwatch caps. IEP/504 tools are access.</div>
    </header>
    <div class="stripe" style="background:linear-gradient(90deg,#0E7490,#166534,#1D4ED8,#92400E,#6D28D9)" aria-hidden="true"></div>

    <main style="gap:8px">
      <section class="panel" style="--panel-accent:#0F766E">
        <h2 class="panel-head">${ICON_CHECK}<span>Five-Question Quality Test (Before Every Tech Lesson)</span></h2>
        <div class="q-grid">
          ${crosswalk.qualityTest.map((q, i) => `<div class="q-item"><span class="q-num">${i + 1}</span><span>${escapeHtml(q)}</span></div>`).join("\n          ")}
        </div>
      </section>

      <section class="grid-3">
        ${crosswalk.useFrame
          .map((u) => {
            const c = u.tone === "green" ? "#166534" : u.tone === "amber" ? "#B45309" : "#BE123C";
            const bg = u.tone === "green" ? "#F0FDF4" : u.tone === "amber" ? "#FFFBEB" : "#FFF1F2";
            return `<div class="mini-box" style="--c:${c};--bg:${bg}"><strong>${escapeHtml(u.category)}</strong>${escapeHtml(u.description)}</div>`;
          })
          .join("\n        ")}
      </section>

      <section class="panel" style="--panel-accent:#1D4ED8;padding:8px 10px">
        <h2 class="panel-head" style="margin-bottom:5px">${ICON_SCHOOL}<span>Five Grade-Band Rhythms at a Glance (Kit Default, Set Locally)</span></h2>
        <div class="grid-5">
          ${levels
            .map(
              (lvl) => `<div class="mini-box" style="--c:${lvl.color};--bg:${lvl.bg}"><strong>${escapeHtml(lvl.name)}</strong>${escapeHtml(lvl.subtitle)}. ${escapeHtml(crosswalk.levels[lvl.id].quickRef.aiRule.split(".")[0])}.</div>`
            )
            .join("\n          ")}
        </div>
      </section>

      <section class="panel" style="--panel-accent:#6D28D9;padding:8px 10px">
        <h2 class="panel-head" style="margin-bottom:5px">${ICON_SPARK}<span>High School Assignment AI Use Levels (Label Every Assignment)</span></h2>
        <div class="grid-4">
          ${crosswalk.aiUseLevels
            .map(
              (a) => `<div class="mini-box" style="--c:${a.color};--bg:${a.bg}"><strong>Level ${escapeHtml(a.level)}: ${escapeHtml(a.title)}</strong>${escapeHtml(a.summary)}</div>`
            )
            .join("\n          ")}
        </div>
      </section>

      <div class="grid-2" style="gap:8px">
        <section class="panel" style="--panel-accent:#0E7490;padding:8px 10px">
          <h2 class="panel-head" style="margin-bottom:4px">${ICON_SHIELD}<span>Daily Non-Negotiables</span></h2>
          <ul class="list" style="font-size:9.1pt;gap:3px">
            <li><strong>Personal devices (all grades):</strong> Off and stored bell to bell (KS HB 2299 Sec. 2). Narrow IEP/504/physician exceptions only.</li>
            <li><strong>Communication:</strong> No private staff-student social media DMs or required social media (KS HB 2299 Sec. 3).</li>
            <li><strong>Privacy &amp; tools:</strong> Check <strong>{{APPROVED_TOOLS_URL}}</strong>. Zero student PII in unapproved AI tools.</li>
            <li><strong>Screens down (6-12):</strong> Lids down during direct instruction, discussions, and offline work.</li>
          </ul>
        </section>

        <section class="panel panel--rose" style="padding:8px 10px">
          <h2 class="panel-head" style="margin-bottom:4px">${ICON_ALERT}<span>If Something Goes Wrong</span></h2>
          <ul class="list" style="font-size:9.1pt;gap:3px">
            <li><strong>Accidental PII exposure:</strong> Stop immediately and email <strong>{{PRIVACY_CONTACT_EMAIL}}</strong>.</li>
            <li><strong>Suspected AI misuse:</strong> Check draft history and talk with the student first. Never rely on standalone AI detector scores.</li>
            <li><strong>New tool or block request:</strong> Submit to <strong>{{PRIVACY_CONTACT_EMAIL}}</strong> or <strong>{{REPORTING_CHANNEL}}</strong>.</li>
          </ul>
        </section>
      </div>
    </main>

    <footer class="card-footer">
      <div>Adapted from ${KIT_NAME}, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</div>
      <div>Support: {{CONTACT_EMAIL}} | Privacy: {{PRIVACY_CONTACT_EMAIL}} | Policy: {{BOARD_POLICY_NUMBER}}</div>
    </footer>
  </div>
</body>
</html>`;
  fs.writeFileSync(path.join(ROOT, staffFile), staffHtml, "utf8");
  generated.push(staffFile);

  // 3. Four Student AI Cards (Poster or Half-Size Desk Card)
  for (const card of crosswalk.studentAiCards) {
    const file = `printables/${card.slug}.html`;
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(card.title)} | ${KIT_NAME}</title>
  <style>
    :root { --accent: ${card.color}; --accent-bg: ${card.bg}; --accent-border: ${card.border}; }
${PRINTABLE_BASE_CSS}
    body { font-size: 12pt; line-height: 1.38; }
    h1 { font-size: 21pt; }
    .ai-prompt-card {
      border: 2px solid var(--accent-border);
      border-left: 8px solid var(--accent);
      border-radius: 10px;
      padding: 15px 18px;
      background: #FFFFFF;
    }
    .ai-prompt-label {
      font-size: 10pt;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--accent);
      margin-bottom: 5px;
    }
    .ai-prompt-text {
      font-size: 13pt;
      font-weight: 600;
      color: #0F172A;
      line-height: 1.35;
    }
    .print-tip {
      background: var(--accent-bg);
      border: 1.5px dashed var(--accent);
      border-radius: 8px;
      padding: 10px 14px;
      font-size: 9.8pt;
      color: #334155;
    }
  </style>
</head>
<body>
  <div class="page">
    <header class="card-header">
      <div>
        <span class="badge">${escapeHtml(card.badge)}</span>
        <h1>${escapeHtml(card.title)}</h1>
        <div class="meta">{{DISTRICT_SHORT_NAME}} | ${escapeHtml(card.grades)} | {{SCHOOL_YEAR}}</div>
      </div>
      <div class="tagline-box"><strong>Classroom Poster / Desk Card</strong><br>Print full-page for walls or 2-up (half size) for desks.</div>
    </header>
    <div class="stripe" aria-hidden="true"></div>

    <main style="gap:14px">
      <div class="ai-prompt-card">
        <div class="ai-prompt-label">1. Why This Matters</div>
        <div class="ai-prompt-text">${escapeHtml(card.why)}</div>
      </div>

      <div class="ai-prompt-card" style="background:var(--accent-bg)">
        <div class="ai-prompt-label">2. Ask or Tool Rule</div>
        <div class="ai-prompt-text">${escapeHtml(card.askOrTool)}</div>
      </div>

      <div class="ai-prompt-card">
        <div class="ai-prompt-label">3. Check and Accountability</div>
        <div class="ai-prompt-text">${escapeHtml(card.checkOrConsequence)}</div>
      </div>

      <div class="ai-prompt-card" style="border-left-color:#166534;background:#F0FDF4;border-color:#BBF7D0">
        <div class="ai-prompt-label" style="color:#166534">4. What Stays Mine</div>
        <div class="ai-prompt-text">${escapeHtml(card.whatStaysMine)}</div>
      </div>

      <div class="print-tip">
        <strong>Healthy AI Boundaries (APA 2025):</strong> AI is software, never a human friend or health advisor. Protect your personal data and never create or share non-consensual images or voices of classmates. Approved tools list: <strong>{{APPROVED_TOOLS_URL}}</strong>.
      </div>
    </main>

    <footer class="card-footer">
      <div>Adapted from ${KIT_NAME}, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</div>
      <div>Questions: {{CONTACT_EMAIL}} | Report concerns: {{REPORTING_CHANNEL}}</div>
    </footer>
  </div>
</body>
</html>`;
    fs.writeFileSync(path.join(ROOT, file), html, "utf8");
    generated.push(file);
  }

  // 4. Student AI-Use Statement Card
  const st = crosswalk.aiStatementCard;
  const stFile = `printables/${st.slug}.html`;
  const stHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(st.title)} | ${KIT_NAME}</title>
  <style>
    :root { --accent: #0F766E; --accent-bg: #F0FDFA; --accent-border: #99F6E4; }
${PRINTABLE_BASE_CSS}
    .meta-row { display: grid; grid-template-columns: 1.5fr 1fr 1fr; gap: 10px; margin-bottom: 4px; }
    .meta-field { border: 1.5px solid #CBD5E1; border-radius: 6px; padding: 7px 10px; font-size: 9.5pt; color: #475569; background: #F8FAFC; }
    .level-checks { display: flex; gap: 14px; flex-wrap: wrap; align-items: center; border: 1.5px solid #99F6E4; background: #F0FDFA; border-radius: 8px; padding: 8px 12px; font-size: 9.8pt; font-weight: 700; color: #0F172A; }
    .box-q { border: 1.5px solid #94A3B8; border-top: 4px solid #0F766E; border-radius: 8px; padding: 10px 12px; background: #FFFFFF; }
    .box-q h2 { font-size: 11pt; color: #0F766E; margin-bottom: 3px; }
    .box-q p { font-size: 9.2pt; color: #475569; margin-bottom: 10px; }
    .write-line { border-bottom: 1.25px solid #CBD5E1; height: 24px; margin-bottom: 4px; }
  </style>
</head>
<body>
  <div class="page">
    <header class="card-header">
      <div>
        <span class="badge">Student Reflection &amp; Disclosure</span>
        <h1>${escapeHtml(st.title)}</h1>
        <div class="meta">{{DISTRICT_SHORT_NAME}} | Attach when AI is permitted on an assignment | {{SCHOOL_YEAR}}</div>
      </div>
      <div class="tagline-box"><strong>Honesty &amp; Ownership</strong><br>State what AI helped with, how you checked it, and what is yours.</div>
    </header>
    <div class="stripe" aria-hidden="true"></div>

    <main style="gap:10px">
      <div class="meta-row">
        <div class="meta-field"><strong>Student Name:</strong></div>
        <div class="meta-field"><strong>Course / Assignment:</strong></div>
        <div class="meta-field"><strong>Date:</strong></div>
      </div>

      <div class="level-checks">
        <span>Assignment AI Level:</span>
        <span>[ ] Level 1: Planning</span>
        <span>[ ] Level 2: Feedback &amp; Revision</span>
        <span>[ ] Level 3: Guided Co-Creation</span>
        <span>Tool Used: _________________</span>
      </div>

      ${st.prompts
        .map(
          (p) => `<section class="box-q">
        <h2>${escapeHtml(p.label)}</h2>
        <p>${escapeHtml(p.guide)}</p>
        <div class="write-line"></div>
        <div class="write-line"></div>
        <div class="write-line"></div>
      </section>`
        )
        .join("\n      ")}

      <section class="strip" style="background:#FFFBEB;border-color:#FDE68A">
        <p style="font-size:9.3pt;color:#334155"><strong>${escapeHtml(st.exampleStatement)}</strong></p>
      </section>
    </main>

    <footer class="card-footer">
      <div>Adapted from ${KIT_NAME}, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</div>
      <div>Approved Tools: {{APPROVED_TOOLS_URL}} | Integrity Policy: {{STUDENT_HANDBOOK_POLICY}}</div>
    </footer>
  </div>
</body>
</html>`;
  fs.writeFileSync(path.join(ROOT, stFile), stHtml, "utf8");
  generated.push(stFile);

  // 5. One-Page Getting Started Checklist (5 steps on 1 US Letter page)
  const checkFile = "printables/getting-started-checklist.html";
  const checkHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Getting Started Checklist | ${KIT_NAME}</title>
  <style>
    :root { --accent: #0F766E; --accent-bg: #F0FDFA; --accent-border: #99F6E4; }
${PRINTABLE_BASE_CSS}
    @page { size: letter portrait; margin: 0.32in; }
    body { font-size: 9.8pt; line-height: 1.26; }
    @media print { .page { min-height: 10.1in; } }
    .card-header { padding: 11px 16px; }
    h1 { font-size: 17.5pt; }
    .stripe { margin-bottom: 9px; }
    .step-card-p {
      border: 1.5px solid #CBD5E1;
      border-left: 6px solid var(--step-accent, #0F766E);
      border-radius: 8px;
      padding: 8px 12px;
      background: #FFFFFF;
      display: grid;
      grid-template-columns: 34px 1fr;
      gap: 10px;
      align-items: start;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .step-num-badge {
      width: 30px;
      height: 30px;
      border-radius: 999px;
      background: var(--step-accent, #0F766E);
      color: #FFFFFF;
      font-size: 11pt;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-top: 2px;
    }
    .step-title {
      font-size: 10.6pt;
      font-weight: 800;
      color: var(--step-accent, #0F766E);
      margin-bottom: 3px;
    }
    .check-items {
      list-style: none;
      padding-left: 0;
      display: flex;
      flex-direction: column;
      gap: 3px;
      font-size: 9.3pt;
      color: #1E293B;
    }
    .check-items li {
      display: flex;
      align-items: flex-start;
      gap: 6px;
    }
    .cbox {
      display: inline-block;
      width: 12px;
      height: 12px;
      border: 1.5px solid #475569;
      border-radius: 2px;
      flex-shrink: 0;
      margin-top: 2px;
      background: #FFFFFF;
    }
    .quick-tip-bar {
      border: 1.5px solid #99F6E4;
      background: #F0FDFA;
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 9pt;
      color: #1E293B;
    }
  </style>
</head>
<body>
  <div class="page">
    <header class="card-header">
      <div>
        <span class="badge">One-Page District Action Guide | No GitHub Needed</span>
        <h1>Getting Started Checklist</h1>
        <div class="meta">${KIT_NAME} | From First Download to District Launch</div>
      </div>
      <div class="tagline-box"><strong>15-Minute First Step:</strong><br>Download one Word file, fill in the [Your ...] blanks, and share with your team.</div>
    </header>
    <div class="stripe" aria-hidden="true"></div>

    <main style="gap:8px">
      <section class="step-card-p" style="--step-accent:#0F766E">
        <div class="step-num-badge">1</div>
        <div>
          <div class="step-title">Pick Your First Document</div>
          <ul class="check-items">
            <li><span class="cbox" aria-hidden="true"></span><span><strong>Default first document:</strong> Start with <strong>Staff Technology Guidelines</strong> (covers all 9 domains, K-12 rhythms, and AI rules).</span></li>
            <li><span class="cbox" aria-hidden="true"></span><span>Or pick by immediate need: Board Policy Template, Family FAQ, Student Guidelines, or K-12 Scope and Sequence.</span></li>
            <li><span class="cbox" aria-hidden="true"></span><span>Scan the <strong>Completed Sample (Oak Ridge Public Schools)</strong> to see how a finished district copy looks.</span></li>
          </ul>
        </div>
      </section>

      <section class="step-card-p" style="--step-accent:#1D4ED8">
        <div class="step-num-badge">2</div>
        <div>
          <div class="step-title">Download and Edit (Microsoft Word or Google Docs)</div>
          <ul class="check-items">
            <li><span class="cbox" aria-hidden="true"></span><span>Download a single <strong>Word (.docx)</strong> file or grab all 13 templates in the <strong>Starter Word Kit (.zip)</strong>.</span></li>
            <li><span class="cbox" aria-hidden="true"></span><span><strong>Using Google Docs?</strong> Upload the .docx file to Google Drive, right-click it, and choose <strong>Open with &gt; Google Docs</strong>.</span></li>
            <li><span class="cbox" aria-hidden="true"></span><span>Replace every highlighted <strong>[Your ...]</strong> blank and confirm items labeled <strong>Kit default (set locally)</strong> for your schools.</span></li>
          </ul>
        </div>
      </section>

      <section class="step-card-p" style="--step-accent:#92400E">
        <div class="step-num-badge">3</div>
        <div>
          <div class="step-title">Check Your State's Reference Page</div>
          <ul class="check-items">
            <li><span class="cbox" aria-hidden="true"></span><span>The editable templates are identical for every state; open your state's alignment page (all 50 states + DC) to add local rules.</span></li>
            <li><span class="cbox" aria-hidden="true"></span><span>Confirm your state's Computer Science standards, K-12 AI guidance, personal device laws, and state submission deadlines.</span></li>
            <li><span class="cbox" aria-hidden="true"></span><span>Keep the <strong>IEP, Section 504, English learner, and medical access exception</strong> intact in every draft.</span></li>
          </ul>
        </div>
      </section>

      <section class="step-card-p" style="--step-accent:#6D28D9">
        <div class="step-num-badge">4</div>
        <div>
          <div class="step-title">Review with Stakeholders and Legal Counsel</div>
          <ul class="check-items">
            <li><span class="cbox" aria-hidden="true"></span><span>Walk drafts past grade-band teachers, library media, counselors, special education/EL leads, families, and secondary students.</span></li>
            <li><span class="cbox" aria-hidden="true"></span><span>Have district legal counsel and your board policy service review the Board Policy Template before first reading.</span></li>
            <li><span class="cbox" aria-hidden="true"></span><span><em>Optional AI drafting assist:</em> Use only a district-approved AI account, never upload student or staff PII, and review every word.</span></li>
          </ul>
        </div>
      </section>

      <section class="step-card-p" style="--step-accent:#166534">
        <div class="step-num-badge">5</div>
        <div>
          <div class="step-title">Publish, Engage Families, and Set Annual Review</div>
          <ul class="check-items">
            <li><span class="cbox" aria-hidden="true"></span><span>Post adopted policy, plan, approved tools list, and translated per-level Family One-Pagers on your district website.</span></li>
            <li><span class="cbox" aria-hidden="true"></span><span>Print classroom Quick-Reference Cards and Student AI Cards; add parent acknowledgment and opt-out steps to device checkout.</span></li>
            <li><span class="cbox" aria-hidden="true"></span><span>Put an annual review date on your district and board calendar to revisit tools, family feedback, and state updates.</span></li>
          </ul>
        </div>
      </section>

      <section class="quick-tip-bar">
        <strong>District Quick Notes:</strong> Target launch date: ___________________ | Lead coordinator: _________________________ | Legal review date: ___________________
      </section>
    </main>

    <footer class="card-footer">
      <div>${KIT_NAME} | Open-source content licensed <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</div>
      <div>Start online: start-here.html | All 50 states + DC: docs/states/index.html</div>
    </footer>
  </div>
</body>
</html>`;
  fs.writeFileSync(path.join(ROOT, checkFile), checkHtml, "utf8");
  generated.push(checkFile);

  return generated;
}

/* ============================================================================
 * NAVIGATION, BREADCRUMBS, AND PAGE RENDERER
 * ========================================================================== */

function listMarkdownFiles() {
  const topLevel = ["start-here.md", "README.md", "CUSTOMIZE.md", "CONTRIBUTING.md", "AGENTS.md", "CHANGELOG.md", "LICENSE-CONTENT.md", "tools/README.md"];
  const found = [];

  for (const name of topLevel) {
    if (!fileExists(name)) {
      throw new Error(`Required Markdown file missing: ${name}`);
    }
    found.push(name);
  }

  function walk(dirRel) {
    const abs = path.join(ROOT, ...dirRel.split("/"));
    const entries = fs.readdirSync(abs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const childRel = `${dirRel}/${entry.name}`;
      if (entry.isDirectory()) {
        walk(childRel);
      } else if (entry.isFile() && entry.name.endsWith(".md")) {
        found.push(childRel);
      }
    }
  }

  walk("docs");
  return found;
}

function buildNavGroups(levels) {
  return [
    {
      title: "Start here",
      tone: "primary",
      items: [
        { label: "Start here in 15 minutes", href: "start-here.html" },
        { label: "Home", href: "index.html" },
        { label: "About this kit", href: "README.html" },
        { label: "Guidelines hub", href: "docs/index.html" },
        { label: "Completed sample (Oak Ridge)", href: "docs/sample-staff-guidelines.html" },
        { label: "Use with AI assistants", href: "docs/using-with-ai-tools.html" },
        { label: "Customize levels & placeholders", href: "CUSTOMIZE.html" }
      ]
    },
    {
      title: "Core guidelines",
      tone: "guidelines",
      items: [
        { label: "Daily use & screen-time crosswalk", href: "docs/screen-time-by-grade-band.html" },
        { label: "Staff guidelines", href: "docs/staff-guidelines.html" },
        { label: "Student guidelines", href: "docs/student-guidelines.html" },
        { label: "Student AI cards", href: "docs/student-ai-cards.html" },
        { label: "K-12 scope and sequence", href: "docs/scope-and-sequence.html" },
        { label: "Staff quick reference", href: "docs/quick-reference-staff.html" }
      ]
    },
    {
      title: "Level quick references",
      tone: "guidelines",
      items: levels.map((lvl) => ({
        label: `${lvl.name} (${lvl.subtitle})`,
        href: `docs/quick-reference-${lvl.id}.html`
      }))
    },
    {
      title: "Families",
      tone: "adoption",
      items: [
        { label: "Family FAQ", href: "docs/family-faq.html" },
        {
          sublabel: "Per-level one-pagers",
          children: levels.map((lvl) => ({
            label: `${lvl.name} family guide`,
            href: `docs/family-guide-${lvl.id}.html`
          }))
        }
      ]
    },
    {
      title: "State & standards",
      tone: "kansas",
      items: [
        { label: "State alignment (50 states + DC)", href: "docs/states/index.html" },
        { label: "Kansas requirements", href: "docs/kansas-requirements.html" },
        { label: "Standards crosswalk", href: "docs/standards-crosswalk.html" },
        { label: "Sources and attribution", href: "docs/sources.html" }
      ]
    },
    {
      title: "Adopt & govern",
      tone: "standards",
      items: [
        { label: "Implementation roadmap", href: "docs/implementation-roadmap.html" },
        { label: "Board policy template", href: "docs/board-policy-template.html" },
        { label: "Board memo template", href: "docs/board-memo-template.html" }
      ]
    },
    {
      title: "Project",
      tone: "neutral",
      items: [
        { label: "Contributing", href: "CONTRIBUTING.html" },
        { label: "Changelog", href: "CHANGELOG.html" },
        { label: "Content license", href: "LICENSE-CONTENT.html" }
      ]
    }
  ];
}

function buildPagerOrder(levels) {
  return [
    { href: "start-here.html", label: "Start here in 15 minutes" },
    { href: "README.html", label: "About this kit" },
    { href: "docs/index.html", label: "Guidelines hub" },
    { href: "docs/screen-time-by-grade-band.html", label: "Daily use & screen-time crosswalk" },
    { href: "docs/staff-guidelines.html", label: "Staff guidelines" },
    { href: "docs/sample-staff-guidelines.html", label: "Completed sample (Oak Ridge)" },
    { href: "docs/student-guidelines.html", label: "Student guidelines" },
    { href: "docs/student-ai-cards.html", label: "Student AI cards" },
    { href: "docs/scope-and-sequence.html", label: "K-12 scope and sequence" },
    { href: "docs/quick-reference-staff.html", label: "Staff quick reference" },
    ...levels.map((lvl) => ({
      href: `docs/quick-reference-${lvl.id}.html`,
      label: `Quick reference: ${lvl.name}`
    })),
    { href: "docs/family-faq.html", label: "Family FAQ" },
    ...levels.map((lvl) => ({
      href: `docs/family-guide-${lvl.id}.html`,
      label: `Family one-pager: ${lvl.name}`
    })),
    { href: "docs/states/index.html", label: "State alignment (50 states + DC)" },
    { href: "docs/kansas-requirements.html", label: "Kansas requirements" },
    { href: "docs/standards-crosswalk.html", label: "Standards crosswalk" },
    { href: "docs/implementation-roadmap.html", label: "Implementation roadmap" },
    { href: "docs/board-policy-template.html", label: "Board policy template" },
    { href: "docs/board-memo-template.html", label: "Board memo template" },
    { href: "docs/sources.html", label: "Sources and attribution" },
    { href: "CUSTOMIZE.html", label: "Customize this kit" },
    { href: "docs/using-with-ai-tools.html", label: "Use with AI assistants" },
    { href: "CONTRIBUTING.html", label: "Contributing" },
    { href: "CHANGELOG.html", label: "Changelog" },
    { href: "LICENSE-CONTENT.html", label: "Content license" }
  ];
}

function findNavContext(navGroups, outHtmlPath) {
  for (const group of navGroups) {
    for (const item of group.items) {
      if (item.href === outHtmlPath) {
        return { groupTitle: group.title, tone: group.tone, itemLabel: item.label };
      }
      if (item.children) {
        for (const child of item.children) {
          if (child.href === outHtmlPath) {
            return { groupTitle: group.title, tone: group.tone, itemLabel: child.label };
          }
        }
      }
    }
  }
  if (outHtmlPath.startsWith("docs/states/")) {
    return {
      groupTitle: "State & standards",
      tone: "kansas",
      itemLabel: null,
      parentHref: "docs/states/index.html",
      parentLabel: "State alignment"
    };
  }
  return { groupTitle: "Documentation", tone: "neutral", itemLabel: outHtmlPath };
}

function renderNavHtml(navGroups, currentHtmlPath) {
  const parts = [];
  for (const group of navGroups) {
    parts.push(`<div class="nav-group nav-group--${group.tone}">`);
    parts.push(`<h2 class="nav-group-title">${escapeHtml(group.title)}</h2>`);
    parts.push('<ul class="nav-list">');
    for (const item of group.items) {
      if (item.children) {
        parts.push("<li>");
        parts.push(`<span class="nav-sublabel">${escapeHtml(item.sublabel)}</span>`);
        parts.push('<ul class="nav-sublist">');
        for (const child of item.children) {
          const href = relHref(currentHtmlPath, child.href);
          const current = child.href === currentHtmlPath ? ' aria-current="page"' : "";
          parts.push(`<li><a class="nav-link" href="${escapeAttr(href)}"${current}>${escapeHtml(child.label)}</a></li>`);
        }
        parts.push("</ul>");
        parts.push("</li>");
      } else {
        const href = relHref(currentHtmlPath, item.href);
        const current = item.href === currentHtmlPath ? ' aria-current="page"' : "";
        parts.push(`<li><a class="nav-link" href="${escapeAttr(href)}"${current}>${escapeHtml(item.label)}</a></li>`);
      }
    }
    parts.push("</ul>");
    parts.push("</div>");
  }
  return parts.join("\n");
}

function renderJourneyBlock(mdRelPath, navCtx) {
  const journey = JOURNEY_MAP[mdRelPath];
  if (journey) {
    const activeSet = new Set(journey.steps);
    const minStep = Math.min(...journey.steps);
    const maxStep = Math.max(...journey.steps);
    const firstLabel = JOURNEY_STEPS[minStep - 1].label;
    const lastLabel = JOURNEY_STEPS[maxStep - 1].label;
    const stepText = minStep === maxStep ? firstLabel : `${firstLabel} through ${lastLabel}`;
    const ariaLabel = `${journey.pill}: ${stepText}`;
    const pillClass =
      journey.tone === "primary" ? "step-pill" : `step-pill step-pill--${journey.tone}`;
    const barClass =
      journey.tone === "adoption" ? "journey-bar journey-bar--adoption" : "journey-bar";

    const segments = JOURNEY_STEPS.map((s) => {
      let cls = "journey-seg";
      if (activeSet.has(s.num)) cls += " is-current";
      else if (s.num < minStep) cls += " is-done";
      return `<span class="${cls}" title="Phase ${s.num}: ${escapeAttr(s.label)}"></span>`;
    }).join("");

    return `<div class="journey-header">
  <div class="journey-meta">
    <span class="${pillClass}">${escapeHtml(journey.pill)}</span>
    <span class="journey-step-label">${escapeHtml(stepText)}</span>
  </div>
  <div class="${barClass}" role="img" aria-label="${escapeAttr(ariaLabel)}">${segments}</div>
</div>`;
  }

  const toneMap = {
    guidelines: "step-pill step-pill--guidelines",
    kansas: "step-pill step-pill--kansas",
    standards: "step-pill step-pill--standards",
    adoption: "step-pill step-pill--adoption"
  };
  const pillToneClass = toneMap[navCtx.tone] || "step-pill step-pill--neutral";

  return `<div class="journey-header">
  <div class="journey-meta">
    <span class="${pillToneClass}">${escapeHtml(navCtx.groupTitle)}</span>
  </div>
</div>`;
}

function renderBreadcrumbs(currentHtmlPath, navCtx, pageTitlePlain) {
  const homeHref = relHref(currentHtmlPath, "index.html");
  const crumbs = [`<li><a href="${escapeAttr(homeHref)}">Home</a></li>`];
  if (navCtx.parentHref && navCtx.parentHref !== currentHtmlPath) {
    const parentHref = relHref(currentHtmlPath, navCtx.parentHref);
    crumbs.push(`<li><a href="${escapeAttr(parentHref)}">${escapeHtml(navCtx.parentLabel)}</a></li>`);
  } else {
    crumbs.push(`<li><span>${escapeHtml(navCtx.groupTitle)}</span></li>`);
  }
  crumbs.push(`<li aria-current="page"><span>${escapeHtml(navCtx.itemLabel || pageTitlePlain)}</span></li>`);
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${crumbs.join("")}</ol></nav>`;
}

function renderPager(currentHtmlPath, pagerOrder) {
  const idx = pagerOrder.findIndex((p) => p.href === currentHtmlPath);
  if (idx === -1) return "";
  const prev = idx > 0 ? pagerOrder[idx - 1] : null;
  const next = idx < pagerOrder.length - 1 ? pagerOrder[idx + 1] : null;
  if (!prev && !next) return "";

  const prevHtml = prev
    ? `<a class="pager-link pager-link--prev" href="${escapeAttr(relHref(currentHtmlPath, prev.href))}"><span class="pager-dir">Previous</span><span class="pager-title">${escapeHtml(prev.label)}</span></a>`
    : "<div></div>";

  const nextHtml = next
    ? `<a class="pager-link pager-link--next" href="${escapeAttr(relHref(currentHtmlPath, next.href))}"><span class="pager-dir">Next</span><span class="pager-title">${escapeHtml(next.label)}</span></a>`
    : "<div></div>";

  return `<nav class="pager" aria-label="Page pagination">\n${prevHtml}\n${nextHtml}\n</nav>`;
}

function renderEditableActionBar(mdRelPath, currentHtmlPath) {
  const slug = CORE_TEMPLATE_SLUGS[mdRelPath];
  if (!slug) return "";
  const wordHref = relHref(currentHtmlPath, `downloads/word/${slug}.docx`);
  const pdfHref = relHref(currentHtmlPath, `downloads/pdf/${slug}.pdf`);

  return `<section class="editable-action-bar" aria-label="Get an editable copy">
  <div class="editable-action-bar-head">
    <span class="editable-action-eyebrow">Get an editable copy</span>
    <span class="editable-action-sub">Plain-language <code>[Your ...]</code> blanks ready for Word or Google Docs.</span>
  </div>
  <div class="editable-action-buttons">
    <a class="btn btn-primary" href="${escapeAttr(wordHref)}">Download Word (.docx)</a>
    <a class="btn btn-secondary" href="${escapeAttr(pdfHref)}">Download PDF</a>
    ${googleDocsCopyButton(slug)}
    <button type="button" class="btn btn-secondary" data-copy-template="true">Copy text</button>
  </div>
  <details class="gdocs-disclosure">
    <summary>Open in Google Docs</summary>
    <ol>
      <li>Click <strong>Download Word (.docx)</strong> above.</li>
      <li>Upload the downloaded file to Google Drive.</li>
      <li>Right-click the file in Google Drive and choose <strong>Open with &gt; Google Docs</strong> to get your own editable copy.</li>
    </ol>
  </details>
</section>`;
}

function renderPrintablePanel(mdRelPath, currentHtmlPath) {
  const base = path.posix.basename(mdRelPath, ".md");
  if (!base.startsWith("quick-reference-") && !base.startsWith("family-guide-")) {
    return "";
  }
  const pngRel = `printables/${base}.png`;
  const pdfRel = `printables/${base}.pdf`;
  const htmlRel = `printables/${base}.html`;
  const hasPng = fileExists(pngRel);
  const hasPdf = fileExists(pdfRel);
  const hasHtml = fileExists(htmlRel);
  if (!hasPng && !hasPdf && !hasHtml) return "";

  const label = base.startsWith("family-guide-") ? "Family One-Pager" : "Quick-Reference Card";
  const thumb = hasPng
    ? `<a class="printable-card-thumb" href="${escapeAttr(relHref(currentHtmlPath, hasPdf ? pdfRel : htmlRel))}"><img src="${escapeAttr(relHref(currentHtmlPath, pngRel))}" alt="Preview of the print-ready one-page ${escapeAttr(label)}" loading="lazy"></a>`
    : "";

  const actions = [];
  if (hasPdf) {
    actions.push(`<a class="btn btn-primary" href="${escapeAttr(relHref(currentHtmlPath, pdfRel))}">Download print-ready PDF</a>`);
  }
  if (hasHtml) {
    actions.push(`<a class="btn btn-secondary" href="${escapeAttr(relHref(currentHtmlPath, htmlRel))}">Open printable layout (HTML)</a>`);
  }

  return `<section class="printable-card-panel" aria-label="Print-ready ${escapeAttr(label)}">
  ${thumb}
  <div class="printable-card-info">
    <h2>Print-ready ${escapeHtml(label)}</h2>
    <p>Download or print this one-page color-coded summary for classrooms, folders, family packets, or district web pages.</p>
    <div class="printable-card-actions">
      ${actions.join("\n      ")}
    </div>
  </div>
</section>`;
}

function renderPageToc(tocItems) {
  if (tocItems.length < 3) return "";
  const items = tocItems
    .map((item) => `<li><a class="page-toc-link" href="#${escapeAttr(item.id)}">${escapeHtml(item.text)}</a></li>`)
    .join("\n");
  return `<nav class="page-toc" aria-label="On this page">
  <h2 class="page-toc-title">On this page</h2>
  <ul class="page-toc-list">
    ${items}
  </ul>
</nav>`;
}

function classifyCallout(blockquoteInnerHtml) {
  const match = blockquoteInnerHtml.match(/^\s*<p>\s*<strong>([^<]+)<\/strong>/i);
  if (!match) return null;
  const lead = match[1].trim();
  if (/important|warning|caution|not legal advice|danger|alert/i.test(lead)) return "callout-warning";
  if (/attribution|copyright|independence|credit|completed sample/i.test(lead)) return "callout-attribution";
  if (/^(?:note|summary|key takeaway|tip|why|curriculum|access|reminder|reference|prefer to download)\b/i.test(lead)) return "callout-note";
  return null;
}

function transformTextNodes(html, transformer) {
  const skipTags = new Set(["code", "pre", "script", "style"]);
  const tagRegex = /(<\/?[a-zA-Z][^>]*>|<!--[\s\S]*?-->)/g;
  const parts = html.split(tagRegex);
  let skipDepth = 0;

  for (let i = 0; i < parts.length; i++) {
    const token = parts[i];
    if (!token) continue;
    if (token.startsWith("<")) {
      const openMatch = token.match(/^<([a-zA-Z0-9-]+)(?:\s|>|\/)/);
      const closeMatch = token.match(/^<\/([a-zA-Z0-9-]+)\s*>/);
      if (openMatch && !token.endsWith("/>")) {
        if (skipTags.has(openMatch[1].toLowerCase())) skipDepth++;
      } else if (closeMatch) {
        if (skipTags.has(closeMatch[1].toLowerCase()) && skipDepth > 0) skipDepth--;
      }
    } else if (skipDepth === 0) {
      parts[i] = transformer(token);
    }
  }
  return parts.join("");
}

function highlightPlaceholders(html) {
  return transformTextNodes(html, (text) =>
    text.replace(/\{\{[A-Z0-9_]+\}\}/g, (match) => `<mark class="ph">${match}</mark>`)
  );
}

function attachDiagramCaptions(html) {
  return html.replace(
    /(<figure class="diagram">[\s\S]*?<\/div>\s*)<\/figure>\s*<p>\s*(?:<em>\s*\(?(Diagram description:[\s\S]*?)\)?\s*<\/em>|<strong>\s*(Diagram description:)\s*<\/strong>([\s\S]*?))\s*<\/p>/gi,
    (_m, figStart, emText, strongLabel, strongRest) => {
      const captionHtml = emText
        ? emText.replace(/^Diagram description:/i, "<strong>Diagram description:</strong>")
        : `<strong>${strongLabel}</strong>${strongRest}`;
      return `${figStart}<figcaption class="diagram-caption">${captionHtml}</figcaption>\n</figure>`;
    }
  );
}

function rewriteHref(href) {
  if (!href) return href;
  if (/^(?:https?:|mailto:|tel:|#)/i.test(href)) return href;
  const hashIdx = href.indexOf("#");
  const pathPart = hashIdx === -1 ? href : href.slice(0, hashIdx);
  const hashPart = hashIdx === -1 ? "" : href.slice(hashIdx);
  if (pathPart.endsWith(".md")) {
    return pathPart.slice(0, -3) + ".html" + hashPart;
  }
  return href;
}

function renderMermaidScripts(currentHtmlPath) {
  const mermaidSrc = relHref(currentHtmlPath, "assets/vendor/mermaid.min.js");
  return `<script src="${escapeAttr(mermaidSrc)}"></script>
<script>
if (window.mermaid) {
  window.mermaid.initialize({
    startOnLoad: true,
    securityLevel: "strict",
    theme: "base",
    themeVariables: {
      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      fontSize: "15px",
      primaryColor: "#F0FDFA",
      primaryTextColor: "#1F2937",
      primaryBorderColor: "#0F766E",
      secondaryColor: "#EFF6FF",
      secondaryTextColor: "#1F2937",
      secondaryBorderColor: "#1D4ED8",
      tertiaryColor: "#FFFBEB",
      tertiaryTextColor: "#1F2937",
      tertiaryBorderColor: "#92400E",
      lineColor: "#4B5563",
      textColor: "#1F2937",
      mainBkg: "#FFFFFF",
      nodeBorder: "#0F766E",
      clusterBkg: "#F8FAFC",
      clusterBorder: "#CBD5E1",
      edgeLabelBackground: "#FFFFFF"
    },
    flowchart: { useMaxWidth: true }
  });
}
</script>`;
}

function convertMarkdownPage(mdRelPath, navGroups, pagerOrder, levels, crosswalk) {
  const mdAbsPath = path.join(ROOT, ...mdRelPath.split("/"));
  const outHtmlPath = mdRelPath.replace(/\.md$/, ".html");
  const outAbsPath = path.join(ROOT, ...outHtmlPath.split("/"));
  const rawMd = fs.readFileSync(mdAbsPath, "utf8");
  const expandedMd = expandMarkers(rawMd, levels, crosswalk, outHtmlPath);

  const usedIds = new Map();
  const tocItems = [];
  let firstH1Html = null;
  let firstH1Text = null;
  let hasMermaid = false;

  function uniqueId(text) {
    const base = slugify(text);
    const count = usedIds.get(base) || 0;
    usedIds.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  }

  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    renderer: {
      heading(text, level) {
        if (level === 1 && firstH1Html === null) {
          firstH1Html = text;
          firstH1Text = stripHtml(text);
          return "";
        }
        const effectiveLevel = level === 1 ? 2 : level;
        const plain = stripHtml(text);
        const id = uniqueId(plain);
        if (effectiveLevel === 2) {
          tocItems.push({ id, text: plain });
        }
        return `<h${effectiveLevel} id="${escapeAttr(id)}">${text}<a class="heading-anchor" href="#${escapeAttr(id)}" aria-label="Link to section: ${escapeAttr(plain)}">#</a></h${effectiveLevel}>\n`;
      },

      code(code, infostring, escaped) {
        const lang = (infostring || "").trim().split(/\s+/)[0]?.toLowerCase() || "";
        if (lang === "mermaid") {
          hasMermaid = true;
          const safe = escaped ? code : escapeHtml(code.replace(/\n$/, ""));
          return `<figure class="diagram">\n<div class="diagram-canvas">\n<pre class="mermaid">${safe}</pre>\n<noscript><p class="diagram-noscript">Interactive diagram requires JavaScript. See the diagram description below for a text version.</p></noscript>\n</div>\n</figure>\n`;
        }
        const safeCode = escaped ? code : escapeHtml(code.replace(/\n$/, "") + "\n");
        const cls = lang ? ` class="language-${escapeAttr(lang)}"` : "";
        if (mdRelPath === "docs/using-with-ai-tools.md") {
          return `<div class="prompt-block">\n<div class="prompt-block-bar"><span class="prompt-block-label">Copy-paste prompt</span><button type="button" class="prompt-copy-btn" data-copy-prompt="true">Copy prompt</button></div>\n<pre><code${cls}>${safeCode}</code></pre>\n</div>\n`;
        }
        return `<pre><code${cls}>${safeCode}</code></pre>\n`;
      },

      blockquote(quote) {
        const calloutClass = classifyCallout(quote);
        if (calloutClass) {
          const icon = CALLOUT_ICONS[calloutClass] || CALLOUT_ICONS["callout-note"];
          return `<div class="callout ${calloutClass}">\n${icon}<div class="callout-body">\n${quote}</div>\n</div>\n`;
        }
        return `<blockquote>\n${quote}</blockquote>\n`;
      },

      checkbox() {
        return "";
      },

      listitem(text, task, checked) {
        if (task) {
          const boxClass = checked ? "task-box is-checked" : "task-box";
          const mark = checked ? "&#10003;" : "";
          const sr = checked ? "Checked: " : "Unchecked: ";
          return `<li class="task-list-item"><span class="${boxClass}" aria-hidden="true">${mark}</span><span class="sr-only">${sr}</span><span class="task-text">${text.trim()}</span></li>\n`;
        }
        return `<li>${text}</li>\n`;
      },

      list(body, ordered, start) {
        const tag = ordered ? "ol" : "ul";
        const startAttr = ordered && start !== 1 ? ` start="${start}"` : "";
        const cls = !ordered && body.includes('class="task-list-item"') ? ' class="task-list"' : "";
        return `<${tag}${cls}${startAttr}>\n${body}</${tag}>\n`;
      },

      table(header, body) {
        const tbody = body ? `<tbody>\n${body}</tbody>\n` : "";
        return `<div class="table-wrap" role="region" aria-label="Scrollable table" tabindex="0">\n<table>\n<thead>\n${header}</thead>\n${tbody}</table>\n</div>\n`;
      },

      tablecell(content, flags) {
        const align = flags.align ? ` style="text-align:${escapeAttr(flags.align)}"` : "";
        if (flags.header) {
          return `<th scope="col"${align}>${content}</th>\n`;
        }
        const empty = content.trim() === "";
        const cls = empty ? ' class="fill-cell"' : "";
        return `<td${cls}${align}>${empty ? "" : content}</td>\n`;
      },

      link(href, title, text) {
        const rewritten = rewriteHref(href || "");
        const titleAttr = title ? ` title="${escapeAttr(title)}"` : "";
        if (/^https?:\/\//i.test(rewritten)) {
          return `<a href="${escapeAttr(rewritten)}"${titleAttr} rel="noopener">${text}<span class="external-indicator" aria-hidden="true">&#8599;</span><span class="sr-only"> (opens external site)</span></a>`;
        }
        return `<a href="${escapeAttr(rewritten)}"${titleAttr}>${text}</a>`;
      },

      image(href, title, text) {
        const alt = text && text.trim() ? text.trim() : "Illustration";
        const titleAttr = title ? ` title="${escapeAttr(title)}"` : "";
        return `<img src="${escapeAttr(href || "")}" alt="${escapeAttr(alt)}"${titleAttr} loading="lazy">`;
      }
    }
  });

  let bodyHtml = marked.parse(expandedMd);
  bodyHtml = appendGoogleDocsCopyLinks(bodyHtml, mdRelPath);
  bodyHtml = attachDiagramCaptions(bodyHtml);
  bodyHtml = highlightPlaceholders(bodyHtml);

  const navCtx = findNavContext(navGroups, outHtmlPath);
  const pageTitlePlain = firstH1Text || navCtx.itemLabel || KIT_NAME;
  const pageTitleHtml = highlightPlaceholders(firstH1Html || escapeHtml(pageTitlePlain));

  const cssHref = relHref(outHtmlPath, "assets/css/site.css");
  const jsHref = relHref(outHtmlPath, "assets/js/site.js");
  const iconHref = relHref(outHtmlPath, "assets/kit-icon.svg");
  const homeHref = relHref(outHtmlPath, "index.html");
  const licenseHref = relHref(outHtmlPath, "LICENSE");
  const contentLicenseHref = relHref(outHtmlPath, "LICENSE-CONTENT.html");

  const navHtml = renderNavHtml(navGroups, outHtmlPath);
  const breadcrumbsHtml = renderBreadcrumbs(outHtmlPath, navCtx, pageTitlePlain);
  const journeyHtml = renderJourneyBlock(mdRelPath, navCtx);
  const editableActionBarHtml = renderEditableActionBar(mdRelPath, outHtmlPath);
  const printablePanelHtml = renderPrintablePanel(mdRelPath, outHtmlPath);
  const pageTocHtml = renderPageToc(tocItems);
  const pagerHtml = renderPager(outHtmlPath, pagerOrder);
  const mermaidHtml = hasMermaid ? renderMermaidScripts(outHtmlPath) : "";
  const bodyClassAttr =
    WIDE_PAGES.has(mdRelPath) || mdRelPath.startsWith("docs/states/") ? ' class="wide-page"' : "";

  const fullTitle = pageTitlePlain === KIT_NAME ? KIT_NAME : `${pageTitlePlain} | ${KIT_NAME}`;

  const docHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeAttr(`${pageTitlePlain} - ${KIT_NAME}`)}">
  <link rel="icon" href="${escapeAttr(iconHref)}" type="image/svg+xml">
  <link rel="stylesheet" href="${escapeAttr(cssHref)}">
</head>
<body${bodyClassAttr}>
  <a class="skip-link" href="#main-content">Skip to main content</a>

  <header class="site-header">
    <div class="header-inner">
      <a class="site-brand" href="${escapeAttr(homeHref)}">
        <img class="site-brand-icon" src="${escapeAttr(iconHref)}" alt="District Technology Guidelines Kit emblem" width="34" height="34">
        <span>${escapeHtml(KIT_NAME)}</span>
      </a>
      <div class="header-nav">
        <a class="header-link" href="${escapeAttr(homeHref)}">Home</a>
        <a class="header-link" href="${escapeAttr(relHref(outHtmlPath, "docs/screen-time-by-grade-band.html"))}">Crosswalk</a>
        <a class="header-link" href="${escapeAttr(relHref(outHtmlPath, "docs/states/index.html"))}">States</a>
        <a class="header-link" href="${escapeAttr(relHref(outHtmlPath, "docs/using-with-ai-tools.html"))}">AI Prompts</a>
        <a class="header-link header-link-primary" href="${escapeAttr(relHref(outHtmlPath, "start-here.html"))}">Start here (15 min)</a>
      </div>
    </div>
  </header>

  <div class="mobile-nav-wrap">
    <details class="mobile-nav-details">
      <summary class="mobile-nav-summary">Browse kit navigation</summary>
      <div class="mobile-nav-body">
        <nav aria-label="Site navigation (mobile)">
${navHtml}
        </nav>
      </div>
    </details>
  </div>

  <div class="site-shell">
    <aside class="sidebar-desktop" aria-label="Kit sections">
      <nav aria-label="Site navigation">
${navHtml}
      </nav>
    </aside>

    <main id="main-content" class="main-column">
      <article class="doc-card">
        ${breadcrumbsHtml}
        <div class="page-header">
          ${journeyHtml}
          <h1 class="page-title">${pageTitleHtml}</h1>
        </div>
        ${editableActionBarHtml}
        ${printablePanelHtml}
        ${pageTocHtml}
        <div class="doc-content">
${bodyHtml}
        </div>
        ${pagerHtml}
      </article>
    </main>
  </div>

  <footer class="site-footer">
    <div class="footer-inner">
      <p>Content: CC BY 4.0. Code: MIT.</p>
      <div class="footer-links">
        <a href="${escapeAttr(licenseHref)}">Code License (MIT)</a>
        <a href="${escapeAttr(contentLicenseHref)}">Content License (CC BY 4.0)</a>
      </div>
    </div>
  </footer>

  <script src="${escapeAttr(jsHref)}" defer></script>
  ${mermaidHtml}
</body>
</html>
`;

  fs.writeFileSync(outAbsPath, docHtml, "utf8");
  return { outHtmlPath, hasMermaid };
}

// Show the same plain-language blanks as the Word downloads on every rendered page.
// Source Markdown keeps its customization tokens for maintainers.
const READER_TOKEN_LABELS = {
  "DISTRICT_NAME": "[Your district name]",
  "DISTRICT_SHORT_NAME": "[Short district name]",
  "SCHOOL_YEAR": "[School year]",
  "EFFECTIVE_DATE": "[Effective date]",
  "REVIEW_DATE": "[Annual review date]",
  "CONTACT_EMAIL": "[Contact email]",
  "PRIVACY_CONTACT_EMAIL": "[Privacy contact email]",
  "TECH_SUPPORT_URL": "[Tech support web address]",
  "APPROVED_TOOLS_URL": "[Approved tools web address]",
  "REPORTING_CHANNEL": "[Concern reporting form or contact]",
  "PARENTAL_CONTROLS_URL": "[Family controls and opt-out web address]",
  "BOARD_NAME": "[Board name]",
  "BOARD_POLICY_NUMBER": "[Policy number]",
  "PERSONAL_DEVICE_POLICY_NUMBER": "[Personal device policy number]",
  "BOARD_MEETING_DATE": "[Board meeting date]",
  "SUPERINTENDENT_NAME": "[Superintendent name]",
  "MEMO_AUTHOR_NAME": "[Memo author name and title]",
  "STATE_AGENCY_NAME": "[State education agency name]",
  "STUDENT_HANDBOOK_POLICY": "[Student handbook policy reference]",
  "EMPLOYEE_HANDBOOK_POLICY": "[Employee handbook policy reference]",
  "CONSULTATION_FAMILY_DATE": "[Family consultation date]",
  "CONSULTATION_STAFF_DATE": "[Staff review date]",
  "CONSULTATION_STUDENT_DATE": "[Student review date]",
  "LEGAL_REVIEW_DATE": "[Legal review date]"
};
const READER_BRACKET_LABELS = {};

function readerPlaceholderLabel(key) {
  if (Object.prototype.hasOwnProperty.call(READER_TOKEN_LABELS, key)) {
    return READER_TOKEN_LABELS[key];
  }
  return "[Your " + key.replace(/_/g, " ").toLowerCase() + "]";
}

function renderReaderPlaceholders(source) {
  let out = source
    .replace(/<code>\[District name\]<\/code>\s*\(<code>\{\{DISTRICT_NAME\}\}<\/code>\)/gi, "[Your district name]")
    .replace(/Search the repository for <code>\{\{<\/code> and <code>\[<\/code> placeholders in the templates/g,
      "Search for bracketed fill-in blanks in the templates")
    .replace(/([Ss]earch (?:the entire repository|the repository) for|run a quick search for) <code>\{\{<\/code>/g,
      "$1 any remaining bracketed fill-in blanks, such as [Your district name],")
    .replace(/(<code>\{\{(?:PLACEHOLDER|\.\.\.)\}\}<\/code>|\{\{(?:PLACEHOLDER|\.\.\.)\}\}) (tokens|token|placeholders|placeholder)\b/g,
      (_m, _token, noun) => noun.endsWith("s") ? "bracketed fill-in blanks" : "bracketed fill-in blank")
    .replace(/<code>\{\{(?:PLACEHOLDER|\.\.\.)\}\}<\/code>|\{\{(?:PLACEHOLDER|\.\.\.)\}\}/g, "[Your ...]");

  out = out.replace(/<code>(\[[^<>\n]+\])<\/code>/g, (whole, inner) =>
    Object.prototype.hasOwnProperty.call(READER_BRACKET_LABELS, inner)
      ? '<mark class="ph">' + READER_BRACKET_LABELS[inner] + "</mark>"
      : whole
  );
  out = out.replace(/<code>\s*\{\{([A-Z0-9_]+)\}\}\s*<\/code>/g,
    (_m, key) => '<mark class="ph">' + readerPlaceholderLabel(key) + "</mark>");

  const parts = out.split(/(<!--[\s\S]*?-->|<style\b[^>]*>[\s\S]*?<\/style>|<script\b(?![^>]*type="text\/plain")[^>]*>[\s\S]*?<\/script>|<\/?[a-zA-Z][^>]*>)/gi);
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (!part) continue;
    let next = part.replace(/\{\{([A-Z0-9_]+)\}\}/g, (_m, key) => readerPlaceholderLabel(key));
    if (i % 2 === 0) {
      for (const [oldValue, newValue] of Object.entries(READER_BRACKET_LABELS)) {
        next = next.split(oldValue).join(newValue);
      }
    } else if (!/^<(?:style|script|!--)/i.test(part)) {
      next = next.replace(/\b((?:aria-label|title|alt|content)=")([^"]*)(")/g, (_m, start, value, end) => {
        let updated = value;
        for (const [oldValue, newValue] of Object.entries(READER_BRACKET_LABELS)) {
          updated = updated.split(oldValue).join(newValue);
        }
        return start + updated + end;
      });
    }
    parts[i] = next;
  }
  out = parts.join("");
  return out;
}

function renderAllReaderPlaceholders() {
  function visit(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === ".git" || entry.name === "node_modules") continue;
      const abs = path.join(dir, entry.name);
      const rel = path.relative(ROOT, abs).split(path.sep).join("/");
      if (rel === "assets/vendor") continue;
      if (entry.isDirectory()) {
        visit(abs);
      } else if (entry.isFile() && entry.name.endsWith(".html")) {
        const before = fs.readFileSync(abs, "utf8");
        const after = renderReaderPlaceholders(before);
        if (after !== before) fs.writeFileSync(abs, after, "utf8");
      }
    }
  }
  visit(ROOT);
}

function main() {
  const { levels, crosswalk } = loadConfig();

  const genMd = generatePerLevelMarkdown(levels, crosswalk);
  const genStates = buildStates();
  const genPrint = generatePrintables(levels, crosswalk);

  const mdFiles = listMarkdownFiles();
  const navGroups = buildNavGroups(levels);
  const pagerOrder = buildPagerOrder(levels);

  const results = [];
  for (const mdRelPath of mdFiles) {
    results.push(convertMarkdownPage(toPosix(mdRelPath), navGroups, pagerOrder, levels, crosswalk));
  }

  renderAllReaderPlaceholders();

  console.log(`Generated ${genMd.length} per-level Markdown docs, ${genStates.length} state alignment Markdown docs, ${genPrint.length} printable HTML cards, and ${results.length} rendered site HTML pages.`);
}

try {
  main();
} catch (err) {
  console.error("Build failed:", err);
  process.exit(1);
}
