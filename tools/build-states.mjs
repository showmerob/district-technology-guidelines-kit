#!/usr/bin/env node
/**
 * Generates the "State alignment" Markdown section (docs/states/index.md and
 * docs/states/<code-lower>.md for all 50 states plus DC) from:
 *   - data/states.json
 *   - data/state-crosswalk.json
 *   - data/levels.json
 *
 * Run standalone: node tools/build-states.mjs
 * Also imported and invoked automatically by tools/build-site.mjs.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

/**
 * 11-column by 8-row U.S. tile grid coordinates for all 50 states plus DC.
 * Format: [code, col (1..11), row (1..8)]
 */
const TILE_GRID_POSITIONS = [
  ["AK", 1, 1], ["ME", 11, 1],
  ["WI", 6, 2], ["VT", 10, 2], ["NH", 11, 2],
  ["WA", 1, 3], ["ID", 2, 3], ["MT", 3, 3], ["ND", 4, 3], ["MN", 5, 3],
  ["IL", 6, 3], ["MI", 7, 3], ["NY", 9, 3], ["MA", 10, 3], ["RI", 11, 3],
  ["OR", 1, 4], ["NV", 2, 4], ["WY", 3, 4], ["SD", 4, 4], ["IA", 5, 4],
  ["IN", 6, 4], ["OH", 7, 4], ["PA", 8, 4], ["NJ", 9, 4], ["CT", 10, 4],
  ["CA", 1, 5], ["UT", 2, 5], ["CO", 3, 5], ["NE", 4, 5], ["MO", 5, 5],
  ["KY", 6, 5], ["WV", 7, 5], ["VA", 8, 5], ["MD", 9, 5], ["DE", 10, 5],
  ["AZ", 2, 6], ["NM", 3, 6], ["KS", 4, 6], ["AR", 5, 6], ["TN", 6, 6],
  ["NC", 7, 6], ["SC", 8, 6], ["DC", 9, 6],
  ["OK", 4, 7], ["LA", 5, 7], ["MS", 6, 7], ["AL", 7, 7], ["GA", 8, 7],
  ["HI", 1, 8], ["TX", 4, 8], ["FL", 9, 8]
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/'/g, "&#39;");
}

function sanitizeMdInline(str) {
  return String(str ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+[\u2013\u2014]\s+/g, ": ")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\r?\n+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .trim();
}

function sanitizeMdCell(str) {
  return sanitizeMdInline(str).replace(/\|/g, "\\|");
}

function relFromStatesDir(kitRelPath) {
  const hashIdx = kitRelPath.indexOf("#");
  const filePart = hashIdx === -1 ? kitRelPath : kitRelPath.slice(0, hashIdx);
  const hashPart = hashIdx === -1 ? "" : kitRelPath.slice(hashIdx);
  const rel = path.posix.relative("docs/states", filePart);
  return rel + hashPart;
}

function sumMatchCounts(matchCounts) {
  return Object.values(matchCounts || {}).reduce((acc, n) => acc + Number(n || 0), 0);
}

function sumCategoryMatches(matchCounts, catKey, levelCodes) {
  let total = 0;
  for (const lvl of levelCodes) {
    total += Number(matchCounts?.[`${catKey}|${lvl}`] || 0);
  }
  return total;
}

function sumLevelMatches(matchCounts, categoryKeys, lvlCode) {
  let total = 0;
  for (const cat of categoryKeys) {
    total += Number(matchCounts?.[`${cat}|${lvlCode}`] || 0);
  }
  return total;
}

function isOfficialAiGuidance(status) {
  return typeof status === "string" && status.startsWith("official guidance issued");
}

function classifyTileTier(state) {
  const hasCs = state.cs_standards?.status === "state published standards";
  const aiStatus = state.ai_guidance?.status || "";
  if (hasCs && aiStatus === "policy or law") {
    return {
      cls: "state-tile--policy",
      label: "Learning Commons + State CS + AI policy or law"
    };
  }
  if (hasCs && isOfficialAiGuidance(aiStatus)) {
    return {
      cls: "state-tile--guidance",
      label: "Learning Commons + State CS + Official AI guidance"
    };
  }
  if (!hasCs && (aiStatus === "policy or law" || isOfficialAiGuidance(aiStatus))) {
    return {
      cls: "state-tile--nocs",
      label: "Learning Commons + AI guidance (no statewide CS standard found)"
    };
  }
  return {
    cls: "state-tile--noai",
    label: "Learning Commons + State CS (no formal AI guidance yet)"
  };
}

function aiBadgeTone(status) {
  if (status === "policy or law") return "policy";
  if (isOfficialAiGuidance(status)) return "guidance";
  if (status === "in development" || status === "resources only (no formal guidance)") return "progress";
  return "none";
}

function formatAdoptionYear(year) {
  return year === null || year === undefined || year === "" ? "year not confirmed" : String(year);
}

function formatCsSummaryCell(cs) {
  const yearText = formatAdoptionYear(cs.adoption_year);
  if (cs.status === "state published standards") {
    return `[State published (${yearText})](${cs.source_url})`;
  }
  return `[No statewide standard found](${cs.source_url})`;
}

function formatAiSummaryCell(ai) {
  const statusLabel = ai.status.charAt(0).toUpperCase() + ai.status.slice(1);
  return `[${sanitizeMdCell(statusLabel)}](${ai.source_url})`;
}

function formatPubDate(pubDate) {
  if (!pubDate || pubDate === "unknown") return "Not listed (unknown)";
  return pubDate;
}

function buildLevelLookup(levelsData, crosswalkData) {
  const byId = new Map(levelsData.levels.map((l) => [l.id, l]));
  return crosswalkData.levels.map((entry) => {
    const lvl = byId.get(entry.levelId);
    if (!lvl) {
      throw new Error(`Level id '${entry.levelId}' in data/state-crosswalk.json not found in data/levels.json.`);
    }
    return {
      ...entry,
      name: lvl.name,
      shortName: lvl.shortName,
      subtitle: lvl.subtitle,
      grades: lvl.grades,
      ages: lvl.ages,
      color: lvl.color,
      bg: lvl.bg,
      border: lvl.border
    };
  });
}

function renderTileGridHtml(statesByCode, tierCounts) {
  const tiles = [];
  for (const [code, col, row] of TILE_GRID_POSITIONS) {
    const s = statesByCode.get(code);
    if (!s) continue;
    const total = sumMatchCounts(s.learning_commons.match_counts);
    const tier = classifyTileTier(s);
    const featured = code === "KS" ? " state-tile--featured" : "";
    const csText =
      s.cs_standards.status === "state published standards"
        ? `CS standards: state published (${formatAdoptionYear(s.cs_standards.adoption_year)})`
        : "CS standards: no statewide standard found";
    const title = `${s.name} (${code}): ${total} related ELA/SS standards; ${csText}; AI guidance: ${s.ai_guidance.status}`;
    tiles.push(
      `  <a class="state-tile ${tier.cls}${featured}" href="${code.toLowerCase()}.html" style="grid-column:${col};grid-row:${row}" title="${escapeAttr(title)}" aria-label="${escapeAttr(title)}"><span class="state-tile-code">${escapeHtml(code)}</span><span class="state-tile-count">${total}</span></a>`
    );
  }

  return `<div class="state-map-block">
<div class="state-map-legend" aria-label="Map color legend">
  <span class="state-legend-item"><span class="state-legend-swatch state-tile--policy" aria-hidden="true"></span>LC + State CS + AI policy or law (${tierCounts.policy})</span>
  <span class="state-legend-item"><span class="state-legend-swatch state-tile--guidance" aria-hidden="true"></span>LC + State CS + Official AI guidance (${tierCounts.guidance})</span>
  <span class="state-legend-item"><span class="state-legend-swatch state-tile--nocs" aria-hidden="true"></span>LC + AI guidance, no statewide CS standard (${tierCounts.nocs})</span>
  <span class="state-legend-item"><span class="state-legend-swatch state-tile--noai" aria-hidden="true"></span>LC + State CS, no formal AI guidance yet (${tierCounts.noai})</span>
  <span class="state-legend-item"><span class="state-legend-swatch state-legend-swatch--featured" aria-hidden="true"></span>Featured state spotlight (KS)</span>
</div>
<div class="state-tile-scroll" role="region" aria-label="Interactive tile grid map of all 50 states and DC" tabindex="0">
<div class="state-tile-grid">
${tiles.join("\n")}
</div>
</div>
<p class="state-map-caption">Each tile shows the jurisdiction code and the count of related ELA and Social Studies standards found in Learning Commons Knowledge Graph. Select any tile to open its full alignment page.</p>
</div>`;
}

function generateStatesIndexMd(statesData, levels) {
  const states = [...statesData.states].sort((a, b) => a.name.localeCompare(b.name));
  const statesByCode = new Map(states.map((s) => [s.code, s]));

  let totalMatchesAll = 0;
  let csPublishedCount = 0;
  let csNoneCount = 0;
  let aiPolicyCount = 0;
  let aiOfficialDirectCount = 0;
  let aiOfficialPartnerCount = 0;
  let aiOfficialStaffCount = 0;
  let aiInDevCount = 0;
  let aiResourcesOnlyCount = 0;
  let aiNoneCount = 0;
  const tierCounts = { policy: 0, guidance: 0, nocs: 0, noai: 0 };

  for (const s of states) {
    totalMatchesAll += sumMatchCounts(s.learning_commons.match_counts);
    if (s.cs_standards.status === "state published standards") csPublishedCount++;
    else csNoneCount++;

    const aiStatus = s.ai_guidance.status;
    if (aiStatus === "policy or law") aiPolicyCount++;
    else if (aiStatus === "official guidance issued") aiOfficialDirectCount++;
    else if (aiStatus === "official guidance issued (partner-authored)") aiOfficialPartnerCount++;
    else if (aiStatus === "official guidance issued (staff model policy)") aiOfficialStaffCount++;
    else if (aiStatus === "in development") aiInDevCount++;
    else if (aiStatus === "resources only (no formal guidance)") aiResourcesOnlyCount++;
    else aiNoneCount++;

    const tier = classifyTileTier(s);
    if (tier.cls === "state-tile--policy") tierCounts.policy++;
    else if (tier.cls === "state-tile--guidance") tierCounts.guidance++;
    else if (tier.cls === "state-tile--nocs") tierCounts.nocs++;
    else tierCounts.noai++;
  }

  const aiOfficialTotal = aiOfficialDirectCount + aiOfficialPartnerCount + aiOfficialStaffCount;
  const tileGridHtml = renderTileGridHtml(statesByCode, tierCounts);

  const tableRows = states.map((s) => {
    const total = sumMatchCounts(s.learning_commons.match_counts);
    const slug = `${s.code.toLowerCase()}.md`;
    const stateLink = `[${s.name} (${s.code})](${slug})`;
    const lcCell = `Aligned (${total} ELA/SS matches)`;
    const csCell = formatCsSummaryCell(s.cs_standards);
    const aiCell = formatAiSummaryCell(s.ai_guidance);
    return `| ${stateLink} | ${lcCell} | ${csCell} | ${aiCell} |`;
  });

  const levelSummaryList = levels.map((l) => `${l.name} (\`${l.code}\`)`).join(", ");

  return `# State Alignment: All 50 States and DC

> **Reference section for your state:** These pages show how this kit connects to your state's standards and laws. The editable district templates are the same for every state. Start with [Start here in 15 minutes](../../start-here.md) or download the [Starter Word Kit (.zip)](../../downloads/district-technology-guidelines-kit-starter-word-kit.zip), then open your state below to add state-specific requirements.

Use this section to connect the District Technology Guidelines Kit to your state's published standards and K-12 AI guidance. Every jurisdiction page maps this kit's five grade-band levels (${levelSummaryList}) to related state English Language Arts and Social Studies standards, links to your state's official Computer Science standards page, and surfaces current K-12 AI policy or guidance.

> **Note: How this alignment works**
>
> This section combines three verified public data sources without inventing standards, codes, or adoption dates:
>
> 1. **Learning Commons Knowledge Graph (${statesData.sources.learning_commons.version}, CC BY 4.0):** Supplies current English Language Arts, Mathematics, Science, and Social Studies frameworks for all 50 states and DC. **Learning Commons does not include computer science, technology, digital literacy, or AI standards frameworks.** On each state page, our crosswalk counts and quotes only related **ELA and Social Studies** digital, research, media literacy, technology-and-society, and explicit AI statements.
> 2. **Official State Computer Science Standards:** Links directly to each state education agency's published CS standards page (cross-checked against the [CSTA and IACE K-12 Computer Science Standards Comparison Report](${statesData.sources.cs_standards.report})). **Computer science adoption years come from public summaries and should be verified directly at each linked official source.** Where a year could not be confirmed, the entry is labeled "year not confirmed".
> 3. **K-12 AI Policy Tracker ([k12aipolicy.org](https://k12aipolicy.org/), as of ${statesData.sources.ai_guidance.as_of}):** Tracks state-level K-12 AI laws, board policies, official guidance documents, and in-development efforts.

<div class="featured-state-box">
  <span class="featured-state-eyebrow">Featured: Kansas</span>
  <h3>Kansas State Alignment and Statutory Spotlight</h3>
  <p>Kansas combines Learning Commons ELA and Social Studies alignment, state published Computer Science Model Standards (2019), and a statewide K-12 instructional technology policy (Kansas State Board of Education Directive No. 2026-1, approved November 2026) alongside 2026 HB 2299.</p>
  <div class="featured-state-actions">
    <a class="btn btn-primary" href="ks.html">Open Kansas Alignment Page</a>
    <a class="btn btn-secondary" href="../kansas-requirements.html">Read Kansas Requirements Spotlight</a>
  </div>
</div>

## National Coverage Summary

| Alignment Dimension | Jurisdictions | Details |
| :--- | :--- | :--- |
| **Total jurisdictions covered** | **${states.length}** | All 50 U.S. states plus the District of Columbia |
| **Learning Commons (ELA & Social Studies)** | **${states.length} of ${states.length}** | ${totalMatchesAll.toLocaleString("en-US")} related ELA and Social Studies standards matched across 5 categories (no CS/tech/AI frameworks in Learning Commons) |
| **State published CS standards** | **${csPublishedCount} of ${states.length}** | ${csNoneCount} jurisdictions with no statewide CS standard found (DC, ME, MN, OR, VT); verify adoption years at linked official pages |
| **K-12 AI policy or law** | **${aiPolicyCount} of ${states.length}** | Binding state law or state board policy enacted |
| **K-12 official AI guidance issued** | **${aiOfficialTotal} of ${states.length}** | ${aiOfficialDirectCount} state agency guidance, ${aiOfficialPartnerCount} partner-authored, ${aiOfficialStaffCount} staff model policy |
| **K-12 AI guidance in progress or resources only** | **${aiInDevCount + aiResourcesOnlyCount} of ${states.length}** | ${aiInDevCount} in development, ${aiResourcesOnlyCount} resources only (no formal guidance) |
| **No statewide K-12 AI guidance found** | **${aiNoneCount} of ${states.length}** | Local districts can adopt this kit's K-12 AI ladder and APA 2025 safeguards directly |

## Jurisdiction Map (50 States and DC)

${tileGridHtml}

## All 50 States and DC

Select any column header below to sort the directory, or select a state name to open its full alignment and crosswalk page. Computer science adoption years come from public summaries and should be verified at each linked official source.

<div class="states-directory-wrap" data-sortable-table="true">

| State | Learning Commons Status (ELA/SS) | CS Standards Status & Year | AI Guidance Status |
| :--- | :--- | :--- | :--- |
${tableRows.join("\n")}

</div>

## How current is this data?

- Rob Dickson runs a full refresh of the state alignment data every quarter.
- Sources are rechecked right away when a state bill is signed or a rule changes.
- Each state's page shows its last-verified date (look for the **Last verified** date on every jurisdiction page).

For monthly archive snapshots and side-by-side state comparisons, see the [50-state K-12 research dashboard](https://showmerob.com/research/).

## Refreshing and Citing This Data

- **How to refresh the datasets:** See [State Alignment Data Guide](README-data.md) for the Learning Commons open CDN JSONL export URL, CC BY 4.0 terms, REST API note, and the \`tools/refresh-learning-commons.mjs\` refresh script.
- **Full citations and licenses:** See [Sources and Attribution](../sources.md) for complete credits to Learning Commons (CC BY 4.0), K-12 AI Policy Tracker (\`k12aipolicy.org\`), and the CSTA and IACE K-12 Computer Science Standards Comparison Report.
- **Companion reference:** For monthly archive snapshots and side-by-side state comparisons of state K-12 policy, see the [50-state K-12 research dashboard](https://showmerob.com/research/), especially the K-12 Interoperability topic (28 states) and the Elementary & Personal Devices topic (40 states with bell-to-bell or instructional-day rules) in the December 2026 archive.
`;
}

function generateStatePageMd(state, statesData, crosswalkData, levels) {
  const lc = state.learning_commons;
  const cs = state.cs_standards;
  const ai = state.ai_guidance;

  const categoryKeys = Object.keys(statesData.categories);
  const levelCodes = levels.map((l) => l.code);
  const levelNameByCode = new Map(levels.map((l) => [l.code, l.name]));
  const totalMatches = sumMatchCounts(lc.match_counts);

  const hasCs = cs.status === "state published standards";
  const csYearText = formatAdoptionYear(cs.adoption_year);
  const csBadgeText = hasCs
    ? `CS Standards: State published (${csYearText})`
    : "CS Standards: No statewide standard found";
  const csBadgeCls = hasCs ? "state-badge--cs" : "state-badge--muted";
  const aiBadgeCls = `state-badge--ai-${aiBadgeTone(ai.status)}`;

  const honestStatusLine = hasCs
    ? "Aligned via Learning Commons (ELA and Social Studies digital and media literacy standards). Aligned via state published CS standards."
    : "Aligned via Learning Commons (ELA and Social Studies digital and media literacy standards). No statewide CS standard found.";

  const kansasCallout =
    state.code === "KS"
      ? `
> **Note:** Kansas also has a dedicated statutory spotlight page in this kit covering Kansas State Board of Education Directive No. 2026-1 (July 1, 2027 posting and KSDE submission; 2028-2029 parent acknowledgment; July 1, 2030 sunset), 2026 HB 2299 (bell-to-bell personal devices and employee social media rules), and the Kansas Blue Ribbon Task Force report. See [Kansas Requirements: State Spotlight](../kansas-requirements.md).
`
      : "";

  // CS details list
  const csBullets = [
    `- **Status:** ${hasCs ? "State published standards" : "No statewide standard found"}`,
    `- **Adoption year:** ${csYearText}`
  ];
  if (cs.route) {
    csBullets.push(`- **Adoption route:** ${sanitizeMdInline(cs.route)}`);
  }
  if (cs.note) {
    csBullets.push(`- **Scope note:** ${sanitizeMdInline(cs.note)}`);
  }
  csBullets.push(`- **Official source:** [View ${state.name} CS standards page](${cs.source_url})`);

  // AI guidance details list (optional fields render only when present)
  const aiBullets = [
    `- **Status:** ${sanitizeMdInline(ai.status)}`,
    `- **Title:** [${sanitizeMdInline(ai.title)}](${ai.source_url})`,
    `- **Issuing agency:** ${sanitizeMdInline(ai.issuing_agency)}`,
    `- **Publication date:** ${formatPubDate(ai.publication_date)}`,
    `- **Last verified (K-12 AI Policy Tracker):** ${ai.last_verified}`
  ];
  if (ai.rule_id) {
    aiBullets.push(`- **Final rule ID:** ${sanitizeMdInline(ai.rule_id)}`);
  }
  if (ai.minimum_requirements !== undefined && ai.minimum_requirements !== null) {
    aiBullets.push(`- **Minimum policy requirements:** ${sanitizeMdInline(ai.minimum_requirements)}`);
  }
  if (ai.summary) {
    aiBullets.push(`- **Summary:** ${sanitizeMdInline(ai.summary)}`);
  }
  if (ai.rule_development_note) {
    const noteText = sanitizeMdInline(ai.rule_development_note);
    const linkSuffix = ai.rule_development_notice_url
      ? ` ([Florida Administrative Register notice](${ai.rule_development_notice_url}))`
      : "";
    aiBullets.push(`- **Rule development notice:** ${noteText}${linkSuffix}`);
  }

  // Optional related state law subsection (rendered only when present on the state entry)
  const relatedLawLines = [];
  const relatedLawSourceLines = [];
  if (Array.isArray(state.related_state_laws) && state.related_state_laws.length > 0) {
    relatedLawLines.push("", "### Related state law", "");
    for (const law of state.related_state_laws) {
      const topicPart = law.topic ? ` (${sanitizeMdInline(law.topic)})` : "";
      relatedLawLines.push(`- **${sanitizeMdInline(law.bill)}${topicPart}:** ${sanitizeMdInline(law.summary)}`);
      if (law.scope_note) {
        relatedLawLines.push(`- **Scope note:** ${sanitizeMdInline(law.scope_note)}`);
      }
      if (law.source_url) {
        relatedLawLines.push(
          `- **Source:** [${sanitizeMdInline(law.source_title || law.source_url)}](${law.source_url})`
        );
        relatedLawSourceLines.push(
          `- Related state law (${sanitizeMdInline(law.bill)}): [${sanitizeMdInline(law.source_title || law.source_url)}](${law.source_url}).`
        );
      }
    }
  }
  const relatedLawBlock = relatedLawLines.length > 0 ? `${relatedLawLines.join("\n")}\n` : "";
  const relatedLawSourcesBlock =
    relatedLawSourceLines.length > 0 ? `\n${relatedLawSourceLines.join("\n")}` : "";

  // Learning Commons frameworks table
  const sortedFrameworks = [...(lc.frameworks || [])].sort((a, b) => {
    const order = { "English Language Arts": 1, "Social Studies": 2, Mathematics: 3, Science: 4 };
    const oa = order[a.academicSubject] || 9;
    const ob = order[b.academicSubject] || 9;
    if (oa !== ob) return oa - ob;
    return a.name.localeCompare(b.name);
  });

  const fwRows = sortedFrameworks.map((fw) => {
    const usedInCrosswalk =
      fw.academicSubject === "English Language Arts" || fw.academicSubject === "Social Studies"
        ? "Used in crosswalk below"
        : "Reference framework";
    return `| ${sanitizeMdCell(fw.academicSubject)} | [${sanitizeMdCell(fw.name)}](${fw.caseIdentifierURI}) | ${sanitizeMdCell(fw.adoptionStatus || "Adopted")} | ${usedInCrosswalk} | [CC BY 4.0](${fw.license}) |`;
  });

  // Category crosswalk table
  const levelHeaders = levels.map((l) => `${l.name} (${l.code})`).join(" | ");
  const levelAligns = levels.map(() => ":---:").join(" | ");

  const crosswalkRows = categoryKeys.map((catKey) => {
    const xw = crosswalkData.categories[catKey];
    const links = xw.kitSections
      .map((sec) => `[${sec.label}](${relFromStatesDir(sec.path)})`)
      .join(", ");
    const domains = (xw.kitDomains || []).join("; ");
    const catCell = `**${sanitizeMdCell(xw.label)}**<br><small>Domains: ${sanitizeMdCell(domains)}</small><br><small>Kit pages: ${links}</small>`;
    const counts = levelCodes.map((code) => String(Number(lc.match_counts?.[`${catKey}|${code}`] || 0)));
    const rowTotal = sumCategoryMatches(lc.match_counts, catKey, levelCodes);
    return `| ${catCell} | ${counts.join(" | ")} | **${rowTotal}** |`;
  });

  const levelTotals = levelCodes.map((code) => `**${sumLevelMatches(lc.match_counts, categoryKeys, code)}**`);
  crosswalkRows.push(`| **Total related ELA/SS matches** | ${levelTotals.join(" | ")} | **${totalMatches}** |`);

  // Per-level kit navigation table (reusing data/levels.json names)
  const levelNavRows = levels.map((lvl) => {
    const lvlCount = sumLevelMatches(lc.match_counts, categoryKeys, lvl.code);
    const qr = `[Quick Reference](${relFromStatesDir(lvl.quickReference)})`;
    const fg = `[Family One-Pager](${relFromStatesDir(lvl.familyGuide)})`;
    const guides = `[Staff Table](${relFromStatesDir(lvl.staffSection)}), [Student Guide](${relFromStatesDir(lvl.studentSection)}), [Scope & Sequence](${relFromStatesDir(lvl.scopeSection)}), [Screen-Time Crosswalk](${relFromStatesDir(lvl.screenTimeSection)})`;
    return `| **${lvl.name}** (${lvl.subtitle}) | ${lvlCount} | ${qr} | ${fg} | ${guides} |`;
  });

  // Examples by category
  const exampleBlocks = categoryKeys.map((catKey) => {
    const xw = crosswalkData.categories[catKey];
    const catTotal = sumCategoryMatches(lc.match_counts, catKey, levelCodes);
    const exList = lc.examples?.[catKey] || [];
    const kitLinks = xw.kitSections
      .slice(0, 4)
      .map((sec) => `[${sec.label}](${relFromStatesDir(sec.path)})`)
      .join(" | ");

    let body;
    if (exList.length === 0) {
      body = `No matching statements found in current Learning Commons ELA or Social Studies frameworks for ${state.name} in this category. Use this kit's mapped pages (${kitLinks}) alongside your state's CS standards and K-12 AI guidance linked above.`;
    } else {
      const exRows = exList.map((ex) => {
        const codeLabel = ex.code ? sanitizeMdCell(ex.code) : "Unnumbered statement";
        const codeLink = `[${codeLabel}](${ex.case_uri})`;
        const lvlLabels = (ex.levels || [])
          .map((c) => levelNameByCode.get(c) || c)
          .join(", ");
        return `| ${codeLink} | ${sanitizeMdCell(lvlLabels || "All")} | ${sanitizeMdCell(ex.subject || "")} | ${sanitizeMdCell(ex.text || "")} |`;
      });
      body = `Matched **${catTotal}** related statement(s) across K-12. Mapped kit pages: ${kitLinks}.\n\n| Statement Code | Level(s) | Subject | Standard Text (CC BY 4.0) |\n| :--- | :--- | :--- | :--- |\n${exRows.join("\n")}`;
    }

    return `### ${xw.label}\n\n${xw.kitSummary}\n\n${body}`;
  });

  // District checklist
  const checklistItems = [
    hasCs
      ? `- [ ] Open [${state.name}'s official Computer Science standards](${cs.source_url}) and confirm the current adoption year (listed in public summaries as **${csYearText}**) and any grade-band course requirements.`
      : `- [ ] Because no statewide CS standard was found for ${state.name}, review the [state agency page](${cs.source_url}) for any local guidance or draft updates, and anchor local CS expectations to ISTE or CSTA benchmarks alongside [Standards Crosswalk](../standards-crosswalk.md).`,
    `- [ ] Review ${state.name}'s K-12 AI guidance ([${sanitizeMdInline(ai.title)}](${ai.source_url}), status: **${ai.status}**) and verify whether newer guidance or statutes were issued after ${ai.last_verified}.`,
    `- [ ] Download the editable Word templates from [Start here in 15 minutes](../../start-here.md) or the [Starter Word Kit (.zip)](../../downloads/district-technology-guidelines-kit-starter-word-kit.zip), replace the plain-language \`[Your ...]\` blanks with your district's details, and add any ${state.name}-specific requirements from this page. *(Optional for technical teams: you can also edit \`data/levels.json\` and \`data/crosswalk.json\` to rebuild the full website; see [Customize This Kit](../../CUSTOMIZE.md).)*`,
    `- [ ] Pair the matched ELA and Social Studies standards above with [Staff Guidelines](../staff-guidelines.md), [Student Guidelines](../student-guidelines.md), [Daily Use and Screen-Time Crosswalk](../screen-time-by-grade-band.md), and the [K-12 Scope and Sequence](../scope-and-sequence.md).`,
    `- [ ] Share per-level [Quick-Reference Cards](../index.md) and [Family One-Pagers](../family-faq.md) as part of board adoption ([Board Policy Template](../board-policy-template.md) and [Implementation Roadmap](../implementation-roadmap.md)).`
  ];
  if (state.code === "KS") {
    checklistItems.splice(
      1,
      0,
      `- [ ] Complete the [Kansas Requirements Compliance Checklist](../kansas-requirements.md) covering Directive No. 2026-1 (July 1, 2027 plan submission; 2028-2029 parent acknowledgment) and 2026 HB 2299.`
    );
  }

  // Attribution: reproduce every Learning Commons attributionStatement used on the page
  const attrStatements = [];
  const seenAttr = new Set();
  for (const fw of sortedFrameworks) {
    const stmt = sanitizeMdInline(fw.attributionStatement);
    if (stmt && !seenAttr.has(stmt)) {
      seenAttr.add(stmt);
      attrStatements.push(`- ${stmt}`);
    }
  }

  return `# ${state.name} (${state.code}): State Alignment

<div class="state-badges" aria-label="State alignment status badges">
  <span class="state-badge state-badge--lc">Learning Commons: Aligned (${totalMatches} ELA/SS matches)</span>
  <span class="state-badge ${csBadgeCls}">${escapeHtml(csBadgeText)}</span>
  <span class="state-badge ${aiBadgeCls}">AI Guidance: ${escapeHtml(ai.status)}</span>
</div>

> **Reference page for your state:** This page shows how this kit connects to your state's standards and laws. The editable district templates are the same for every state. Start with [Start here in 15 minutes](../../start-here.md) or download the [Starter Word Kit (.zip)](../../downloads/district-technology-guidelines-kit-starter-word-kit.zip), then use this page to add your state's specific requirements.

**Alignment status:** ${honestStatusLine}

[Back to all 50 states and DC](index.md)
${kansasCallout}
## Your State's Standards

### Computer Science Standards

${csBullets.join("\n")}

> **Note:** Computer science adoption years come from public summaries (cross-checked against the [CSTA and IACE K-12 Computer Science Standards Comparison Report](${statesData.sources.cs_standards.report})) and should be verified directly at the linked official source.

### K-12 AI Guidance

${aiBullets.join("\n")}
${relatedLawBlock}
### Learning Commons Frameworks

Learning Commons Knowledge Graph (${statesData.sources.learning_commons.version}, [CC BY 4.0](${statesData.sources.learning_commons.license})) covers English Language Arts, Mathematics, Science, and Social Studies. It does not include computer science, technology, digital literacy, or AI standards frameworks. The crosswalk below draws from ${state.name}'s current **English Language Arts** and **Social Studies** frameworks.

| Subject | Framework | Adoption Status | Crosswalk Role | License |
| :--- | :--- | :--- | :--- | :--- |
${fwRows.join("\n")}

## Crosswalk: This Kit to ${state.name} Standards

### Related ELA and Social Studies Standards by Category and Level

| Category & Mapped Kit Sections | ${levelHeaders} | Total |
| :--- | ${levelAligns} | :---: |
${crosswalkRows.join("\n")}

### Kit Resources by Grade-Band Level

| Grade-Band Level | Related ELA/SS Standards | Quick-Reference Card | Family One-Pager | Staff, Student & Curriculum Guides |
| :--- | :---: | :--- | :--- | :--- |
${levelNavRows.join("\n")}

## Example Standards from Learning Commons

Up to three representative ${state.name} statements per category from Learning Commons Knowledge Graph (CC BY 4.0). Select any statement code to open its CASE item record.

${exampleBlocks.join("\n\n")}

## How to Use This in Your District

${checklistItems.join("\n")}

## Attribution

> **Attribution notice:** Learning Commons Knowledge Graph standards excerpts on this page are used under the [Creative Commons Attribution 4.0 International (CC BY 4.0)](${statesData.sources.learning_commons.license}) license.

### Learning Commons Framework Attributions

${attrStatements.join("\n")}

### Additional Data Sources

- AI guidance data: K-12 AI Policy Tracker ([k12aipolicy.org](https://k12aipolicy.org/), dataset as of ${statesData.sources.ai_guidance.as_of}). Verify current guidance against official state agency publications.
- Computer science standards source: [${state.name} official state education agency page](${cs.source_url}), cross-checked against the [CSTA and IACE K-12 Computer Science Standards Comparison Report](${statesData.sources.cs_standards.report}).${relatedLawSourcesBlock}

---

[Back to all 50 states and DC](index.md) | [How to refresh state data](README-data.md) | [All kit sources](../sources.md)
`;
}

export function buildStates() {
  const statesData = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "states.json"), "utf8"));
  const crosswalkData = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "state-crosswalk.json"), "utf8"));
  const levelsData = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "levels.json"), "utf8"));

  const levels = buildLevelLookup(levelsData, crosswalkData);
  const statesDir = path.join(ROOT, "docs", "states");
  fs.mkdirSync(statesDir, { recursive: true });

  const generated = [];

  // 1. docs/states/index.md
  const indexPath = "docs/states/index.md";
  const indexMd = generateStatesIndexMd(statesData, levels);
  fs.writeFileSync(path.join(ROOT, indexPath), indexMd, "utf8");
  generated.push(indexPath);

  // 2. docs/states/<code>.md for each of 51 jurisdictions
  const sortedStates = [...statesData.states].sort((a, b) => a.code.localeCompare(b.code));
  for (const state of sortedStates) {
    const statePath = `docs/states/${state.code.toLowerCase()}.md`;
    const stateMd = generateStatePageMd(state, statesData, crosswalkData, levels);
    fs.writeFileSync(path.join(ROOT, statePath), stateMd, "utf8");
    generated.push(statePath);
  }

  return generated;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  try {
    const files = buildStates();
    console.log(`Generated ${files.length} state alignment Markdown files in docs/states/.`);
  } catch (err) {
    console.error("Failed to build state pages:", err);
    process.exit(1);
  }
}
